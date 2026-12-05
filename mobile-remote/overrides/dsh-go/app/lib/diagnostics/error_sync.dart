import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:crypto/crypto.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:uuid/uuid.dart';

import '../state/app_info.dart';
import '../state/relay_management_client.dart';
import '../state/studio_account_state.dart';
import 'app_error_log.dart';

Map<String, Object?> appErrorReport(AppErrorRecord record) {
  final locations = RegExp(r'\((package:(?:dsh_app|flutter)/[A-Za-z0-9_/.-]{1,120}\.dart:[0-9]{1,7}:[0-9]{1,7})\)');
  return {
    'id': record.id,
    'at': record.at.toUtc().toIso8601String(),
    'source': record.source.name,
    'errorType': record.errorType,
    'code': record.code,
    'stack': locations.allMatches(record.stack).take(12).map((m) => m[1]!).join('\n'),
    'version': AppInfo.version,
    'platform': Platform.operatingSystem,
  };
}

/// Separate consent for content-free diagnostics sent to the configured relay.
final appErrorConsentProvider = AsyncNotifierProvider<AppErrorConsent, bool>(AppErrorConsent.new);

class AppErrorConsent extends AsyncNotifier<bool> {
  static const preferenceKey = 'diagnostics.explicitConsent';
  Future<void> _writes = Future.value();
  int _revision = 0;
  Future<void> _clear(SharedPreferences prefs) async {
    for (final key in prefs.getKeys().where((key) => key.startsWith('diagnostics.outbox.')).toList()) {
      await prefs.remove(key);
    }
    await prefs.remove('diagnostics.install');
  }

  @override
  Future<bool> build() async {
    final prefs = await SharedPreferences.getInstance();
    final enabled = prefs.getBool(preferenceKey) ?? false;
    if (!enabled) await _clear(prefs);
    return enabled;
  }

  Future<void> setEnabled(bool enabled) {
    final revision = ++_revision;
    // Stop reporting immediately; opt-in only takes effect after persistence.
    state = const AsyncData(false);
    return _writes = _writes.catchError((Object _) {}).then((_) async {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setBool(preferenceKey, enabled);
      if (!enabled) await _clear(prefs);
      if (ref.mounted && revision == _revision) state = AsyncData(enabled);
    });
  }
}

final appErrorSyncProvider = Provider<AppErrorSync>((ref) {
  final enabled = ref.watch(appErrorConsentProvider).value ?? false;
  final sync = AppErrorSync(ref);
  if (enabled) sync.start();
  ref.onDispose(sync.close);
  return sync;
});

/// Uploads content-free records outside error handlers. Each account has its own
/// bounded outbox; stable IDs make a lost HTTP acknowledgement safe to retry.
class AppErrorSync {
  AppErrorSync(this.ref);
  final Ref ref;
  String? owner, installId;
  bool disposed = false, busy = false, loading = false;
  final pending = <Map<String, Object?>>[];
  final observed = <String>{};
  Timer? timer;
  AppLifecycleListener? lifecycle;
  bool get foreground => WidgetsBinding.instance.lifecycleState == AppLifecycleState.resumed;
  final _abort = Completer<void>();
  Future<void> writes = Future.value();
  void start() {
    ref.listen(studioAccountProvider, (_, next) => unawaited(account(next.value?.identity)));
    appErrorLog.revision.addListener(changed);
    lifecycle = AppLifecycleListener(onStateChange: (state) {
      timer?.cancel();
      timer = null;
      if (state == AppLifecycleState.resumed) unawaited(flush());
    });
    unawaited(account(ref.read(studioAccountProvider).value?.identity));
  }

  String key(String value) => 'diagnostics.outbox.${sha256.convert(utf8.encode(value))}';
  Future<void> account(String? next) async {
    if (disposed || owner == next) return;
    owner = next;
    pending.clear();
    observed.clear();
    observed.addAll(appErrorLog.snapshot().map((r) => r.id));
    loading = true;
    if (next == null) {
      loading = false;
      return;
    }
    final prefs = await SharedPreferences.getInstance();
    if (disposed || owner != next) return;
    final raw = prefs.getString(key(next));
    final install = prefs.getString('diagnostics.install') ?? const Uuid().v4();
    await prefs.setString('diagnostics.install', install);
    if (disposed || owner != next) return;
    installId = install;
    if (raw != null) {
      try {
        final rows = jsonDecode(raw);
        if (rows is List) {
          pending.addAll(
            rows
                .whereType<Map>()
                .map((r) => Map<String, Object?>.from(r))
                .where((r) {
                  final at = DateTime.tryParse('${r['at']}');
                  return at != null && DateTime.now().difference(at) < const Duration(days: 7);
                })
                .take(40),
          );
        }
      } on FormatException {
        /* Drop malformed local diagnostics only. */
      }
    }
    loading = false;
    unawaited(flush());
  }

  bool get consented => !disposed && (ref.read(appErrorConsentProvider).value ?? false);

  void changed() {
    if (!consented || owner == null || loading) return;
    for (final record in appErrorLog.snapshot()) {
      if (record.id.isEmpty || !observed.add(record.id)) continue;
      pending.add(appErrorReport(record));
    }
    final visible = appErrorLog.snapshot().map((r) => r.id).toSet();
    observed.removeWhere((id) => !visible.contains(id));
    if (pending.length > 40) pending.removeRange(0, pending.length - 40);
    persist();
    scheduleFlush();
  }

  void scheduleFlush() {
    if (!consented || !foreground || pending.isEmpty || timer != null) return;
    timer = Timer(const Duration(seconds: 30), () {
      timer = null;
      unawaited(flush());
    });
  }

  void persist() {
    final current = owner;
    if (current == null) return;
    final encoded = jsonEncode(pending);
    writes = writes
        .then((_) async {
          if (consented) await (await SharedPreferences.getInstance()).setString(key(current), encoded);
        })
        .catchError((Object _) {
          /* Reporting cannot create another app error. */
        });
  }

  Future<void> flush() async {
    final current = owner;
    if (!consented || !foreground || loading || busy || current == null || pending.isEmpty || installId == null) return;
    busy = true;
    final rows = pending.take(8).toList();
    try {
      final result = await relayManagementRequest(
        ref,
        current,
        '/api/v1/diagnostics/reports',
        body: {'installId': installId, 'reports': rows},
        abortTrigger: _abort.future,
      );
      if (disposed || owner != current) return;
      if (result['disabled'] == true) return;
      final ids = rows.map((r) => r['id']).toSet();
      pending.removeWhere((r) => ids.contains(r['id']));
      persist();
    } catch (_) {
      /* Keep the bounded outbox; retry on the next interval. */
    } finally {
      busy = false;
      scheduleFlush();
    }
  }

  void close() {
    disposed = true;
    if (!_abort.isCompleted) _abort.complete();
    pending.clear();
    timer?.cancel();
    lifecycle?.dispose();
    appErrorLog.revision.removeListener(changed);
  }
}

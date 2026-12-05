import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:uuid/uuid.dart';

import '../state/app_info.dart';
import 'usage_net.dart';

final installationTransport = Provider<CancellableUsageHttp>(
  (ref) => IoUsageHttp(),
);
final installationConsent = AsyncNotifierProvider<InstallationConsent, bool>(
  InstallationConsent.new,
);

class InstallationConsent extends AsyncNotifier<bool> {
  late SharedPreferences _prefs;
  late CancellableUsageHttp _http;
  Timer? _timer;
  bool _enabled = false;
  bool _foreground = true;
  bool _sending = false;
  bool _disposed = false;
  int _epoch = 0;
  DateTime? _retryAfter;
  static const _prefix = 'relay.installation.';

  @override
  Future<bool> build() async {
    _http = ref.read(installationTransport);
    ref.onDispose(() {
      _disposed = true;
      _timer?.cancel();
      _http.cancelPending();
    });
    _prefs = await SharedPreferences.getInstance();
    if (_disposed) return false;
    _enabled = _prefs.getBool('${_prefix}consent') ?? false;
    _schedule();
    return _enabled;
  }

  void setForeground(bool visible) {
    _foreground = visible;
    _schedule();
  }

  void _schedule() {
    _timer?.cancel();
    if (!_enabled || _disposed || !_foreground || _sending) return;
    final now = DateTime.now();
    var due = _retryAfter ?? now;
    final last = _prefs.getInt('${_prefix}last');
    if (last != null && last <= now.millisecondsSinceEpoch && _prefs.getString('${_prefix}version') == AppInfo.version) {
      final tomorrow = DateTime.fromMillisecondsSinceEpoch(last).add(const Duration(days: 1));
      if (tomorrow.isAfter(due)) due = tomorrow;
    }
    if (due.isAfter(now)) {
      _timer = Timer(due.difference(now), _schedule);
    } else {
      unawaited(report());
    }
  }

  Future<void> setEnabled(bool on) async {
    if (state.isLoading || _disposed) return;
    ++_epoch;
    _enabled = false;
    _timer?.cancel();
    _http.cancelPending();
    state = const AsyncLoading();
    try {
      if (!await _prefs.setBool('${_prefix}consent', on)) {
        throw StateError('保存安装统计设置失败');
      }
      if (_disposed) return;
      _enabled = on;
      state = AsyncData(on);
      _schedule();
    } catch (e, stack) {
      if (!_disposed) state = AsyncError(e, stack);
    }
  }

  Future<void> report() async {
    if (!_foreground || !_enabled || _disposed || _sending) return;
    final now = DateTime.now();
    if (_retryAfter?.isAfter(now) ?? false) return;
    final last = _prefs.getInt('${_prefix}last') ?? 0;
    if (_prefs.getString('${_prefix}version') == AppInfo.version &&
        last <= now.millisecondsSinceEpoch &&
        now.millisecondsSinceEpoch - last <
            const Duration(days: 1).inMilliseconds) {
      return;
    }
    final origin = Uri.tryParse(AppInfo.remoteConsole);
    if (origin == null || !AppInfo.allowsServiceTransport(origin)) return;
    final epoch = _epoch;
    _sending = true;
    try {
      var id = _prefs.getString('${_prefix}id');
      if (id == null) {
        id = const Uuid().v4();
        if (!await _prefs.setString('${_prefix}id', id)) return;
      }
      if (!_enabled || _disposed || _epoch != epoch) return;
      final result = await _http.post(
        origin.resolve('/api/v1/usage/installations'),
        jsonEncode({
          'id': id,
          'kind': 'app',
          'platform': Platform.operatingSystem,
          'version': AppInfo.version,
        }),
      );
      if (_disposed || _epoch != epoch) return;
      if (result >= 200 && result < 300) {
        await _prefs.setInt('${_prefix}last', now.millisecondsSinceEpoch);
        await _prefs.setString('${_prefix}version', AppInfo.version);
      }
    } catch (_) {
      // A relay outage cannot interrupt startup or login. Reuse the same ID on retry.
    } finally {
      _sending = false;
      if (epoch == _epoch) _retryAfter = now.add(const Duration(minutes: 15));
      _schedule();
    }
  }
}

import 'dart:async';
import 'dart:convert';

import 'package:dsh_remote/dsh_remote.dart' show RemoteApiException;
import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart' hide AsyncError;

import '../remote/secret_store.dart';
import '../ui/studio/studio_model.dart';
import '../ui/studio/studio_newapi.dart';

class StudioAccount {
  const StudioAccount(this.identity, this._refresh);

  final String identity;
  final String _refresh;
}

final studioAccountProvider = AsyncNotifierProvider<StudioAccountController, StudioAccount?>(
  StudioAccountController.new,
);

final studioAccountProfileProvider = FutureProvider.autoDispose.family<StudioAccountProfile, String>((
  ref,
  owner,
) async {
  final identity = ref.watch(studioAccountProvider.select((value) => value.value?.identity));
  if (identity != owner) throw StateError('Account changed');
  return ref.read(studioAccountProvider.notifier).withAccount(owner, (api, token) => api.profile(token, owner));
}, retry: (attempt, error) => null);

class StudioAccountController extends AsyncNotifier<StudioAccount?> {
  static final _sessionKey = 'studio.newapi.session.${studioNewApiOrigin.origin}';
  static const _modelFreshness = Duration(minutes: 15);
  static const _syncBackoff = [
    Duration(seconds: 2),
    Duration(seconds: 5),
    Duration(seconds: 15),
    Duration(seconds: 30),
    Duration(minutes: 1),
  ];
  StudioNewApiSession? _session;
  Future<String>? _renewing;
  DateTime? _renewRetryAt;
  Future<bool>? _syncing;
  Future<bool>? _groupChange;
  int? _syncEpoch;
  DateTime? _lastSync;
  Timer? _syncRetry;
  DateTime? _retryAt;
  bool _foreground = true;
  int _syncFailures = 0;
  int _epoch = 0;
  int get sessionRevision => _epoch;
  Future<void> _storageWrites = Future.value();
  bool expired = false;

  StudioNewApiClient _client() => ref.read(studioNewApiClientProvider)();

  @override
  Future<StudioAccount?> build() async {
    if (!studioDirectAccountEnabled) return null;
    ref.onDispose(() => _syncRetry?.cancel());
    final raw = await ref.watch(secretStoreProvider).read(_sessionKey);
    if (raw == null) return null;
    try {
      final saved = jsonDecode(raw);
      if (saved case {'account': final String id, 'refresh': final String cookie}
          when id.startsWith('newapi:${studioNewApiOrigin.origin}:') && StudioNewApiClient.validRefreshCookie(cookie)) {
        return StudioAccount(id, cookie);
      }
    } on FormatException {
      return null;
    }
    return null;
  }

  Future<void> _writeSession(int epoch, StudioNewApiSession? session) {
    final store = ref.read(secretStoreProvider);
    final write = _storageWrites.then((_) async {
      if (!ref.mounted || epoch != _epoch) return;
      if (session == null) {
        await store.delete(_sessionKey);
      } else {
        await store.write(_sessionKey, jsonEncode({'account': session.account, 'refresh': session.refresh}));
      }
    });
    _storageWrites = write.catchError((Object _) {});
    return write;
  }

  Future<void> signIn(StudioNewApiSession session) async {
    final epoch = ++_epoch;
    _resetSync();
    _groupChange = null;
    state = const AsyncData(null);
    await _writeSession(epoch, session);
    if (!ref.mounted || epoch != _epoch) return;
    _session = session;
    _renewing = null;
    _renewRetryAt = null;
    expired = false;
    state = AsyncData(StudioAccount(session.account, session.refresh));
    unawaited(syncModels());
  }

  Future<T> withAccount<T>(String owner, Future<T> Function(StudioNewApiClient, String) request) async {
    final epoch = _epoch;
    void check() {
      if (!ref.mounted || _epoch != epoch || state.value?.identity != owner) throw StateError('Account changed');
    }

    check();
    final token = await accessToken();
    check();
    final client = _client();
    try {
      final result = await request(client, token);
      check();
      if (result case {'access_token': final String next, 'access_expires_at': final num expires}) {
        final account = state.value!;
        _session = StudioNewApiSession(
          owner,
          next,
          account._refresh,
          DateTime.fromMillisecondsSinceEpoch(expires.toInt() * 1000),
        );
      }
      return result;
    } finally {
      client.close();
    }
  }

  Future<String> accessToken() async {
    final epoch = _epoch;
    final account = await future;
    if (account == null || !ref.mounted || epoch != _epoch || state.value?.identity != account.identity) {
      throw const RemoteApiException('NEWAPI_AUTH_FAILED', 'Sign in to NewAPI.');
    }
    final session = _session;
    if (session != null &&
        session.account == account.identity &&
        session.expiresAt.isAfter(DateTime.now().add(const Duration(seconds: 45)))) {
      return session.access;
    }
    if (_renewing case final pending?) return pending;
    final retryAt = _renewRetryAt;
    if (retryAt != null && retryAt.isAfter(DateTime.now())) {
      throw RemoteApiException('RATE_LIMITED', 'NewAPI rate limit.', status: 429, retryable: true, retryAt: retryAt);
    }
    late final Future<String> renewing;
    renewing = _renew(account, epoch).whenComplete(() {
      if (identical(_renewing, renewing)) _renewing = null;
    });
    return _renewing = renewing;
  }

  Future<String> _renew(StudioAccount account, int epoch) async {
    final api = _client();
    try {
      final session = await api.refresh(account._refresh);
      if (session.account != account.identity) {
        throw const RemoteApiException('NEWAPI_AUTH_FAILED', 'NewAPI session ownership changed.');
      }
      if (!ref.mounted || epoch != _epoch) {
        throw const RemoteApiException('NEWAPI_AUTH_FAILED', 'Sign-in was replaced.');
      }
      await _writeSession(epoch, session);
      if (!ref.mounted || epoch != _epoch) {
        throw const RemoteApiException('NEWAPI_AUTH_FAILED', 'Sign-in was replaced.');
      }
      _session = session;
      _renewRetryAt = null;
      state = AsyncData(StudioAccount(session.account, session.refresh));
      return session.access;
    } on RemoteApiException catch (e) {
      if (ref.mounted && epoch == _epoch) {
        if (e.status == 429) {
          _renewRetryAt = e.retryAt ?? DateTime.now().add(_syncBackoff.last);
          throw RemoteApiException(e.code, e.message, status: e.status, retryable: true, retryAt: _renewRetryAt);
        }
        if (e.code == 'NEWAPI_AUTH_FAILED') await _clear(expired: true);
      }
      rethrow;
    } finally {
      api.close();
    }
  }

  Future<bool> selectGroup(String group) {
    if (_groupChange != null) return Future.value(false);
    final epoch = _epoch;
    final owner = state.value?.identity;
    if (owner == null) return Future.value(false);
    final previous = _syncing;
    late final Future<bool> change;
    change =
        (() async {
          if (previous != null) await previous.catchError((Object _) => false);
          if (!ref.mounted || epoch != _epoch || state.value?.identity != owner) return false;
          _syncRetry?.cancel();
          _syncRetry = null;
          _retryAt = null;
          return _sync(epoch, selectedGroup: group);
        })().whenComplete(() {
          if (identical(_groupChange, change)) _groupChange = null;
        });
    return _groupChange = change;
  }

  Future<bool> syncModels({bool automatic = false}) {
    if (_groupChange case final changing?) return changing;
    final epoch = _epoch;
    final pending = _syncing;
    if (pending != null && _syncEpoch == epoch) return pending;
    if (automatic) {
      if (!_foreground || _retryAt != null) return Future.value(false);
      if (_fresh(_lastSync)) return Future.value(true);
    }
    _syncRetry?.cancel();
    _syncRetry = null;
    _retryAt = null;
    // A replaced session can still have a token write in flight.
    final work = pending == null
        ? _sync(epoch, automatic: automatic)
        : pending.catchError((Object _) => false).then((_) => _sync(epoch, automatic: automatic));
    late final Future<bool> syncing;
    syncing = work.whenComplete(() {
      if (identical(_syncing, syncing)) _syncing = null;
    });
    _syncEpoch = epoch;
    return _syncing = syncing;
  }

  bool _fresh(DateTime? at) {
    if (at == null) return false;
    final age = DateTime.now().difference(at);
    return !age.isNegative && age < _modelFreshness;
  }

  void setForeground(bool value) {
    if (_foreground == value) return;
    _foreground = value;
    if (value) {
      _scheduleRetry();
    } else {
      _syncRetry?.cancel();
      _syncRetry = null;
    }
  }

  void _scheduleRetry() {
    final at = _retryAt;
    if (!_foreground || at == null) return;
    _syncRetry?.cancel();
    final epoch = _epoch;
    final owner = ref;
    _syncRetry = Timer(at.difference(DateTime.now()), () {
      _syncRetry = null;
      _retryAt = null;
      if (owner.mounted && epoch == _epoch) unawaited(syncModels(automatic: true));
    });
  }

  Future<bool> _sync(int epoch, {String? selectedGroup, bool automatic = false}) async {
    if (epoch != _epoch || !ref.mounted) return false;
    final owner = ref;
    final account = await future;
    if (account == null || !owner.mounted || epoch != _epoch) return false;
    bool current() => owner.mounted && epoch == _epoch && state.value?.identity == account.identity;
    if (!current()) return false;
    final store = ref.read(secretStoreProvider);
    final key = studioLoginModelKey(account.identity);
    final sync = ref.read(studioModelSyncProvider.notifier);
    // This timestamp is saved with the grant even when optional voice
    // metadata is incomplete. Older grants can still be used while refreshing.
    if (automatic && ref.read(studioModelSyncProvider).phase == StudioModelSyncPhase.idle) {
      try {
        final savedAt = StudioModelSettings.decode(await store.read(key))?.voiceCatalogSyncedAt;
        if (!current() || !_foreground) return false;
        if (_fresh(savedAt)) {
          _lastSync = savedAt;
          sync.complete(changed: false);
          return true;
        }
      } catch (_) {
        // A failed cache read should not prevent fetching the current grant.
      }
    }
    if (!current() || automatic && !_foreground) return false;
    sync.start();
    final api = _client();
    try {
      final access = await accessToken();
      if (!current()) return false;
      final grant = await api.authorizeModel(access, current: current, selectedGroup: selectedGroup);
      if (!current()) return false;
      final encoded = grant.encode();
      var changed = false;
      final write = _storageWrites.then((_) async {
        if (!current() || await store.read(key) == encoded || !current()) return;
        await store.write(key, encoded);
        changed = true;
      });
      _storageWrites = write.catchError((Object _) {});
      await write;
      if (!current()) return false;
      if (kDebugMode) debugPrint('Studio model grant synced (models: ${grant.availableModels.length}).');
      _lastSync = DateTime.now();
      _syncFailures = 0;
      sync.complete(changed: changed);
      return true;
    } catch (error) {
      if (!current()) return false;
      final failures = switch (error) {
        ParallelWaitError(errors: (final AsyncError? metadata, final AsyncError? user, final AsyncError? token)) => [
          metadata?.error,
          user?.error,
          token?.error,
        ],
        _ => [error],
      }.whereType<RemoteApiException>();
      if (kDebugMode) {
        final codes = failures.map((cause) => '${cause.code}/${cause.status ?? '-'}').join(', ');
        debugPrint('Studio model grant sync failed (${codes.isEmpty ? error.runtimeType : codes}).');
      }
      final unavailable = failures.any(studioServerUnavailable);
      final rateLimited = failures.any((cause) => cause.code == 'RATE_LIMITED');
      _lastSync = null;
      sync.fail(serverUnavailable: unavailable, retrying: rateLimited);
      if (unavailable || rateLimited) {
        final delay = rateLimited ? _syncBackoff.last : _syncBackoff[_syncFailures];
        final retryAt = failures
            .where((cause) => cause.status == 429)
            .map((cause) => cause.retryAt)
            .nonNulls
            .fold<DateTime?>(null, (latest, at) => latest == null || at.isAfter(latest) ? at : latest);
        if (_syncFailures < _syncBackoff.length - 1) _syncFailures++;
        _retryAt = retryAt ?? DateTime.now().add(delay);
        _scheduleRetry();
      } else {
        _syncFailures = 0;
      }
      return false;
    } finally {
      api.close();
    }
  }

  Future<void> signOut() async {
    final account = state.value;
    await _clear(expired: false);
    if (account == null) return;
    final api = _client();
    try {
      await api.logout(account._refresh);
    } catch (_) {
      // The secure local session has already been removed.
    } finally {
      api.close();
    }
  }

  Future<void> _clear({required bool expired}) async {
    final epoch = ++_epoch;
    _session = null;
    _renewing = null;
    _renewRetryAt = null;
    _resetSync();
    _groupChange = null;
    this.expired = expired;
    state = const AsyncData(null);
    await _writeSession(epoch, null);
  }

  void _resetSync() {
    _syncRetry?.cancel();
    _syncRetry = null;
    _retryAt = null;
    _syncFailures = 0;
    _lastSync = null;
    ref.read(studioModelSyncProvider.notifier).reset();
  }
}

enum StudioModelSyncPhase { idle, syncing, ready, failed, serverUnavailable }

typedef StudioModelSync = ({int revision, StudioModelSyncPhase phase});

class StudioModelSyncController extends Notifier<StudioModelSync> {
  @override
  StudioModelSync build() => (revision: 0, phase: StudioModelSyncPhase.idle);

  void reset() => state = (revision: state.revision, phase: StudioModelSyncPhase.idle);

  void start() {
    if (state.phase != StudioModelSyncPhase.serverUnavailable) {
      state = (revision: state.revision, phase: StudioModelSyncPhase.syncing);
    }
  }

  void complete({required bool changed}) =>
      state = (revision: changed ? state.revision + 1 : state.revision, phase: StudioModelSyncPhase.ready);

  void fail({bool serverUnavailable = false, bool retrying = false}) {
    state = (
      revision: state.revision,
      phase: serverUnavailable
          ? StudioModelSyncPhase.serverUnavailable
          : retrying
          ? StudioModelSyncPhase.syncing
          : StudioModelSyncPhase.failed,
    );
  }
}

final studioModelSyncProvider = NotifierProvider<StudioModelSyncController, StudioModelSync>(
  StudioModelSyncController.new,
);

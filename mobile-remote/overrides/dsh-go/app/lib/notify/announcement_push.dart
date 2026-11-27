import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:aliyun_push/aliyun_push.dart';
import 'package:crypto/crypto.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../newapi/labels.dart';
import '../diagnostics/error_sync.dart';
import '../state/newapi_console_state.dart';
import '../state/relay_management_client.dart';

import 'package:dsh_remote/dsh_remote.dart' show RemoteApiException;

import '../state/notify_state.dart';
import '../state/studio_account_state.dart';
import '../ui/account/newapi/announcements_page.dart';
import '../ui/studio/studio_newapi.dart';

String announcementOriginHash(Uri origin) => sha256.convert(utf8.encode(origin.origin)).toString();
String announcementTag(Uri origin) => 'newapi_notice_${announcementOriginHash(origin).substring(0, 24)}';
String? announcementTap(Object? raw, Uri origin) {
  if (raw is! Map) return null;
  Object? extra = raw['extraMap'] ?? raw['extras'] ?? raw;
  if (extra is String) {
    try {
      extra = jsonDecode(extra);
    } on FormatException {
      return null;
    }
  }
  if (extra is! Map ||
      extra['type'] != 'newapi_announcement' ||
      extra['originHash'] != announcementOriginHash(origin)) {
    return null;
  }
  final id = extra['id'];
  return id is String && RegExp(r'^[a-f0-9]{64}$').hasMatch(id) ? id : null;
}

final announcementNavigatorKey = GlobalKey<NavigatorState>(debugLabel: 'announcement navigation');

class AnnouncementPushState {
  const AnnouncementPushState({
    this.enabled = true,
    this.loaded = false,
    this.status = 'pushUnconfigured',
    this.openId,
  });
  final bool enabled, loaded;
  final String status;
  final String? openId;
  AnnouncementPushState copy({bool? enabled, bool? loaded, String? status, String? openId, bool clearTap = false}) =>
      AnnouncementPushState(
        enabled: enabled ?? this.enabled,
        loaded: loaded ?? this.loaded,
        status: status ?? this.status,
        openId: clearTap ? null : openId ?? this.openId,
      );
}

final announcementPushProvider = NotifierProvider<AnnouncementPushController, AnnouncementPushState>(
  AnnouncementPushController.new,
);

class AnnouncementPushController extends Notifier<AnnouncementPushState> {
  static const _preference = 'newapi.announcements.push.enabled';
  static const _native = MethodChannel('deepoperation/announcement_push');
  static const _iosTaps = EventChannel('deepoperation/announcement_push/taps');
  final _sdk = AliyunPush();
  Future<void> _queue = Future.value();
  bool _initialized = false, _disposed = false;
  StreamSubscription<Object?>? _taps;
  String? _lastTap;
  Timer? _retry;
  String? _remoteKey, _remoteSecret, _configurationOwner;
  bool _remoteEnabled = true;
  String get _key =>
      _remoteKey ??
      (Platform.isIOS
          ? const String.fromEnvironment('ALIYUN_PUSH_IOS_APP_KEY')
          : const String.fromEnvironment('ALIYUN_PUSH_ANDROID_APP_KEY'));
  String get _secret =>
      _remoteSecret ??
      (Platform.isIOS
          ? const String.fromEnvironment('ALIYUN_PUSH_IOS_APP_SECRET')
          : const String.fromEnvironment('ALIYUN_PUSH_ANDROID_APP_SECRET'));
  bool get configured => (Platform.isIOS || Platform.isAndroid) && _key.isNotEmpty && _secret.isNotEmpty;
  bool get _wanted =>
      state.loaded &&
      _remoteEnabled &&
      state.enabled &&
      ref.read(notifyPrefsProvider).loaded &&
      ref.read(notifyPrefsProvider).enabled &&
      ref.read(studioAccountProvider).value != null;

  @override
  AnnouncementPushState build() {
    ref.listen(studioAccountProvider, (_, _) => sync());
    ref.listen(notifyPrefsProvider, (_, _) => sync());
    ref.onDispose(() {
      _disposed = true;
      _retry?.cancel();
      unawaited(_taps?.cancel());
    });
    unawaited(_load());
    return const AnnouncementPushState();
  }

  Future<void> _load() async {
    final prefs = await SharedPreferences.getInstance();
    if (_disposed) return;
    state = state.copy(enabled: prefs.getBool(_preference) ?? true, loaded: true);
    // Native queues a cold-start tap until Dart has installed its receiver.
    if (Platform.isAndroid) {
      _native.setMethodCallHandler((call) async {
        if (call.method == 'opened') _opened(call.arguments);
      });
      try {
        _opened(await _native.invokeMethod<Object?>('ready'));
      } on MissingPluginException {
        /* desktop tests */
      }
    } else if (Platform.isIOS) {
      _taps = _iosTaps.receiveBroadcastStream().listen(_opened, onError: (Object _) {});
    }
    sync();
  }

  void _opened(Object? raw) {
    if (_disposed) return;
    final id = announcementTap(raw, studioNewApiOrigin);
    if (id == null || _lastTap == id) return;
    _lastTap = id;
    ref.invalidate(newApiPublicStatusProvider);
    state = state.copy(openId: id);
  }

  void tapHandled() {
    state = state.copy(clearTap: true);
  }

  Future<void> setEnabled(bool enabled) async {
    await (await SharedPreferences.getInstance()).setBool(_preference, enabled);
    if (_disposed) return;
    state = state.copy(enabled: enabled);
    sync();
  }

  void sync() {
    if (_disposed || !state.loaded) return;
    _queue = _queue.then((_) => _sync()).catchError((Object _) {
      if (_disposed) return;
      state = state.copy(status: 'pushRetry');
      _retry?.cancel();
      _retry = Timer(const Duration(seconds: 30), sync);
    });
  }

  void _ok(Map<dynamic, dynamic> result) {
    if ('${result['code']}' != kAliyunPushSuccessCode) throw StateError('Push registration failed');
  }

  Future<void> _sync() async {
    if (_disposed) return;
    final owner = ref.read(studioAccountProvider).value?.identity;
    if (!_initialized && owner != null && _configurationOwner != owner && (Platform.isIOS || Platform.isAndroid)) {
      try {
        final config = await relayManagementRequest(
          ref,
          owner,
          '/api/v1/mobile/push-config',
          query: {'platform': Platform.isIOS ? 'ios' : 'android'},
        );
        if (_disposed || ref.read(studioAccountProvider).value?.identity != owner) return;
        _configurationOwner = owner;
        _remoteEnabled = config['enabled'] == true;
        _remoteKey = config['appKey'] is String ? config['appKey'] as String : null;
        _remoteSecret = config['appSecret'] is String ? config['appSecret'] as String : null;
      } on RemoteApiException catch (e) {
        if (e.code != 'RELAY_FEATURE_UNAVAILABLE') rethrow;
      }
    }
    if (!configured) {
      state = state.copy(status: 'pushUnconfigured');
      return;
    }
    if (!_initialized && !_wanted) {
      state = state.copy(status: 'pushOff');
      return;
    }
    if (!_initialized) {
      state = state.copy(status: 'pushConnecting');
      Future<dynamic> noop(Map<dynamic, dynamic> _) async {}
      Future<dynamic> received(Map<dynamic, dynamic> _) async {
        if (!_disposed) ref.invalidate(newApiPublicStatusProvider);
      }

      Future<dynamic> opened(Map<dynamic, dynamic> payload) async {
        _opened(payload);
      }

      _sdk.addMessageReceiver(
        onNotification: received,
        onMessage: received,
        onNotificationOpened: opened,
        onNotificationRemoved: noop,
        onAndroidNotificationReceivedInApp: received,
        onAndroidNotificationClickedWithNoAction: opened,
        onIOSChannelOpened: noop,
        onIOSRegisterDeviceTokenSuccess: noop,
        onIOSRegisterDeviceTokenFailed: (payload) async {
          if (!_disposed) state = state.copy(status: 'pushApnsFailed');
        },
      );
      await _sdk.setLogLevel(AliyunPushLogLevel.none);
      _ok(await _sdk.initPush(appKey: _key, appSecret: _secret));
      // Android SDK registration resets its log level; apply the production
      // setting again and register OEM channels after the core SDK is ready.
      await _sdk.setLogLevel(AliyunPushLogLevel.none);
      if (Platform.isAndroid) {
        _ok(await _sdk.initAndroidThirdPush());
        _ok(
          await _sdk.createAndroidChannel(
            'newapi_announcements',
            newApiLabel('announcements'),
            3,
            newApiLabel('noticePushDescription'),
          ),
        );
      }
      if (Platform.isIOS) await const MethodChannel('dsh/notify').invokeMethod<void>('attachRemotePush');
      _initialized = true;
    }
    if (_disposed) return;
    final tag = announcementTag(studioNewApiOrigin);
    final result = await _sdk.listDeviceTags();
    _ok(result);
    Object? raw = result['tagsList'] ?? result['tags'];
    if (raw is String) {
      final text = raw;
      try {
        raw = jsonDecode(text);
      } on FormatException {
        raw = text.split(',');
      }
    }
    final tags = raw is List ? raw.map((v) => '$v').where((v) => v.startsWith('newapi_notice_')).toList() : <String>[];
    final wanted = _wanted;
    final remove = tags.where((t) => !wanted || t != tag).toList();
    if (remove.isNotEmpty) _ok(await _sdk.unbindDeviceTag(remove));
    if (wanted && !tags.contains(tag)) _ok(await _sdk.bindDeviceTag([tag]));
    if (_disposed) return;
    state = state.copy(status: wanted ? 'pushSubscribed' : 'pushOff');
    // A logout/preferences change during registration is serialized behind this operation.
    if (wanted != _wanted) sync();
  }
}

class AnnouncementPushHost extends ConsumerStatefulWidget {
  const AnnouncementPushHost({super.key, required this.child});
  final Widget child;
  @override
  ConsumerState<AnnouncementPushHost> createState() => _AnnouncementPushHostState();
}

class _AnnouncementPushHostState extends ConsumerState<AnnouncementPushHost> with WidgetsBindingObserver {
  bool opening = false;
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    super.dispose();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed) {
      ref.read(announcementPushProvider.notifier).sync();
      ref.invalidate(newApiPublicStatusProvider);
    }
  }

  @override
  Widget build(BuildContext context) {
    ref.watch(appErrorSyncProvider);
    final push = ref.watch(announcementPushProvider);
    if (push.openId != null && !opening) {
      opening = true;
      WidgetsBinding.instance.addPostFrameCallback((_) async {
        final nav = announcementNavigatorKey.currentState;
        if (mounted && nav != null) {
          ref.read(announcementPushProvider.notifier).tapHandled();
          await nav.push(MaterialPageRoute<void>(builder: (_) => NewApiAnnouncementsPage(openId: push.openId)));
        }
        opening = false;
        if (mounted) setState(() {});
      });
    }
    return widget.child;
  }
}

import 'package:flutter/foundation.dart' show kDebugMode;

import '../l10n/l10n.dart';

/// Build-time app metadata.
///
/// There is no package_info plugin in the dependency set, so the version is a
/// constant kept in sync with `pubspec.yaml` (checked by tooling tests). Release builds can
/// override it with `--dart-define=DSH_APP_VERSION=1.2.0+7`.
abstract final class AppInfo {
  static const remoteOnly = bool.fromEnvironment('DEEP_REMOTE_ONLY');
  static const studioLocalRuntime = remoteOnly && bool.fromEnvironment('DEEP_STUDIO_LOCAL_RUNTIME');

  /// Use deepOperation's account and relay on builds with or without the local runtime.
  static const deepOperationRelay = remoteOnly || bool.fromEnvironment('DEEP_OPERATION_RELAY');

  /// Account and model traffic use TLS. Only a debug build may contact a
  /// loopback fixture over HTTP.
  static bool allowsServiceTransport(Uri uri) =>
      uri.hasAuthority &&
      uri.host.isNotEmpty &&
      uri.userInfo.isEmpty &&
      !uri.hasQuery &&
      !uri.hasFragment &&
      (uri.scheme == 'https' ||
          (kDebugMode && uri.scheme == 'http' && const {'127.0.0.1', '::1', '[::1]'}.contains(uri.host)));

  static const version = String.fromEnvironment('DSH_APP_VERSION', defaultValue: '0.1.0+1');

  /// Upstream native-plugin baseline supported by this fork. The market's
  /// `dshGo.minApp` uses upstream releases, not deepOperation's product version.
  static const pluginCompatibilityVersion = '1.3.0';

  /// "1.0.0 (1)" for display.
  static String get displayVersion {
    final parts = version.split('+');
    return parts.length == 2 ? '${parts[0]} (${parts[1]})' : version;
  }

  /// The app's name as the phone shows it: launcher, Recents, notifications, system
  /// settings, the licence page. Matches `android:label` in AndroidManifest.xml.
  static const name = 'deepOperation';

  /// The in-app wordmark: the drawer's lockup, the welcome page and the brand mark's
  /// spoken label.
  static const wordmark = 'deepOperation';

  /// Required wording: the app is built on DSH but is not an official DeepSeek product.
  /// Shown on the About and licence pages.
  static String get disclaimer => appL10n.stateAppDisclaimer;

  /// The line under the brand mark (welcome page, 关于 dsh-go).
  static String get slogan => appL10n.appSlogan;

  /// The original DSH Go author and their personal profiles, not project pages.
  static const author = 'ccch1mneyyy';
  static const authorBilibiliName = 'ccchimneyyy';
  static const authorBilibiliUrl = 'https://b23.tv/9WBns6Y';
  static const authorXHandle = '@cccch1mneyyyy';
  static const authorXUrl = 'https://x.com/cccch1mneyyyy';
  static const authorGithubUrl = 'https://github.com/ccch1mneyyy';

  static const deepseekPlatform = 'https://platform.deepseek.com/api_keys';
  static const remoteConsole = String.fromEnvironment('DEEP_REMOTE_URL', defaultValue: 'https://distance.aikna.cn');

  /// DSH Remote's upstream, credited under the DSH Remote card as its GitHub
  /// handle and name.
  static const remoteProject = 'liguobao/ds-harness-remote';
  static const remoteProjectUrl = 'https://github.com/$remoteProject';
}

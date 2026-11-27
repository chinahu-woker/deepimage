import 'dart:async';
import 'dart:ui';

import 'package:flutter/foundation.dart' show defaultTargetPlatform;
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'app.dart';
import 'dev/frame_probe.dart';
import 'diagnostics/app_error_log.dart';
import 'launch/launch_state.dart';
import 'launch/startup_trace.dart';
import 'launch/studio_first_open.dart';
import 'links/page_links.dart' show registerPageLink, tavernPageLink;
import 'runtime/local_paths.dart';
import 'state/app_info.dart';
import 'state/locale_state.dart';
import 'ui/common/third_party_licenses.dart';
import 'ui/fx/metal/metal_shader.dart';
import 'ui/fx/waves/distortion_wave.dart';
import 'ui/settings/font_licenses.dart';
import 'ui/tavern/tavern_home_page.dart';
import 'ui/theme/theme.dart';

Future<void> main() => runWithFrameProbe(_startApp);

Future<void> _startApp() async {
  final binding = frameProbeEnabled ? WidgetsFlutterBinding.ensureInitialized() : SteadyFrameBinding();
  appErrorCapture.install();
  final studioIOS = AppInfo.remoteOnly && defaultTargetPlatform == TargetPlatform.iOS;
  if (studioIOS) {
    final initialized = _initialize(studioIOS: true);
    binding.addPostFrameCallback((_) => StartupTrace.mark('bootstrap frame'));
    runApp(
      FutureBuilder<void>(
        future: initialized,
        builder: (_, snapshot) {
          if (snapshot.connectionState == ConnectionState.done) {
            return const ProviderScope(child: DshApp());
          }
          // Match the system launch window. The workspace still waits for its
          // stored language and native paths before constructing any providers.
          final dark = PlatformDispatcher.instance.platformBrightness == Brightness.dark;
          return ColoredBox(color: dark ? Colors.black : Colors.white);
        },
      ),
    );
    return;
  }
  await _initialize();
  runApp(const ProviderScope(child: DshApp()));
}

Future<void> _initialize({bool studioIOS = false}) async {
  await Future.wait([
    if (studioIOS) StartupTrace.step('language', AppLanguageController.load) else AppLanguageController.load(),
    if (studioIOS)
      StartupTrace.step('launch', () => LaunchController.begin(skipDefault: true), onLate: LaunchController.giveUp)
    else
      LaunchController.begin(),
    if (studioIOS) StartupTrace.step('paths', LocalPaths.load) else LocalPaths.load(),
  ]);
  // MIT / OFL notices must ship with the APK, not just the sources.
  registerThirdPartyLicenses();
  registerFontLicenses();
  // dshgo://open/tavern: the page lives in ui/, which links/ does not import.
  if (!AppInfo.remoteOnly) registerPageLink(tavernPageLink, () => const TavernHomePage());
  // The iOS Studio entrance uses neither shader. Let it paint before warming
  // effects used later by the workbench.
  if (studioIOS) {
    WidgetsBinding.instance.addPostFrameCallback((_) => _warmEffects());
  } else {
    _warmEffects();
  }
  // Edge-to-edge with transparent system bars; pages refine the icon brightness
  // through AnnotatedRegion(dshSystemOverlay(...)).
  SystemChrome.setEnabledSystemUIMode(SystemUiMode.edgeToEdge);
  SystemChrome.setSystemUIOverlayStyle(dshSystemOverlay(PlatformDispatcher.instance.platformBrightness));
  if (AppInfo.remoteOnly) StudioFirstOpen.prepare();
}

void _warmEffects() {
  unawaited(DistortionWave.precache());
  unawaited(MetalShader.load());
}

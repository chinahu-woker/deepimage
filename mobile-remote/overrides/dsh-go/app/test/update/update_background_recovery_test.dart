import 'dart:convert';
import 'dart:io';

import 'package:crypto/crypto.dart';
import 'package:dsh_app/state/app_info.dart';
import 'package:dsh_app/state/update_state.dart';
import 'package:dsh_app/update/update_config.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'support.dart';

void main() {
  final binding = TestWidgetsFlutterBinding.ensureInitialized();
  for (final (autoInstall, needsPermission) in [(false, false), (true, false), (true, true)]) {
    test(
      'restored verified package ${autoInstall ? 'waits for foreground and installs once' : 'respects a cancelled installation'} / permission=$needsPermission',
      () async {
        final directory = await Directory.systemTemp.createTemp('deepoperation-update-');
        addTearDown(() => directory.delete(recursive: true));
        final bytes = utf8.encode('signed APK test stand-in');
        const name = 'deepoperation-2-arm64.apk';
        await File('${directory.path}/$name').writeAsBytes(bytes);
        final release = {
          'schema': 1,
          'version': '1.2.0+2',
          'tag': 'v1.2.0',
          'assets': {
            'arm64': {'name': name, 'size': bytes.length, 'sha256': sha256.convert(bytes).toString()},
          },
        };
        SharedPreferences.setMockInitialValues({
          (AppInfo.deepOperationRelay ? 'studio_update_latest' : 'update_latest'): jsonEncode(release),
          'update_pending_download': '1.2.0+2',
          'update_install_when_ready': autoInstall,
        });
        final installer = FakeInstaller(canInstall: !needsPermission);
        final container = ProviderContainer(
          overrides: [
            updateDirectoryProvider.overrideWithValue(() async => directory),
            updateInstallerProvider.overrideWithValue(installer),
            updateHttpProvider.overrideWithValue(FakeHttp()),
            updateSourcesProvider.overrideWithValue(const UpdateSources(mirrors: [UpdateMirror.github])),
            updateFlavorNameProvider.overrideWithValue('arm64'),
          ],
        );
        addTearDown(container.dispose);
        binding.handleAppLifecycleStateChanged(AppLifecycleState.paused);
        final controller = container.read(appUpdateProvider.notifier);
        await controller.ready;
        for (var i = 0; i < 100 && container.read(appUpdateProvider).task != UpdateTaskPhase.ready; i++) {
          await Future<void>.delayed(const Duration(milliseconds: 10));
        }
        expect(container.read(appUpdateProvider).task, UpdateTaskPhase.ready);
        expect(installer.installed, isEmpty);
        expect(container.read(appUpdateProvider).apkHere, isTrue);
        binding.handleAppLifecycleStateChanged(AppLifecycleState.resumed);
        await controller.onAppResumed();
        if (needsPermission) {
          expect(container.read(appUpdateProvider).task, UpdateTaskPhase.needsPermission);
          expect(installer.calls.where((call) => call == 'openInstallPermission'), hasLength(1));
          installer.canInstall = true;
          await controller.onAppResumed();
        }
        expect(installer.installed, autoInstall ? ['${directory.path}/$name'] : isEmpty);
        await controller.onAppResumed(confirmGrace: Duration.zero);
        expect(installer.installed.length, autoInstall ? 1 : 0);
      },
    );
  }
}

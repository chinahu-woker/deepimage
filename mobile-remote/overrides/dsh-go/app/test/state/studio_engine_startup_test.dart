import 'dart:async';

import 'package:dsh_app/runtime/runtime_bridge.dart';
import 'package:dsh_app/runtime/runtime_state.dart';
import 'package:dsh_app/state/app_info.dart';
import 'package:dsh_app/state/hosts_state.dart';
import 'package:dsh_app/state/studio_engine_startup.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';

class _Runtime extends LocalRuntimeController {
  int starts = 0;
  Future<void>? hold;
  @override
  LocalRuntimeState build() =>
      const LocalRuntimeState(loaded: true, status: RuntimeStatus(phase: RuntimePhase.installed));
  void phase(RuntimePhase phase) => state = LocalRuntimeState(loaded: true, status: RuntimeStatus(phase: phase));
  @override
  Future<void> start() async {
    starts++;
    await hold;
  }
}

Future<void> _flush() async {
  for (var i = 0; i < 6; i++) {
    await Future<void>.delayed(Duration.zero);
  }
}

void main() {
  test('ownership check precedes prewarm; one start survives repeated notifications and manual stop', () async {
    final owner = Completer<bool>();
    final runtime = _Runtime();
    final container = ProviderContainer(
      overrides: [
        studioAccountScopeProvider.overrideWithValue('["https://fixture.test","owner"]'),
        studioWorkspaceAccessProvider.overrideWith((_) => owner.future),
        localRuntimeProvider.overrideWith(() => runtime),
      ],
    );
    addTearDown(container.dispose);
    expect(container.read(studioEngineStartupProvider).preparing, isTrue);
    await _flush();
    expect(runtime.starts, 0);
    owner.complete(true);
    await _flush();
    expect(runtime.starts, 1);
    runtime.phase(RuntimePhase.starting);
    runtime.phase(RuntimePhase.running);
    await _flush();
    expect(container.read(studioEngineStartupProvider), StudioEngineStartup.ready);
    runtime.phase(RuntimePhase.installed);
    await _flush();
    expect(container.read(studioEngineStartupProvider), StudioEngineStartup.stopped);
    expect(runtime.starts, 1);
  }, skip: !AppInfo.studioLocalRuntime);

  test('another owner cannot start the engine', () async {
    final runtime = _Runtime();
    final container = ProviderContainer(
      overrides: [
        studioAccountScopeProvider.overrideWithValue('["https://fixture.test","other"]'),
        studioWorkspaceAccessProvider.overrideWith((_) async => false),
        localRuntimeProvider.overrideWith(() => runtime),
      ],
    );
    addTearDown(container.dispose);
    container.read(studioEngineStartupProvider);
    await _flush();
    expect(runtime.starts, 0);
    expect(container.read(studioEngineStartupProvider), StudioEngineStartup.stopped);
  }, skip: !AppInfo.studioLocalRuntime);

  test('rejected bridge start settles loading without an automatic retry loop', () async {
    final gate = Completer<void>();
    final runtime = _Runtime()..hold = gate.future;
    final container = ProviderContainer(
      overrides: [
        studioAccountScopeProvider.overrideWithValue('["https://fixture.test","owner"]'),
        studioWorkspaceAccessProvider.overrideWith((_) async => true),
        localRuntimeProvider.overrideWith(() => runtime),
      ],
    );
    addTearDown(container.dispose);
    container.read(studioEngineStartupProvider);
    await _flush();
    gate.completeError(StateError('fixture start failed'));
    await _flush();
    expect(container.read(studioEngineStartupProvider), StudioEngineStartup.failed);
    expect(runtime.starts, 1);
  }, skip: !AppInfo.studioLocalRuntime);
}

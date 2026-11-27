import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../runtime/runtime_bridge.dart';
import '../runtime/runtime_state.dart';
import '../ui/onboarding/setup_progress.dart';
import 'app_info.dart';
import 'engine_control.dart';
import 'hosts_state.dart';

enum StudioEngineStartup { checking, installing, starting, ready, stopped, failed }

extension StudioEngineStartupState on StudioEngineStartup {
  bool get preparing =>
      this == StudioEngineStartup.checking ||
      this == StudioEngineStartup.installing ||
      this == StudioEngineStartup.starting;
}

/// One launch owner per signed-in workspace, shared by the entrance and chat.
/// Preparing starts alongside session restoration, never before ownership is known.
class StudioEngineStartupController extends Notifier<StudioEngineStartup> {
  bool _installRequested = false;
  bool _startRequested = false;
  final _clock = Stopwatch();
  Object _launch = Object();

  @override
  StudioEngineStartup build() {
    final scope = ref.watch(studioAccountScopeProvider);
    _launch = Object();
    _installRequested = _startRequested = false;
    _clock.reset();
    _clock.start();
    if (!AppInfo.studioLocalRuntime || scope == null) return StudioEngineStartup.stopped;
    var current = true;
    ref.onDispose(() => current = false);
    void prepare() => scheduleMicrotask(() {
      if (current && ref.mounted) _prepare();
    });
    ref.listen(studioWorkspaceAccessProvider, (_, _) => prepare());
    ref.listen(localRuntimeProvider.select((s) => (s.loaded, s.available, s.status.phase)), (_, _) => prepare());
    prepare();
    return StudioEngineStartup.checking;
  }

  void _set(StudioEngineStartup next) {
    if (next == state) return;
    state = next;
    // No account, endpoint, token or conversation contents in startup timings.
    debugPrint('[studio-engine] ${next.name} ${_clock.elapsedMilliseconds}ms');
  }

  void _prepare() {
    final launch = _launch;
    bool current() => ref.mounted && identical(_launch, launch);
    final access = ref.read(studioWorkspaceAccessProvider);
    if (access.isLoading) return;
    if (access.hasError || access.value != true) {
      _set(StudioEngineStartup.stopped);
      return;
    }
    final runtime = ref.read(localRuntimeProvider);
    if (!runtime.loaded) return;
    if (!runtime.available) {
      _set(StudioEngineStartup.stopped);
      return;
    }
    final status = runtime.status;
    switch (status.phase) {
      case RuntimePhase.notInstalled:
        if (status.bundledVersion == null || _installRequested) {
          if (!_installRequested) _set(StudioEngineStartup.stopped);
          return;
        }
        _installRequested = true;
        _set(StudioEngineStartup.installing);
        unawaited(
          ref.read(runtimeInstallProvider.notifier).install().then((_) {
            if (current() && ref.read(runtimeInstallProvider)) _set(StudioEngineStartup.failed);
          }),
        );
      case RuntimePhase.installing:
        _set(StudioEngineStartup.installing);
      case RuntimePhase.installed || RuntimePhase.error:
        if (!_startRequested && EngineControl.startsAtLaunch(status)) {
          _startRequested = true;
          _set(StudioEngineStartup.starting);
          unawaited(
            ref.read(localRuntimeProvider.notifier).start().catchError((Object _) {
              if (current()) _set(StudioEngineStartup.failed);
            }),
          );
        } else if (status.phase == RuntimePhase.error) {
          _set(StudioEngineStartup.failed);
        } else if (state != StudioEngineStartup.starting) {
          _set(StudioEngineStartup.stopped);
        }
      case RuntimePhase.starting:
        _startRequested = true;
        _set(StudioEngineStartup.starting);
      case RuntimePhase.running:
        _startRequested = true;
        _set(StudioEngineStartup.ready);
      case RuntimePhase.stopping:
        _set(StudioEngineStartup.stopped);
    }
  }
}

final studioEngineStartupProvider = NotifierProvider<StudioEngineStartupController, StudioEngineStartup>(
  StudioEngineStartupController.new,
);

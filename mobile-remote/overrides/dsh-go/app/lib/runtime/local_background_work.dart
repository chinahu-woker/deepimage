import 'dart:async';

import 'package:dsh_client/dsh_client.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../state/android_features.dart';
import '../state/app_info.dart';
import '../state/connection_state.dart';
import 'runtime_state.dart';

final localJobStreamProvider = Provider<Stream<List<JobInfo>> Function(DshClient, String)>(
  (ref) =>
      (client, id) => client.watchJobs(id),
);

/// Observe local work independently of which conversation or host is displayed.
final localBackgroundWorkProvider = Provider.autoDispose<void>((ref) {
  if (AppInfo.remoteOnly && !AppInfo.studioLocalRuntime) return;
  final os = ref.watch(operatingSystemProvider);
  if (os != 'android' && !(os == 'ios' && AppInfo.studioLocalRuntime)) return;
  final client = ref.watch(localConnectionProvider.select((value) => value.value?.client));
  if (client == null) return;
  final bridge = ref.watch(runtimeBridgeProvider);
  Future<void> report(bool running) async {
    try {
      await bridge.setTurnRunning(running);
    } on MissingPluginException {
      // An older native host.
    } on PlatformException {
      // Without this signal, the native enhancement stays idle.
    }
  }

  final mux = client.mux;
  MuxGeneration? generation;
  final running = <String>{};
  final mediaOwners = <String>{};
  final watchers = <String, StreamSubscription<List<JobInfo>>>{};
  final watchJobs = ref.watch(localJobStreamProvider);
  var inventoryReady = false;
  Set<String>? touched;
  Timer? retry;
  bool? reported;
  void publish() {
    final next = running.isNotEmpty || mediaOwners.isNotEmpty;
    if (!next && !inventoryReady) return;
    if (reported == next) return;
    reported = next;
    unawaited(report(next));
  }

  void forgetJobs(String id) {
    mediaOwners.remove(id);
    unawaited(watchers.remove(id)?.cancel());
  }

  // A video producer can continue polling and downloading after its chat turn ends.
  // Inspect a live agent once and retain its event stream only while work exists.
  final jobRetries = <String, Timer>{};
  void watchMedia(String id, [int delaySeconds = 1]) {
    if (watchers.containsKey(id)) return;
    jobRetries.remove(id)?.cancel();
    final expected = mux.generation;
    if (expected == null) return;
    late final StreamSubscription<List<JobInfo>> sub;
    bool current() => ref.mounted && identical(mux.generation, expected) && identical(watchers[id], sub);
    void interrupted([Object? error]) {
      if (!current()) return;
      unawaited(watchers.remove(id)?.cancel());
      if (error is DshRemoteException &&
          const {
            'job/not-found',
            'session/not-found',
            'method-not-found',
            'gateway/definition-unavailable',
            'gateway/invocation-unavailable',
            'gateway/service-unavailable',
            'gateway/method-unavailable',
          }.contains(error.code)) {
        forgetJobs(id);
        publish();
        return;
      }
      jobRetries[id] = Timer(Duration(seconds: delaySeconds), () {
        if (ref.mounted && identical(mux.generation, expected)) watchMedia(id, (delaySeconds * 2).clamp(1, 60));
      });
    }

    sub = watchJobs(client, id).listen(
      (jobs) {
        if (!current()) return;
        if (jobs.any((job) => job.kind == 'media' && job.live)) {
          mediaOwners.add(id);
        } else {
          forgetJobs(id);
        }
        publish();
      },
      onError: (Object error) => interrupted(error),
      onDone: interrupted,
    );
    watchers[id] = sub;
  }

  void disconnectJobs() {
    for (final timer in jobRetries.values) {
      timer.cancel();
    }
    jobRetries.clear();
    for (final sub in watchers.values) {
      unawaited(sub.cancel());
    }
    watchers.clear();
  }

  Future<void> snapshot(MuxGeneration expected, Set<String> changes, [int delaySeconds = 1]) async {
    try {
      final sessions = await client.listSessions();
      if (!ref.mounted || !identical(mux.generation, expected)) return;
      final previousTurns = running.toSet();
      running.removeWhere((id) => !changes.contains(id));
      running.addAll(sessions.where((s) => s.running && !changes.contains(s.sessionId)).map((s) => s.sessionId));
      final ids = sessions.map((session) => session.sessionId).toSet();
      for (final id in mediaOwners.toList()) {
        if (!ids.contains(id) && !changes.contains(id)) {
          jobRetries.remove(id)?.cancel();
          forgetJobs(id);
        }
      }
      for (final session in sessions) {
        if (!changes.contains(session.sessionId) && !session.running && previousTurns.contains(session.sessionId)) {
          mediaOwners.add(session.sessionId);
        }
        if (!changes.contains(session.sessionId) &&
            (mediaOwners.contains(session.sessionId) || session.agentAvailable && !session.running)) {
          watchMedia(session.sessionId);
        }
      }
      inventoryReady = true;
      publish();
    } on DshException {
      if (ref.mounted && identical(mux.generation, expected)) {
        retry = Timer(Duration(seconds: delaySeconds), () {
          if (!ref.mounted || !identical(mux.generation, expected)) return;
          final nextChanges = <String>{};
          touched = nextChanges;
          unawaited(snapshot(expected, nextChanges, (delaySeconds * 2).clamp(1, 60)));
        });
      }
    } finally {
      if (identical(touched, changes)) touched = null;
    }
  }

  void syncGeneration() {
    final current = mux.generation;
    if (identical(current, generation)) return;
    generation = current;
    inventoryReady = false;
    disconnectJobs();
    retry?.cancel();
    // A transport interruption is not a completed turn. Reconcile after reconnect.
    touched = null;
    if (current != null) {
      final changes = <String>{};
      touched = changes;
      unawaited(snapshot(current, changes));
    }
  }

  final states = mux.states.listen((_) => syncGeneration());
  final events = mux.hostEventReceipts.listen((receipt) {
    if (!receipt.provenance.current) return;
    syncGeneration();
    final (id, active) = switch (receipt.event) {
      SessionStatusEvent(:final sessionId, :final running) => (sessionId, running),
      SessionRemovedEvent(:final sessionId) => (sessionId, false),
      _ => (null, false),
    };
    if (id == null) return;
    touched?.add(id);
    if (active) {
      running.add(id);
    } else {
      final wasRunning = running.remove(id);
      if (receipt.event is SessionRemovedEvent) {
        jobRetries.remove(id)?.cancel();
        forgetJobs(id);
      } else if (wasRunning || mediaOwners.contains(id) || !inventoryReady) {
        if (wasRunning) mediaOwners.add(id);
        watchMedia(id);
      }
    }
    publish();
  });
  ref.onDispose(() {
    disconnectJobs();
    retry?.cancel();
    unawaited(events.cancel());
    unawaited(states.cancel());
  });
  syncGeneration();
});

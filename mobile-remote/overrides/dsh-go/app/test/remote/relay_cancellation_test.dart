import 'dart:async';

import 'package:dsh_app/remote/relay/relay_backend.dart';
import 'package:dsh_client/dsh_client.dart';
import 'package:flutter_test/flutter_test.dart';

import 'support/fake_relay.dart';

class HeldRelay extends FakeRelayBackend {
  final entered = Completer<void>();
  final release = Completer<void>();

  @override
  Future<DshClient> connectHost(RelayHost host, {RelayStateCallback? onState}) async {
    entered.complete();
    await release.future;
    return super.connectHost(host, onState: onState);
  }
}

class HeldPinnedRelay extends FakeRelayBackend implements RelayPinnedHostBackend {
  final entered = Completer<void>();
  final release = Completer<void>();
  bool found = true;

  @override
  Future<DshClient?> connectPinnedHost(
    String hostId, {
    required bool Function() isCancelled,
    RelayStateCallback? onState,
  }) async {
    entered.complete();
    await release.future;
    return found ? connectHost(sampleRelayHosts.first, onState: onState) : null;
  }
}

void main() {
  test('pinned startup reads sessions without waiting for the account directory', () async {
    final relay = HeldPinnedRelay()..release.complete();
    final link = RelayHostLink(
      backend: relay,
      hostId: 'mac',
      resolveHost: () => throw StateError('directory unavailable'),
    );
    addTearDown(link.close);
    final client = await link.open();
    expect(client, same(link.currentClient));
    expect(link.status.isConnected, isTrue);
  });

  for (final found in [true, false]) {
    test('closing during pinned startup owns late client and never falls through ($found)', () async {
      final relay = HeldPinnedRelay()..found = found;
      final link = RelayHostLink(
        backend: relay,
        hostId: 'mac',
        resolveHost: () => throw StateError('cancelled discovery'),
      );
      addTearDown(link.close);
      final opening = link.open().then<Object?>((client) => client, onError: (Object error) => error);
      await relay.entered.future;
      await link.close();
      relay.release.complete();
      expect(await opening, isNot(isA<DshClient>()));
      expect(relay.closedClients, hasLength(found ? 1 : 0));
      expect(link.currentClient, isNull);
    });
  }

  test('closing while host presence is pending cannot begin a relay connection', () async {
    final presence = Completer<RelayHost?>();
    final relay = FakeRelayBackend(user: sampleRelayUser);
    final link = RelayHostLink(backend: relay, hostId: 'mac', resolveHost: () => presence.future);
    addTearDown(link.close);
    final opening = link.open().then<Object?>((client) => client, onError: (Object error) => error);
    await link.close();
    presence.complete(sampleRelayHosts.first);
    expect(await opening, isNot(isA<DshClient>()));
    expect(relay.connected, isEmpty);
  });

  test('a relay client returned after cancellation is still closed', () async {
    final relay = HeldRelay();
    final link = RelayHostLink(backend: relay, hostId: 'mac', resolveHost: () async => sampleRelayHosts.first);
    addTearDown(link.close);
    final opening = link.open().then<Object?>((client) => client, onError: (Object error) => error);
    await relay.entered.future;
    await link.close();
    relay.release.complete();
    expect(await opening, isNot(isA<DshClient>()));
    expect(relay.closedClients, hasLength(1));
    expect(link.currentClient, isNull);
  });
}

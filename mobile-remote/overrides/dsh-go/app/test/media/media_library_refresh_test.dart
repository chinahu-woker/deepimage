import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:dsh_app/state/chat_state.dart';
import 'package:dsh_app/state/connection_state.dart';
import 'package:dsh_app/state/generated_media.dart';
import 'package:dsh_client/dsh_client.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';

import '../remote/support/ready_mux.dart';

class _Client extends DshClient {
  _Client() : super(DshConnection(Uri.parse('http://127.0.0.1:9')));
  final _ready = ReadyMux();
  final events = StreamController<DshEvent>.broadcast();

  @override
  DshMux get mux => _ready;

  @override
  Stream<DshEvent> watch(String sessionId, {WatchOptions options = const WatchOptions()}) => events.stream;
}

void main() {
  testWidgets('an open library rereads committed media and background completion, not failed results', (tester) async {
    final client = _Client();
    var reads = 0;
    final container = ProviderContainer(
      overrides: [
        activeConnectionProvider.overrideWithValue(AsyncData(HostConnection(client: client, isLocal: false))),
        generatedMediaProvider.overrideWith((ref) async {
          reads++;
          return const [];
        }),
      ],
    );
    addTearDown(() async {
      container.dispose();
      await client.events.close();
      await client.close();
    });
    container.listen(generatedMediaProvider, (_, _) {});
    container.listen(chatProvider('S'), (_, _) {});
    await tester.pump();
    expect(reads, 1);

    final raw = File('test/media/fixtures/synthetic_plain_image.jsonl')
        .readAsLinesSync()
        .map(jsonDecode)
        .whereType<Map>()
        .firstWhere((row) => row['type'] == 'tool/result');
    final result = SessionLogEvent.fromJson(raw) as ToolResultEvent;
    expect(MediaMeta.fromToolMeta(result.meta)?.status, MediaStatus.done);
    expect(client.events.hasListener, isTrue);
    client.events.add(result);
    await tester.pump();
    await container.read(generatedMediaProvider.future);
    expect(reads, 2);

    final data = Map<String, Object?>.from(raw['data'] as Map);
    data['message'] = {...data['message'] as Map, 'isError': true};
    client.events.add(SessionLogEvent.fromJson({...raw, 'seq': 6, 'data': data}));
    await tester.pump();
    expect(reads, 2);

    client.events.add(TurnEndedEvent(7, DateTime.now(), const {}, turn: 1, reason: const TurnEndReason('completed')));
    await tester.pump();
    await container.read(generatedMediaProvider.future);
    expect(reads, 3);
    await tester.pump(const Duration(milliseconds: 50));
  });
}

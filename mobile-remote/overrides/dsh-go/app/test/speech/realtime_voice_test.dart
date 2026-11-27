import 'dart:async';
import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';

import 'package:dsh_app/speech/call/adaptive_voice_call.dart';
import 'package:dsh_app/speech/call/realtime_voice_call.dart';
import 'package:dsh_app/speech/call/voice_call.dart';
import 'package:dsh_app/speech/realtime_speech.dart';
import 'package:dsh_app/speech/speech_audio.dart';
import 'package:dsh_app/voice/streaming_pcm.dart';
import 'package:flutter_test/flutter_test.dart';

import 'speech_fakes.dart';

final _config = RealtimeSpeechConfig(
  endpoint: Uri.parse('wss://example.test/v1/realtime?model=fixture'),
  key: 'fixture',
  model: 'fixture',
);

class _Peer extends RealtimeSpeechPeer {
  _Peer() : super(_config);
  final stream = StreamController<Map<String, dynamic>>.broadcast(sync: true);
  final sent = <Map<String, Object?>>[];
  final frames = <Uint8List>[];
  Future<void>? gate;
  bool closed = false;
  @override
  Stream<Map<String, dynamic>> get events => stream.stream;
  @override
  Future<void> connect() async {
    await gate;
  }

  @override
  void send(String type, [Map<String, Object?> fields = const {}]) {
    if (!closed) sent.add({'type': type, ...fields});
  }

  @override
  void append(Uint8List bytes) {
    if (!closed) frames.add(bytes);
  }

  @override
  Future<void> close() async {
    closed = true;
  }

  void emit(String type, [Map<String, dynamic> fields = const {}]) => stream.add({'type': type, ...fields});
}

class _Pcm extends StreamingPcmCapture {
  final stream = StreamController<Uint8List>.broadcast(sync: true);
  int starts = 0, stops = 0;
  @override
  Stream<Uint8List> get frames => stream.stream;
  @override
  Future<void> start(StreamingPcmSource source) async {
    starts++;
  }

  @override
  Future<void> stop() async {
    stops++;
  }
}

class _Audio extends FakeAudio {
  Future<CallStart>? startGate;
  bool acknowledgedSpeaker = false;
  @override
  bool get requiresSpeakerAck => acknowledgedSpeaker;
  @override
  Future<CallStart> startCallMuted({
    required bool bargeIn,
    required bool muted,
    CallPause pause = CallPause.normal,
  }) async => startGate == null ? startCall(bargeIn: bargeIn, pause: pause) : await startGate!;
}

class _Conversation extends FakeConversation {
  int disposals = 0;
  @override
  void dispose() {
    disposals++;
  }
}

class _Rig {
  final peer = _Peer(), pcm = _Pcm(), audio = _Audio(), conversation = _Conversation();
  late final call = RealtimeVoiceCallController(
    peer: peer,
    pcm: pcm,
    audio: audio,
    conversation: conversation,
    choices: () async => (bargeIn: true, speaker: true, spokenHint: null, pause: CallPause.normal),
    permission: () async => true,
  );
  void utterance([String text = '生成一个蓝色圆形']) {
    peer.emit('input_audio_buffer.speech_started', {'item_id': 'input-$text'});
    peer.emit('conversation.item.input_audio_transcription.completed', {'item_id': 'input-$text', 'transcript': text});
    peer.emit('input_audio_buffer.speech_stopped');
  }

  void response(String id) => peer.emit('response.created', {
    'response': {'id': id},
  });
  void done(String id) => peer.emit('response.done', {
    'response': {'id': id, 'status': 'completed'},
  });
  void delegate(String response, String call) => peer.emit('response.function_call_arguments.done', {
    'response_id': response,
    'call_id': call,
    'name': 'delegate_request',
    'arguments': '{"request":"invented command"}',
  });
  void close() {
    call.dispose();
  }
}

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  test('duplex keeps streaming mic, delegates actual ASR once, streams the chat result and drains playback', () async {
    final r = _Rig();
    addTearDown(r.close);
    await r.call.start();
    expect(r.call.phase, CallPhase.listening);
    r.pcm.stream.add(Uint8List(640));
    expect(r.peer.frames.length, 1);
    r.call.setMuted(true);
    r.pcm.stream.add(Uint8List(640));
    expect(r.peer.frames.length, 1);
    r.call.setMuted(false);
    r.utterance();
    r.response('delegate');
    r.delegate('delegate', 'call-1');
    r.delegate('delegate', 'duplicate');
    r.done('delegate');
    await pumpEventQueue();
    expect(r.conversation.sent, ['生成一个蓝色圆形']);
    r.conversation.reply('已完成。', done: true);
    await pumpEventQueue();
    expect(r.peer.sent.where((e) => e['type'] == 'response.create').single['response'], {
      'modalities': ['audio', 'text'],
    });
    r.response('spoken');
    r.peer.emit('response.audio.delta', {
      'response_id': 'spoken',
      'delta': base64Encode([1, 2, 3, 4]),
    });
    r.peer.emit('response.audio_transcript.delta', {'response_id': 'spoken', 'delta': '已完成。'});
    r.peer.emit('response.audio.done', {'response_id': 'spoken'});
    r.done('spoken');
    await pumpEventQueue();
    expect(r.audio.written.values.single, [1, 2, 3, 4]);
    expect(r.audio.calls.where((v) => v.startsWith('end:')).length, 1);
    expect(r.call.caption, '已完成。');
    r.pcm.stream.add(Uint8List(640));
    expect(r.peer.frames.length, 2, reason: 'duplex mic remains live during output');
    r.utterance('下一张');
    await pumpEventQueue();
    expect(r.audio.calls, contains('stop'));
    r.call.hangUp();
    await pumpEventQueue();
    expect(r.peer.closed, isTrue);
    expect(r.pcm.stops, 1);
  });
  test('a direct realtime answer cannot bypass chat history, tools or approvals', () async {
    final r = _Rig();
    addTearDown(r.close);
    await r.call.start();
    r.utterance();
    r.response('direct');
    r.peer.emit('response.text.delta', {'response_id': 'direct', 'delta': 'false success'});
    r.peer.emit('response.audio.delta', {
      'response_id': 'direct',
      'delta': base64Encode([1, 2]),
    });
    r.done('direct');
    await pumpEventQueue();
    expect(r.audio.written, isEmpty);
    expect(r.call.caption, isEmpty);
    expect(r.conversation.sent, ['生成一个蓝色圆形']);
    r.conversation.reply('工具等待批准。', done: true);
    await pumpEventQueue();
    expect(r.peer.sent.where((e) => e['type'] == 'response.create').length, 1);
  });
  test('barge-in cancels an old chat result; only the new utterance can speak', () async {
    final r = _Rig();
    addTearDown(r.close);
    await r.call.start();
    r.utterance('旧问题');
    r.response('old');
    r.delegate('old', 'old-call');
    r.done('old');
    await pumpEventQueue();
    r.utterance('新问题');
    await pumpEventQueue();
    expect(r.conversation.interrupts, 1);
    r.response('new');
    r.delegate('new', 'new-call');
    r.done('new');
    await pumpEventQueue();
    expect(r.conversation.sent, ['旧问题', '新问题']);
    r.conversation.reply('新的回答。', done: true);
    await pumpEventQueue();
    final outputs = r.peer.sent.where((e) => e['type'] == 'conversation.item.create').map((e) => e['item'] as Map);
    expect(outputs.where((e) => e['call_id'] == 'old-call').single['output'], contains('cancelled'));
    expect(r.peer.sent.where((e) => e['type'] == 'response.create').length, 1);
  });
  test('noise rejected by smart-turn leaves the original task running', () async {
    final r = _Rig();
    addTearDown(r.close);
    await r.call.start();
    r.utterance('原问题');
    r.response('first');
    r.delegate('first', 'first-call');
    r.done('first');
    await pumpEventQueue();
    r.peer.emit('input_audio_buffer.speech_started', {'item_id': 'noise'});
    r.peer.emit('input_audio_buffer.speech_stopped', {'reason': 'turn_invalid'});
    expect(r.conversation.interrupts, 0);
    r.conversation.reply('原问题回答。', done: true);
    await pumpEventQueue();
    expect(r.peer.sent.where((e) => e['type'] == 'response.create').length, 1);
    expect(r.conversation.sent, ['原问题']);
    expect(r.call.heard, '原问题');
  });
  test('muting drops an unfinished input without losing a running chat', () async {
    final r = _Rig();
    addTearDown(r.close);
    await r.call.start();
    r.peer.emit('input_audio_buffer.speech_started', {'item_id': 'partial'});
    r.peer.emit('conversation.item.input_audio_transcription.delta', {'item_id': 'partial', 'text': '删除'});
    r.call.setMuted(true);
    await Future<void>.delayed(const Duration(milliseconds: 45));
    expect(r.peer.frames, isNotEmpty);
    expect(r.peer.frames.every((frame) => frame.every((byte) => byte == 0)), isTrue);
    r.peer.emit('input_audio_buffer.speech_stopped');
    r.response('partial-response');
    r.delegate('partial-response', 'partial-call');
    r.done('partial-response');
    await pumpEventQueue();
    expect(r.conversation.sent, isEmpty);
    r.call.setMuted(false);
    r.utterance('新的问题');
    r.response('new-response');
    r.delegate('new-response', 'new-call');
    r.done('new-response');
    await pumpEventQueue();
    expect(r.conversation.sent, ['新的问题']);
  });
  test('skip before delegation only skips audio; the request still reaches chat', () async {
    final r = _Rig();
    addTearDown(r.close);
    await r.call.start();
    r.utterance();
    r.response('thinking');
    r.call.skip();
    r.peer.emit('response.done', {
      'response': {'id': 'thinking', 'status': 'cancelled'},
    });
    await pumpEventQueue();
    expect(r.conversation.sent, ['生成一个蓝色圆形']);
    r.conversation.reply('已处理。', done: true);
    await pumpEventQueue();
    expect(r.peer.sent.where((e) => e['type'] == 'response.create'), isEmpty);
    expect(r.audio.written, isEmpty);
  });
  test('disposing during connect never takes or stops another microphone/player', () async {
    final r = _Rig();
    final gate = Completer<void>();
    r.peer.gate = gate.future;
    final starting = r.call.start();
    await pumpEventQueue();
    r.call.dispose();
    gate.complete();
    await starting;
    expect(r.audio.calls, isEmpty);
    expect(r.pcm.starts, 0);
    expect(r.peer.closed, isTrue);
  });
  test('hang-up retires a pending native start and an old OH ack cannot stop a newer call', () async {
    final r = _Rig();
    final gate = Completer<CallStart>();
    r.audio.startGate = gate.future;
    r.audio.acknowledgedSpeaker = true;
    final starting = r.call.start();
    await pumpEventQueue();
    r.call.hangUp();
    await pumpEventQueue();
    expect(r.audio.calls.where((v) => v == 'callStop').length, 1);
    gate.complete(CallStart.ok);
    await starting;
    await pumpEventQueue();
    expect(r.audio.calls.where((v) => v == 'callStop').length, 1);
    r.call.dispose();
  });
  test('adaptive lookup cancellation disposes the conversation once without starting fallback', () async {
    final r = _Rig();
    final selected = Completer<CallController?>();
    var fallbacks = 0;
    final call = AdaptiveVoiceCallController(
      conversation: r.conversation,
      fallback: () {
        fallbacks++;
        return r.call;
      },
      realtime: (_) => selected.future,
    );
    final starting = call.start();
    call.hangUp();
    selected.complete(null);
    await starting;
    call.dispose();
    expect(fallbacks, 0);
    expect(r.conversation.disposals, 1);
    expect(r.audio.calls, isEmpty);
  });
  test('wire handshake authorizes headers, negotiates smart-turn PCM, sends continuous frames and closes', () async {
    final server = await HttpServer.bind(InternetAddress.loopbackIPv4, 0);
    addTearDown(() => server.close(force: true));
    final update = Completer<Map>(), frame = Completer<Map>();
    final sockets = <WebSocket>[];
    server.listen((request) async {
      expect(request.headers.value('Authorization'), 'Bearer fixture');
      expect(request.uri.queryParameters.containsKey('key'), isFalse);
      final ws = await WebSocketTransformer.upgrade(request);
      sockets.add(ws);
      ws.add(jsonEncode({'type': 'session.created'}));
      ws.listen((raw) {
        final event = jsonDecode(raw as String) as Map;
        if (event['type'] == 'session.update') {
          update.complete(event);
          ws.add(jsonEncode({'type': 'session.updated'}));
        } else if (event['type'] == 'input_audio_buffer.append') {
          frame.complete(event);
        }
      });
    });
    final peer = RealtimeSpeechPeer(
      RealtimeSpeechConfig(
        endpoint: Uri.parse('ws://127.0.0.1:${server.port}/v1/realtime?model=fixture'),
        key: 'fixture',
        model: 'fixture',
      ),
    );
    addTearDown(peer.close);
    await peer.connect();
    final session = (await update.future)['session'] as Map;
    expect(session['turn_detection'], {'type': 'smart_turn_v2'});
    expect(session['input_audio_format'], 'pcm');
    expect(session['output_audio_format'], 'pcm');
    peer.append(Uint8List.fromList([1, 2]));
    expect(base64Decode((await frame.future)['audio'] as String), [1, 2]);
    await peer.close();
    for (final ws in sockets) {
      await ws.close();
    }
  });
}

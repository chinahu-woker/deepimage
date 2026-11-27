import 'dart:async';
import 'dart:convert';
import 'dart:typed_data';

import '../../diagnostics/diagnostics_channel.dart';
import '../../voice/streaming_pcm.dart';
import '../deepseek_speech.dart';
import '../realtime_speech.dart';
import '../speech_audio.dart';
import '../speech_out.dart' show speakable;
import 'voice_call.dart';

/// A continuous duplex stream. Requests still go through the existing chat
/// conversation, so its history, tool execution and approvals remain authoritative.
class RealtimeVoiceCallController extends CallController {
  RealtimeVoiceCallController({
    required this.peer,
    required this.pcm,
    required this.audio,
    required this.conversation,
    required this.choices,
    this.permission,
    this.thinkingCue,
    this.disposeConversation = true,
  });
  final RealtimeSpeechPeer peer;
  final StreamingPcmCapture pcm;
  final SpeechAudio audio;
  final CallConversation conversation;
  final Future<CallChoices> Function() choices;
  final Future<bool> Function()? permission;
  final Future<void> Function()? thinkingCue;
  final bool disposeConversation;
  static int _next = 0;
  final _streamPrefix = 'do-realtime-${++_next}';
  CallPhase _phase = CallPhase.starting;
  CallEnd? _ended;
  bool _disposed = false, _asking = false, _muted = false, _speaker = true;
  bool _bargeIn = true, _nativeStarted = false, _hearing = false, _serverBusy = false;
  bool _delegating = false, _pendingResponse = false;
  int _epoch = 0, _audioBytes = 0, _archived = -1;
  int _delegatedEpoch = -1, _answerReadyEpoch = -1, _skippedEpoch = -1;
  bool _validTurn = false, _discardInput = false;
  double _micLevel = 0, _voiceLevel = 0;
  String _heard = '', _reply = '';
  String? _inputItem, _response, _output, _spokenResponse;
  bool _requestingSpeech = false, _started = false;
  Object? _error;
  Completer<String>? _transcript;
  Future<String>? _turnWords;
  String? _previousHeard;
  Completer<void>? _cancelDelegate;
  final _responseEpochs = <String, int>{};
  final _handledCalls = <String>{};
  final _turns = <CallTurn>[];
  StreamSubscription<SpeechAudioEvent>? _audioSub;
  StreamSubscription<Uint8List>? _pcmSub;
  StreamSubscription<Map<String, dynamic>>? _peerSub;
  Future<void> _audioQueue = Future.value();
  Timer? _cue, _silence;
  bool get _active => !_disposed && _phase != CallPhase.ended;

  @override
  bool get usesRealtimeAudio => true;
  @override
  CallPhase get phase => _phase;
  @override
  CallEnd? get ended => _ended;
  @override
  bool get asking => _asking;
  @override
  bool get muted => _muted;
  @override
  bool get speaker => _speaker;
  @override
  double get micLevel => _micLevel;
  @override
  double get voiceLevel => _voiceLevel;
  @override
  String get heard => _heard;
  @override
  String get caption => _reply;
  @override
  String get reply => _reply;
  @override
  Object? get error => _error;
  @override
  bool get cueStill => _phase == CallPhase.thinking && _output == null;
  @override
  List<CallTurn> get turns => List.unmodifiable(_turns);
  void _changed() {
    if (!_disposed) notifyListeners();
  }

  void _set(CallPhase phase) {
    if (!_active) return;
    _phase = phase;
    _changed();
  }

  @override
  Future<void> start() async {
    if (_started || !_active) return;
    _started = true;
    try {
      final chosen = await choices();
      if (!_active) return;
      _bargeIn = chosen.bargeIn;
      _speaker = chosen.speaker;
      if (permission case final ask?) {
        _asking = true;
        final granted = await ask();
        _asking = false;
        if (!_active) return;
        if (!granted) {
          _end(CallEnd.permission);
          return;
        }
      }
      _peerSub = peer.events.listen(_onPeer, onError: _fail);
      unawaited(const DiagnosticsChannel().recordVoiceStage('preparing', backend: 'cloud'));
      await peer.connect();
      if (!_active) return;
      _audioSub = audio.events.listen(_onAudio);
      _nativeStarted = true;
      final started = await audio.startCallMuted(bargeIn: false, muted: _muted, pause: chosen.pause);
      if (started != CallStart.ok) {
        _end(started == CallStart.permission ? CallEnd.permission : CallEnd.microphone);
        return;
      }
      if (!_active) {
        if (!audio.requiresSpeakerAck) unawaited(audio.stopCall());
        return;
      }
      await audio.mute(_muted);
      _speaker = await audio.speaker(_speaker);
      if (!_active) return;
      _pcmSub = pcm.frames.listen((bytes) {
        if (_active && !_muted && (_bargeIn || _phase != CallPhase.speaking)) peer.append(bytes);
      }, onError: _fail);
      await pcm.start(StreamingPcmSource.call);
      if (!_active) {
        unawaited(pcm.stop());
        return;
      }
      unawaited(const DiagnosticsChannel().recordVoiceStage('capture_started', backend: 'cloud'));
      _set(CallPhase.listening);
    } catch (error) {
      if (_active) _fail(error);
    }
  }

  void _onAudio(SpeechAudioEvent event) {
    if (!_active) return;
    switch (event) {
      case MicLevel(:final value):
        _micLevel = _muted ? 0 : value;
        _changed();
      case PlayLevel(:final id, :final value) when id == _output:
        _voiceLevel = value;
        _changed();
      case PlayEvent(:final id, :final phase) when id == _output:
        if (phase == PlayPhase.done || phase == PlayPhase.stopped) {
          _output = null;
          _voiceLevel = 0;
          if (!_hearing && !_serverBusy && !_delegating) _set(CallPhase.listening);
        } else if (phase == PlayPhase.error) {
          _fail(const DeepSeekSpeechError(DeepSeekSpeechFailure.protocol));
        }
      case CallError():
        _end(CallEnd.microphone);
      default:
        break;
    }
  }

  void _onPeer(Map<String, dynamic> event) {
    if (!_active) return;
    final type = event['type'];
    final id = event['response_id'];
    switch (type) {
      case 'error':
        _fail(const DeepSeekSpeechError(DeepSeekSpeechFailure.protocol));
      case 'input_audio_buffer.speech_started':
        if (_muted) return;
        _discardInput = false;
        // A started segment can still be rejected by smart-turn as noise.
        // Keep the existing chat alive until a valid new turn is committed.
        _previousHeard = _heard;
        _inputItem = event['item_id'] as String?;
        _hearing = true;
        _heard = '';
        _error = null;
        _transcript = Completer<String>();
        _cue?.cancel();
        if (_bargeIn && _output != null) unawaited(audio.duck(_output!, true));
        _set(CallPhase.hearing);
      case 'conversation.item.input_audio_transcription.delta':
        if (!_sameInput(event)) return;
        _heard = '${event['text'] ?? ''}${event['stash'] ?? ''}';
        _changed();
      case 'conversation.item.input_audio_transcription.completed':
        if (!_sameInput(event)) return;
        _heard = event['transcript'] is String ? event['transcript'] as String : '';
        _transcript?.completeIfPending(_heard);
        _changed();
      case 'input_audio_buffer.speech_stopped':
        if (_discardInput || _muted) return;
        _hearing = false;
        if (event['reason'] == 'turn_invalid') {
          _restoreInput();
          return;
        }
        final previous = _previousHeard;
        if (previous != null && _archived != _epoch && previous.isNotEmpty && _reply.isNotEmpty) {
          _turns.add(CallTurn(previous, her: _reply, cut: true));
        }
        _previousHeard = null;
        _epoch++;
        _pendingResponse = false;
        _requestingSpeech = false;
        _spokenResponse = null;
        _reply = '';
        _turnWords = _transcript?.future;
        _validTurn = true;
        if (_bargeIn) {
          _cancelDelegate?.completeIfPending();
          if (_delegating) unawaited(conversation.interrupt());
          _stopAudio();
        }
        _think();
      case 'response.created':
        final response = event['response'];
        if (response is! Map || response['id'] is! String) return;
        _response = response['id'] as String;
        _responseEpochs[_response!] = _epoch;
        if (_requestingSpeech) {
          _spokenResponse = _response;
          _requestingSpeech = false;
        }
        _serverBusy = true;
        _audioBytes = 0;
      case 'response.function_call_arguments.done':
        final call = event['call_id'];
        if (call is! String || event['name'] != 'delegate_request' || !_handledCalls.add(call)) return;
        if (_handledCalls.length > 128) _handledCalls.remove(_handledCalls.first);
        final epoch = id is String ? _responseEpochs[id] : null;
        if (epoch != _epoch || !_validTurn) {
          _toolOutput(call, {'cancelled': true});
          return;
        }
        if (_delegatedEpoch == _epoch) {
          _toolOutput(call, {'error': 'This request is already delegated. Use its completed result.'});
          return;
        }
        _delegatedEpoch = _epoch;
        unawaited(_delegate(call, _epoch, _turnWords));
      case 'response.audio.delta':
        if (!_currentResponse(id) || _answerReadyEpoch != _epoch || id != _spokenResponse || _skippedEpoch == _epoch) {
          return;
        }
        final encoded = event['delta'];
        if (encoded is! String) return;
        if (encoded.length > 6 * 1024 * 1024) {
          _fail(const DeepSeekSpeechError(DeepSeekSpeechFailure.tooLarge));
          return;
        }
        try {
          _queueAudio(base64Decode(encoded), id as String, _epoch);
        } catch (_) {
          _fail(const DeepSeekSpeechError(DeepSeekSpeechFailure.protocol));
        }
      case 'response.audio_transcript.delta' || 'response.text.delta':
        if (!_currentResponse(id) || _answerReadyEpoch != _epoch || id != _spokenResponse || _skippedEpoch == _epoch) {
          return;
        }
        if (event['delta'] case final String text) {
          _reply += text;
          _changed();
        }
      case 'response.audio.done':
        if (!_currentResponse(id)) return;
        final output = '$_streamPrefix-$id';
        _audioQueue = _audioQueue
            .then((_) async {
              if (_active && _output == output) await audio.end(output);
            })
            .catchError(_fail);
      case 'response.done':
        final response = event['response'];
        if (response is! Map) return;
        final done = response['id'];
        if (done != _response) {
          if (done is String) _responseEpochs.remove(done);
          return;
        }
        _serverBusy = false;
        if (response['status'] == 'failed') {
          _fail(const DeepSeekSpeechError(DeepSeekSpeechFailure.busy));
          return;
        }
        // Some realtime providers elect to answer directly despite their tool
        // instruction. Keep the chat authoritative rather than dropping its
        // task/history: inject one client-owned delegation, never a second send.
        if (_validTurn && _delegatedEpoch != _epoch && (response['status'] != 'cancelled' || _skippedEpoch == _epoch)) {
          final call = '$_streamPrefix-delegate-$_epoch';
          _delegatedEpoch = _epoch;
          peer.send('conversation.item.create', {
            'item': {'type': 'function_call', 'call_id': call, 'name': 'delegate_request', 'arguments': '{}'},
          });
          unawaited(_delegate(call, _epoch, _turnWords));
        }
        if (!_delegating && !_hearing && _reply.isNotEmpty) _archive(cut: response['status'] == 'cancelled');
        _resumeToolResponse();
        if (!_delegating && !_hearing && _output == null && !_pendingResponse) _set(CallPhase.listening);
        if (done is String) _responseEpochs.remove(done);
    }
  }

  void _restoreInput() {
    _discardInput = true;
    _hearing = false;
    _transcript?.completeIfPending('');
    _heard = _previousHeard ?? _heard;
    _previousHeard = null;
    if (_output != null) unawaited(audio.duck(_output!, false));
    _resumeToolResponse();
    _set(
      _delegating || _serverBusy
          ? CallPhase.thinking
          : _output != null
          ? CallPhase.speaking
          : CallPhase.listening,
    );
  }

  bool _sameInput(Map<String, dynamic> event) =>
      !_discardInput && !_muted && (_inputItem == null || event['item_id'] == _inputItem);
  bool _currentResponse(Object? id) => id is String && id == _response && _responseEpochs[id] == _epoch;

  Future<void> _delegate(String call, int epoch, Future<String>? words) async {
    // Route the recognized utterance, not model-invented tool arguments, to
    // the chat. It remains the single authority for actions and permissions.
    final cancel = _cancelDelegate = Completer<void>();
    StreamSubscription<CallReply>? replies;
    _delegating = true;
    _think();
    try {
      final text = await (words ?? Future.value(_heard)).timeout(const Duration(seconds: 5));
      if (!_active || epoch != _epoch) {
        _toolOutput(call, {'cancelled': true});
        return;
      }
      if (text.trim().isEmpty) throw const DeepSeekSpeechError(DeepSeekSpeechFailure.rejected);
      final result = Completer<String>();
      replies = conversation.replies.listen(
        (reply) {
          if (reply.done && !result.isCompleted) result.complete(reply.text);
        },
        onError: (Object error) {
          if (!result.isCompleted) result.completeError(error);
        },
      );
      if (!await conversation.send(text)) throw const CallSendFailed();
      final answer = await Future.any([result.future, cancel.future.then((_) => '')])
          .timeout(const Duration(minutes: 3));
      if (!_active || epoch != _epoch) {
        _toolOutput(call, {'cancelled': true});
        return;
      }
      _toolOutput(call, {'answer': String.fromCharCodes(speakable(answer).runes.take(12000))});
      _answerReadyEpoch = epoch;
      _pendingResponse = true;
    } catch (error) {
      if (_active && epoch == _epoch) {
        _error = error;
        _toolOutput(call, {'error': 'The conversation could not answer. Ask the user to retry; do not claim success.'});
        _answerReadyEpoch = epoch;
        _pendingResponse = true;
      }
    } finally {
      await replies?.cancel();
      if (identical(_cancelDelegate, cancel)) {
        _cancelDelegate = null;
        _delegating = false;
        _resumeToolResponse();
      }
    }
  }

  void _toolOutput(String call, Map<String, Object?> output) => peer.send('conversation.item.create', {
    'item': {'type': 'function_call_output', 'call_id': call, 'output': jsonEncode(output)},
  });

  void _resumeToolResponse() {
    if (!_active || !_pendingResponse || _hearing || _serverBusy) return;
    _pendingResponse = false;
    if (_skippedEpoch == _epoch) return;
    _serverBusy = true;
    _requestingSpeech = true;
    peer.send('response.create', {
      'response': {
        'modalities': ['audio', 'text'],
      },
    });
  }

  void _queueAudio(Uint8List bytes, String response, int epoch) {
    _audioBytes += bytes.length;
    if (_audioBytes > 4 * 1024 * 1024) {
      _fail(const DeepSeekSpeechError(DeepSeekSpeechFailure.tooLarge));
      return;
    }
    final output = '$_streamPrefix-$response';
    _audioQueue = _audioQueue
        .then((_) async {
          if (!_active || epoch != _epoch || _skippedEpoch == epoch) return;
          if (_output != output) {
            if (!await audio.open(output, rate: 24000, call: true, levels: true)) {
              throw const DeepSeekSpeechError(DeepSeekSpeechFailure.protocol);
            }
            if (!_active || epoch != _epoch) return;
            _output = output;
          }
          _cue?.cancel();
          _set(CallPhase.speaking);
          if (await audio.write(output, bytes) < 0) throw const DeepSeekSpeechError(DeepSeekSpeechFailure.protocol);
        })
        .catchError(_fail);
  }

  void _think() {
    _set(CallPhase.thinking);
    _cue?.cancel();
    _cue = Timer(const Duration(milliseconds: 1200), () {
      if (_active && cueStill) unawaited(thinkingCue?.call());
    });
  }

  void _archive({required bool cut}) {
    if (_archived == _epoch || _heard.trim().isEmpty || _reply.trim().isEmpty) return;
    _archived = _epoch;
    _turns.add(CallTurn(_heard, her: _reply, cut: cut));
  }

  void _stopAudio() {
    _output = null;
    _voiceLevel = 0;
    unawaited(audio.stop());
  }

  void _fail(Object error, [StackTrace? stack]) {
    if (!_active) return;
    _error = error;
    unawaited(const DiagnosticsChannel().recordVoiceStage('failed', backend: 'cloud'));
    _end(CallEnd.failed);
  }

  @override
  Future<void> refreshRecognizer() async {}
  @override
  void live(String text) {}
  @override
  void setMuted(bool on) {
    _muted = on;
    _micLevel = 0;
    if (_nativeStarted) {
      unawaited(audio.mute(on));
      _silence?.cancel();
      if (on) {
        // smart_turn_v2 ignores clear/commit. Keep its clock moving with
        // generated silence; never upload microphone bytes while muted.
        if (_hearing) {
          _restoreInput();
        }
        final silence = Uint8List(640);
        _silence = Timer.periodic(const Duration(milliseconds: 20), (_) {
          if (_active && _muted) peer.append(silence);
        });
      }
    }
    _changed();
  }

  @override
  void setPause(CallPause pause) {}
  @override
  Future<void> setSpeaker(bool on) async {
    if (!_active) return;
    try {
      _speaker = await audio.speaker(on);
    } catch (error) {
      _error = error;
    }
    _changed();
  }

  @override
  void skip() {
    if (!_active) return;
    _skippedEpoch = _epoch;
    if (_serverBusy) peer.send('response.cancel');
    _stopAudio();
    _cue?.cancel();
    _set(CallPhase.listening);
  }

  @override
  void hangUp() => _end(CallEnd.hungUp);
  @override
  void backgrounded() {
    if (!_asking) _end(CallEnd.background);
  }

  void _end(CallEnd reason) {
    if (_phase == CallPhase.ended) return;
    _ended = reason;
    _phase = CallPhase.ended;
    _cue?.cancel();
    _silence?.cancel();
    _cancelDelegate?.completeIfPending();
    _transcript?.completeIfPending('');
    if (_nativeStarted) _stopAudio();
    if (_nativeStarted) {
      unawaited(audio.stopCall());
      unawaited(pcm.stop());
    }
    unawaited(_audioSub?.cancel());
    unawaited(_pcmSub?.cancel());
    unawaited(_peerSub?.cancel());
    unawaited(peer.close());
    _changed();
  }

  @override
  void dispose() {
    _disposed = true;
    _end(CallEnd.hungUp);
    if (disposeConversation) conversation.dispose();
    super.dispose();
  }
}

extension<T> on Completer<T> {
  void completeIfPending([FutureOr<T>? value]) {
    if (!isCompleted) complete(value);
  }
}

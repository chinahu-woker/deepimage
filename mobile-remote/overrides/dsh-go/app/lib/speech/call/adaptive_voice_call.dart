import 'dart:async';

import '../speech_audio.dart';
import 'voice_call.dart';

/// Choose the account's available transport before acquiring its microphone.
/// One owner disposes the conversation, including cancellation during lookup.
class AdaptiveVoiceCallController extends CallController {
  AdaptiveVoiceCallController({required this.conversation, required this.fallback, required this.realtime});
  final CallConversation conversation;
  final CallController Function() fallback;
  final Future<CallController?> Function(bool Function() current) realtime;
  CallController? _delegate;
  CallEnd? _earlyEnd;
  Object? _error;
  bool _disposed = false, _starting = false, _muted = false;
  bool? _speaker;
  CallPause? _pause;
  bool get _current => !_disposed && _earlyEnd == null;

  @override
  CallPhase get phase => _earlyEnd != null ? CallPhase.ended : _delegate?.phase ?? CallPhase.starting;
  @override
  CallEnd? get ended => _earlyEnd ?? _delegate?.ended;
  @override
  bool get asking => _delegate?.asking ?? false;
  @override
  bool get muted => _delegate?.muted ?? _muted;
  @override
  bool get speaker => _delegate?.speaker ?? _speaker ?? true;
  @override
  double get micLevel => _delegate?.micLevel ?? 0;
  @override
  double get voiceLevel => _delegate?.voiceLevel ?? 0;
  @override
  String get heard => _delegate?.heard ?? '';
  @override
  String get caption => _delegate?.caption ?? '';
  @override
  String get reply => _delegate?.reply ?? '';
  @override
  List<CallTurn> get turns => _delegate?.turns ?? const [];
  @override
  Object? get error => _error ?? _delegate?.error;
  @override
  bool get cueStill => _delegate?.cueStill ?? false;
  @override
  bool get usesRealtimeAudio => _delegate?.usesRealtimeAudio ?? false;

  void _changed() {
    if (!_disposed) notifyListeners();
  }

  @override
  Future<void> start() async {
    if (_starting || !_current) return;
    _starting = true;
    try {
      final selected = await realtime(() => _current);
      if (!_current) {
        selected?.dispose();
        return;
      }
      final delegate = _delegate = selected ?? fallback();
      delegate.addListener(_changed);
      delegate.setMuted(_muted);
      await delegate.start();
      if (!_current) return;
      if (_speaker case final on?) await delegate.setSpeaker(on);
      if (_pause case final pause?) delegate.setPause(pause);
      _changed();
    } catch (error) {
      if (!_current) return;
      _error = error;
      _earlyEnd = CallEnd.failed;
      _delegate?.hangUp();
      _changed();
    }
  }

  @override
  Future<void> refreshRecognizer() async {
    await _delegate?.refreshRecognizer();
  }

  @override
  void live(String text) => _delegate?.live(text);
  @override
  void setMuted(bool on) {
    _muted = on;
    _delegate?.setMuted(on);
    _changed();
  }

  @override
  void setPause(CallPause pause) {
    _pause = pause;
    _delegate?.setPause(pause);
  }

  @override
  Future<void> setSpeaker(bool on) async {
    _speaker = on;
    await _delegate?.setSpeaker(on);
    _changed();
  }

  @override
  void skip() => _delegate?.skip();
  @override
  void hangUp() {
    _earlyEnd ??= CallEnd.hungUp;
    _delegate?.hangUp();
    _changed();
  }

  @override
  void backgrounded() {
    if (asking) return;
    _earlyEnd ??= CallEnd.background;
    _delegate?.backgrounded();
    _changed();
  }

  @override
  void dispose() {
    _disposed = true;
    _delegate?.removeListener(_changed);
    _delegate?.dispose();
    conversation.dispose();
    super.dispose();
  }
}

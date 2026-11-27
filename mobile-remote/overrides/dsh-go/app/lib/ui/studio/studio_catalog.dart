// Account-scoped display metadata. The engine still owns model selection and routing.
enum StudioModelKind { chat, image, video, asr, speech, realtime, embedding, rerank, ocr, other }

class StudioCatalogEntry {
  const StudioCatalogEntry(this.kind, this.description, {this.endpoints = const []});
  final StudioModelKind kind;
  final String description;
  final List<String> endpoints;

  // Only batch audio endpoints accept the recorded WAV / return synthesized audio.
  // Realtime and chat audio use different wire protocols.
  static StudioModelKind? audioRoute(String endpoint) {
    final name = endpoint.trim().toLowerCase().replaceAll('_', '-').replaceFirst(RegExp(r'^/?(?:v1/)?'), '');
    return switch (name) {
      'audio/transcriptions' ||
      'audio/transcription' ||
      'audio-transcription' ||
      'audio-transcriptions' ||
      'openai-audio-transcription' => StudioModelKind.asr,
      'audio/speech' || 'audio-speech' || 'openai-tts' || 'openai-audio-speech' => StudioModelKind.speech,
      'realtime' || 'openai-realtime' || 'qwen-realtime' => StudioModelKind.realtime,
      _ => null,
    };
  }

  bool get hasCallRoute => endpoints.any((route) => audioRoute(route) == kind);

  factory StudioCatalogEntry.fromRelay(String id, Map data) {
    final endpoints = data['supported_endpoint_types'];
    final types = endpoints is List ? endpoints.whereType<String>().toList() : <String>[];
    StudioModelKind? kindOf(String value) {
      final s = value.trim().toLowerCase().replaceAll('_', '-');
      bool has(String parts) => RegExp('(?:^|[.:/-])(?:$parts)(?:\$|[.:/-])').hasMatch(s);
      if (has('rerank|reranking|reranker')) return StudioModelKind.rerank;
      if (has('embedding|embeddings|embed|feature-extraction|sentence-similarity|bge')) {
        return StudioModelKind.embedding;
      }
      if (has('transcriptions?|transcribe|asr|whisper|speech-to-text|automatic-speech-recognition')) {
        return StudioModelKind.asr;
      }
      if (has('audio-speech|text-to-speech|tts')) return StudioModelKind.speech;
      if (has('realtime')) return StudioModelKind.realtime;
      if (has('ocr|paddleocr')) return StudioModelKind.ocr;
      if (const {'image-text-to-text', 'video-text-to-text', 'audio-text-to-text', 'image-to-text'}.contains(s)) {
        return StudioModelKind.chat;
      }
      if (has('moderation|classification|music|realtime|audio-generation|text-to-audio') || s == 'audio') {
        return StudioModelKind.other;
      }
      if (has('video|seedance|t2v|i2v|s2v|kf2v|h3')) return StudioModelKind.video;
      if (has('image|seedream|imagen|flux|midjourney|dall-e|t2i')) return StudioModelKind.image;
      if (['text', 'chat', 'llm', 'text-generation', 'chat-completion', 'chat-completions'].contains(s)) {
        return StudioModelKind.chat;
      }
      return null;
    }

    final declared = [
      data['model_type'],
      data['task'],
      data['pipeline_tag'],
    ].whereType<String>().map(kindOf).nonNulls.toList();
    final specific = types.map(kindOf).nonNulls.firstOrNull;
    final chat = types.any(const {'openai', 'openai-response', 'anthropic', 'gemini'}.contains);
    final output = data['output_modalities'] ?? data['outputModalities'];
    final outputKind = output is List && output.length == 1
        ? switch (output.first) {
            'image' => StudioModelKind.image,
            'video' => StudioModelKind.video,
            'audio' => StudioModelKind.other,
            _ => null,
          }
        : null;
    final kind =
        types.map(audioRoute).nonNulls.firstOrNull ??
        declared.where((kind) => kind != StudioModelKind.chat).firstOrNull ??
        specific ??
        outputKind ??
        declared.firstOrNull ??
        kindOf(id) ??
        (chat ? StudioModelKind.chat : StudioModelKind.other);
    final description = data['description'];
    return StudioCatalogEntry(kind, description is String ? description.trim() : '', endpoints: types);
  }

  Map<String, Object?> toJson() => {
    'type': kind.name,
    if (description.isNotEmpty) 'description': description,
    if (endpoints.isNotEmpty) 'endpoints': endpoints,
  };

  static StudioCatalogEntry? decode(Object? data) {
    if (data is! Map) return null;
    final kind = StudioModelKind.values.where((k) => k.name == data['type']).firstOrNull;
    if (kind == null) return null;
    return StudioCatalogEntry(
      kind,
      data['description'] is String ? data['description'] : '',
      endpoints: data['endpoints'] is List ? (data['endpoints'] as List).whereType<String>().toList() : const [],
    );
  }
}

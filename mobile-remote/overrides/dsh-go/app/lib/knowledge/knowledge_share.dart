import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';

import '../links/share_intake.dart';
import '../state/compose_inbox.dart';
import 'knowledge_ingest.dart';
import 'knowledge_store.dart';

const knowledgeBatchLimit = 32 * 1024 * 1024;

/// Only document/text arrivals offer knowledge import. Photos and videos keep
/// their existing chat entry; files can always be imported from the library.
bool offersKnowledgeImport(IncomingShare share) =>
    share.composedText.trim().isNotEmpty ||
    share.files.any(
      (file) => RegExp(
        r'\.(txt|text|md|markdown|csv|tsv|json|jsonl|log|yaml|yml|xml|pdf|docx|pptx|xlsx)$',
        caseSensitive: false,
      ).hasMatch(file.name),
    );

class KnowledgeSharedItem {
  const KnowledgeSharedItem({required this.title, required this.bytes, this.path, this.text});
  final String title;
  final Uint8List bytes;
  final String? path, text;

  Future<KnowledgeInput> input() async {
    final body = text;
    if (body == null) return knowledgeFile(title, bytes, kind: 'shared-file');
    return KnowledgeInput(
      key: 'shared-text:${knowledgeDigest(bytes)}',
      title: title,
      kind: 'shared-text',
      origin: title,
      sections: knowledgeTextSections(body),
      original: bytes,
    );
  }
}

/// Read immediately on receipt, before another Android share prunes its slot.
/// The same buffered bytes also serve the existing chat fallback.
class KnowledgeShareDraft {
  const KnowledgeShareDraft(this.source, this.items, this.unreadable);
  final IncomingShare source;
  final List<KnowledgeSharedItem> items;
  final List<String> unreadable;

  static Future<KnowledgeShareDraft> read(IncomingShare share) async {
    final items = <KnowledgeSharedItem>[];
    final unreadable = <String>[];
    var used = 0;
    final text = share.composedText.trim();
    if (text.isNotEmpty) {
      final bytes = utf8.encode(text);
      if (bytes.length <= knowledgeFileLimit) {
        final subject = share.subject?.trim();
        final heading = subject?.isNotEmpty == true ? subject! : text.split('\n').first;
        items.add(
          KnowledgeSharedItem(title: '${String.fromCharCodes(heading.runes.take(80))}.txt', text: text, bytes: bytes),
        );
        used += bytes.length;
      } else {
        unreadable.add('text');
      }
    }
    for (final shared in share.files) {
      try {
        final builder = BytesBuilder(copy: false);
        await for (final chunk in File(shared.path).openRead()) {
          if (builder.length + chunk.length > knowledgeFileLimit ||
              used + builder.length + chunk.length > knowledgeBatchLimit) {
            throw const FormatException('Shared file exceeds knowledge import limit.');
          }
          builder.add(chunk);
        }
        final bytes = builder.takeBytes();
        used += bytes.length;
        items.add(KnowledgeSharedItem(title: shared.name, bytes: bytes, path: shared.path));
      } catch (_) {
        unreadable.add(shared.name);
      }
    }
    return KnowledgeShareDraft(share, items, unreadable);
  }

  Future<ComposeRequest> compose({required int heldBytes}) => ComposeRequest.fromShare(
    source,
    heldBytes: heldBytes,
    read: (path) async {
      final file = items.where((item) => item.path == path).firstOrNull;
      if (file == null) throw const FileSystemException('Shared file was not read.');
      return file.bytes;
    },
  );

  void dispose() => ComposeRequest.discardShare(source);
}

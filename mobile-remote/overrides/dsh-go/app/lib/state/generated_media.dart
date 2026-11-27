// The media plugin's durable works index, scoped to the active account's sessions.
import 'dart:convert';
import 'dart:io';

import 'package:dsh_client/dsh_client.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../share_code/guest_fs.dart';
import 'connection_state.dart';
import 'read_list_identity.dart';
import 'sessions_state.dart';

class GeneratedMedia {
  const GeneratedMedia({
    required this.id,
    required this.sessionId,
    required this.createdAt,
    required this.meta,
    required this.index,
  });
  final String id, sessionId;
  final DateTime createdAt;
  final MediaMeta meta;
  final int index;
  MediaItem get item => meta.items[index];
}

/// Only committed records appear: temporary files, failed requests and other
/// accounts' sessions never become library items. Files stay in their workspace.
Future<List<GeneratedMedia>> readGeneratedMedia(Directory works, Set<String> sessions) async {
  if (!await works.exists()) return const [];
  final result = <GeneratedMedia>[];
  final seen = <String>{};
  await for (final day in works.list(followLinks: false)) {
    if (day is! Directory) continue;
    await for (final record in day.list(followLinks: false)) {
      if (record is! File || !record.path.endsWith('.json')) continue;
      try {
        if (await record.length() > 64 * 1024) continue;
        final raw = jsonDecode(await record.readAsString());
        if (raw is! Map || raw['schemaVersion'] != 1 || !sessions.contains(raw['sessionId'])) continue;
        final meta = MediaMeta.fromJson(raw['media']);
        final date = DateTime.tryParse(raw['createdAt']?.toString() ?? '');
        if (meta == null || meta.status != MediaStatus.done || date == null) continue;
        for (final (i, item) in meta.items.indexed) {
          if (!seen.add(item.path)) continue;
          result.add(
            GeneratedMedia(
              id: '${raw['rid']}:$i',
              sessionId: raw['sessionId'] as String,
              createdAt: date,
              meta: meta,
              index: i,
            ),
          );
        }
      } on FormatException {
        // A damaged record must not hide the rest of the library.
      } on FileSystemException {
        // The producing request or its cleanup can retire a record during a scan.
      }
    }
  }
  result.sort((a, b) => b.createdAt.compareTo(a.createdAt));
  return List.unmodifiable(result);
}

final generatedMediaProvider = FutureProvider.autoDispose<List<GeneratedMedia>>((ref) async {
  ref.watch(readListIdentityProvider);
  final conn = ref.watch(activeConnectionProvider).value;
  if (conn == null || !conn.isLocal) throw const GeneratedMediaUnavailable();
  await ref.watch(sessionsProvider.future);
  final sessions = ref.read(sessionsProvider.notifier).allSessions;
  final fs = await GuestFs.local();
  if (fs == null) throw const GeneratedMediaUnavailable();
  return readGeneratedMedia(
    fs.dir('${GuestFs.dshHome}/media/dsh-media/works'),
    sessions.map((s) => s.sessionId).toSet(),
  );
});

class GeneratedMediaUnavailable implements Exception {
  const GeneratedMediaUnavailable();
}

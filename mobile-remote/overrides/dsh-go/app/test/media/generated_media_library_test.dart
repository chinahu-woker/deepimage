import 'dart:convert';
import 'dart:io';

import 'package:dsh_app/state/generated_media.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  test('library reads committed images and videos for authorized sessions only', () async {
    final root = await Directory.systemTemp.createTemp('deepoperation-library-');
    addTearDown(() => root.delete(recursive: true));
    final day = await Directory('${root.path}/2026-11-25').create();
    Future<void> record(
      String name,
      String session,
      String kind,
      String date, {
      String status = 'done',
      String? path,
    }) async {
      await File('${day.path}/$name.json').writeAsString(
        jsonEncode({
          'schemaVersion': 1,
          'rid': name,
          'sessionId': session,
          'createdAt': date,
          'media': {
            'v': 1,
            'kind': kind,
            'status': status,
            'items': [
              {
                'path': path ?? '/root/workspace/generated/$name.${kind == 'video' ? 'mp4' : 'png'}',
                'mime': kind == 'video' ? 'video/mp4' : 'image/png',
                'width': 640,
                'height': 480,
              },
            ],
          },
        }),
      );
    }

    await record('image', 'mine', 'image', '2026-11-25T10:00:00Z');
    await record('video', 'mine', 'video', '2026-11-25T11:00:00Z');
    await record('other-account', 'theirs', 'image', '2026-11-25T12:00:00Z');
    await record('failed', 'mine', 'image', '2026-11-25T12:00:00Z', status: 'failed');
    await File('${day.path}/broken.json').writeAsString('{');
    await File('${day.path}/.partial.tmp').writeAsString('{}');
    final rows = await readGeneratedMedia(root, {'mine'});
    expect(rows.map((r) => r.id), ['video:0', 'image:0']);
    expect(rows.first.item.isVideo, isTrue);
    expect(rows.last.item.isVideo, isFalse);
    expect(await readGeneratedMedia(root, {'absent'}), isEmpty);
  });

  test('an absent works index is an empty library', () async {
    final root = await Directory.systemTemp.createTemp('deepoperation-no-library-');
    addTearDown(() => root.delete(recursive: true));
    expect(await readGeneratedMedia(Directory('${root.path}/absent'), {'mine'}), isEmpty);
  });
}

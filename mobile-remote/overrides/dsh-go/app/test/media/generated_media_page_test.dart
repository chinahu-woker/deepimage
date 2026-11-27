import 'dart:io';
import 'dart:typed_data';

import 'package:dsh_app/l10n/l10n.dart';
import 'package:dsh_app/media/video.dart';
import 'package:dsh_app/state/artifact_files.dart';
import 'package:dsh_app/state/artifacts.dart';
import 'package:dsh_app/state/generated_media.dart';
import 'package:dsh_app/state/read_list_identity.dart';
import 'package:dsh_app/ui/chat/media/media_card.dart';
import 'package:dsh_app/ui/chat/media/media_video_viewer.dart';
import 'package:dsh_app/ui/chat/render/markdown_image.dart';
import 'package:dsh_app/ui/media/generated_media_page.dart';
import 'package:dsh_app/ui/media/generated_media_preview.dart';
import 'package:dsh_app/ui/theme/theme.dart' show contrastRatio;
import 'package:dsh_client/dsh_client.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_riverpod/legacy.dart';
import 'package:flutter_test/flutter_test.dart';

import '../chat/support/harness.dart';
import 'support.dart';

final _owner = StateProvider((ref) => const ReadListIdentity('library-owner'));

class _Files extends ArtifactFiles {
  _Files() : super(connection: null, channel: const FilesChannel());
  @override
  bool get isLocal => true;
  @override
  Future<File> materialize(
    String sessionId,
    Artifact artifact, {
    void Function(double?)? onProgress,
    int maxBytes = maxRemoteArtifactBytes,
  }) async => File('/phone/library-video.mp4');
}

class _Video extends MediaVideoChannel {
  _Video(this.bytes, {this.failFirstPoster = false});
  final Uint8List bytes;
  final bool failFirstPoster;
  int posters = 0, closes = 0;
  bool playing = false;
  @override
  Future<Uint8List?> poster(String path) async {
    posters++;
    if (failFirstPoster && posters == 1) return null;
    return bytes;
  }

  @override
  Future<MediaVideoHandle> open(String path) async =>
      const MediaVideoHandle(texture: 7, width: 640, height: 480, durationMs: 5000);
  @override
  Future<void> play(int texture) async {
    playing = true;
  }

  @override
  Future<void> pause(int texture) async {
    playing = false;
  }

  @override
  Future<void> close(int texture) async {
    closes++;
  }

  @override
  Future<MediaVideoState> state(int texture) async =>
      MediaVideoState(positionMs: 0, durationMs: 5000, playing: playing);
}

GeneratedMedia _entry(String id, {bool video = false, String? poster}) => GeneratedMedia(
  id: id,
  sessionId: 'mine',
  createdAt: DateTime.utc(2026, 11, 25, 10),
  index: 0,
  meta: MediaMeta(
    kind: video ? MediaKind.video : MediaKind.image,
    prompt: '完整的生成描述 $id：一束阳光穿过森林，照亮安静的小屋。',
    request: const MediaRequestInfo(model: 'test-model'),
    items: [
      MediaItem(
        path: '/workspace/$id.${video ? 'mp4' : 'png'}',
        mime: video ? 'video/mp4' : 'image/png',
        width: 640,
        height: 480,
        duration: video ? 5 : null,
        poster: poster,
      ),
    ],
  ),
);

Future<_Video> _pump(
  WidgetTester tester,
  List<GeneratedMedia> entries, {
  double scale = 1,
  bool failFirstPoster = false,
}) async {
  tester.view.devicePixelRatio = 1;
  tester.view.physicalSize = const Size(390, 844);
  addTearDown(tester.view.reset);
  final bytes = (await tester.runAsync(() => drawPicture(320, 240, index: 0)))!;
  final video = _Video(bytes, failFirstPoster: failFirstPoster);
  final images = {for (final item in entries.where((e) => !e.item.isVideo)) item.item.name: bytes};
  await tester.pumpWidget(
    testApp(
      MediaQuery.withClampedTextScaling(
        minScaleFactor: scale,
        maxScaleFactor: scale,
        child: const GeneratedMediaPage(owner: 'library-owner'),
      ),
      overrides: [
        readListIdentityProvider.overrideWith((ref) => ref.watch(_owner)),
        generatedMediaProvider.overrideWith((ref) async => entries),
        workspaceImageReaderProvider.overrideWithValue(CachedImageReader(FakeMediaReader(images))),
        artifactFilesProvider.overrideWithValue(_Files()),
        mediaVideoChannelProvider.overrideWithValue(video),
      ],
    ),
  );
  await tester.pump();
  await tester.pump(const Duration(milliseconds: 300));
  await settlePictures(tester, find.byType(GeneratedMediaPage));
  return video;
}

void _expectReadableDescription(WidgetTester tester, String prompt) {
  final finder = find.byWidgetPredicate((widget) => widget is SelectableText && widget.data == prompt);
  final text = tester.widget<SelectableText>(finder);
  final context = tester.element(finder);
  final background = Theme.of(context).colorScheme.surfaceContainerLow;
  expect(contrastRatio(text.style!.color!, background), greaterThanOrEqualTo(4.5));
}

void main() {
  testWidgets('returning from playback recovers a video cover after the first extraction failed', (tester) async {
    final video = await _pump(tester, [_entry('retry-clip', video: true)], failFirstPoster: true);
    expect(video.posters, 1);
    expect(find.byType(Image), findsNothing);
    await tester.tap(find.byType(MediaCell));
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 400));
    expect(video.posters, 2);
    await tester.binding.handlePopRoute();
    await tester.pump(const Duration(milliseconds: 400));
    await settlePictures(tester, find.byType(GeneratedMediaPage));
    expect(find.byType(Image), findsWidgets);
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets('phone library keeps two image-led columns and selection stays in the library', (tester) async {
    await _pump(tester, [_entry('one'), _entry('two'), _entry('three')]);
    final first = tester.getRect(find.byType(MediaCell).at(0));
    final second = tester.getRect(find.byType(MediaCell).at(1));
    final third = tester.getRect(find.byType(MediaCell).at(2));
    expect(first.top, second.top);
    expect(second.left, greaterThan(first.right));
    expect(third.top, greaterThan(first.bottom));
    await tester.tap(find.text(appL10n.mediaLibrarySelect));
    await tester.pump();
    await tester.tapAt(first.center);
    await tester.pump();
    expect(find.byType(GeneratedMediaPreviewPage), findsNothing);
    expect(find.text('${appL10n.mediaLibraryInsert} (1)'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('image preview shows the full prompt and returns to the same library position', (tester) async {
    await _pump(tester, List.generate(12, (i) => _entry('image-$i')), scale: 1.5);
    await tester.drag(find.byType(GridView), const Offset(0, -240));
    await tester.pump();
    final scroll = tester.state<ScrollableState>(
      find.descendant(of: find.byType(GridView), matching: find.byType(Scrollable)),
    );
    final offset = scroll.position.pixels;
    final cell = find.byType(MediaCell).hitTestable().first;
    final entry = tester.widget<MediaCell>(cell).meta;
    await tester.tap(cell);
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 400));
    await settlePictures(tester, find.byType(GeneratedMediaPreviewPage));
    expect(find.byType(GeneratedMediaDescription), findsOneWidget);
    expect(find.byType(BackButton), findsOneWidget);
    expect(find.text(entry.prompt!), findsOneWidget);
    expect(find.textContaining('test-model'), findsOneWidget);
    _expectReadableDescription(tester, entry.prompt!);
    expect(tester.takeException(), isNull);
    await tester.binding.handlePopRoute();
    await tester.pump(const Duration(milliseconds: 400));
    await settlePictures(tester, find.byType(GeneratedMediaPage));
    expect(scroll.position.pixels, offset);
  });

  testWidgets('missing video poster is extracted; preview shows text and releases playback on source change', (
    tester,
  ) async {
    final entry = _entry('clip', video: true, poster: '/missing-poster.png');
    final video = await _pump(tester, [entry]);
    expect(video.posters, 1);
    expect(find.byType(Image), findsWidgets);
    await tester.tap(find.byType(MediaCell));
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 400));
    expect(find.byType(MediaVideoViewerPage), findsOneWidget);
    expect(find.text(entry.meta.prompt!), findsOneWidget);
    _expectReadableDescription(tester, entry.meta.prompt!);
    expect(find.byType(Texture), findsOneWidget);
    final container = ProviderScope.containerOf(tester.element(find.byType(GeneratedMediaPreviewPage)));
    container.read(_owner.notifier).state = const ReadListIdentity('other-owner');
    await tester.pump();
    expect(find.text(appL10n.mediaLibrarySourceChanged), findsOneWidget);
    expect(video.closes, 1);
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });
}

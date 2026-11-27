import 'dart:io';

import 'package:dsh_app/state/artifacts.dart';
import 'package:dsh_app/state/social_publish.dart';
import 'package:dsh_client/dsh_client.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';

const _picture = SocialAsset(id: 'p', path: '/picture.png', name: 'picture.png', mime: 'image/png');
const _movie = SocialAsset(id: 'v', path: '/video.mp4', name: 'video.mp4', mime: 'video/mp4');

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  test('rejects mixed selections without silently dropping media', () {
    expect(socialSelectionProblem([_picture, _movie], 'caption'), 'mixed_media');
    expect(socialSelectionProblem([_movie, _movie], 'caption'), 'mixed_media');
    expect(socialSelectionProblem(List.filled(10, _picture), ''), 'too_many');
    expect(socialSelectionProblem([_picture, _picture], ''), isNull);
    expect(socialSelectionProblem([], 'text only'), isNull);
    expect(socialSelectionProblem([], '  '), 'empty');
  });

  test('chat picker uses finished media results and deduplicates artifacts', () {
    ToolChatItem generated(String id, String path, {String status = 'done'}) => ToolChatItem(
      callId: id,
      name: 'generate',
      arguments: '{}',
      status: ToolStatus.succeeded,
      meta: {
        mediaMetaKey: {
          'kind': 'image',
          'status': status,
          'items': [
            {'path': path, 'mime': 'image/png'},
          ],
        },
      },
    );
    final result = socialChatAssets(
      [
        const AssistantChatItem(id: 'a', text: 'caption', reasoning: 'private reasoning'),
        generated('ready', '/image.png'),
        generated('pending', '/not-ready.png', status: 'running'),
      ],
      [
        const Artifact(path: '/image.png', origin: ArtifactOrigin.delivered, turn: 1),
        const Artifact(path: '/video.mp4', origin: ArtifactOrigin.written, turn: 1),
        const Artifact(path: '/private.txt', origin: ArtifactOrigin.written, turn: 1),
      ],
    );
    expect(result.map((a) => a.path), ['/image.png', '/video.mp4']);
  });

  test('prepares local copies in selected order and only preserves successful handoffs', () async {
    final root = await Directory.systemTemp.createTemp('social-test-');
    addTearDown(() => root.delete(recursive: true));
    final original = File('${root.path}/original.png');
    await original.writeAsBytes([1, 2, 3]);
    const channel = MethodChannel('social-test');
    final messenger = TestDefaultBinaryMessengerBinding.instance.defaultBinaryMessenger;
    final calls = <MethodCall>[];
    var fail = true;
    messenger.setMockMethodCallHandler(channel, (call) async {
      calls.add(call);
      if (fail) throw PlatformException(code: 'not_installed');
      return true;
    });
    addTearDown(() => messenger.setMockMethodCallHandler(channel, null));
    final publisher = SocialPublisher(channel: channel, cacheRoot: () async => root);
    final prepared = await publisher.prepare([_picture], resolve: (_) async => original, isCurrent: () => true);
    expect(await File(prepared.assets.single.path).readAsBytes(), [1, 2, 3]);
    expect(prepared.assets.single.path, contains('/social-publish/draft-'));
    await expectLater(publisher.open(SocialPlatform.douyin, 'my caption', prepared), throwsA(isA<PlatformException>()));
    expect(prepared.handedOff, isFalse);
    expect(await original.exists(), isTrue);
    fail = false;
    await publisher.open(SocialPlatform.douyin, 'my caption', prepared);
    expect(prepared.handedOff, isTrue);
    expect(calls.last.arguments['platform'], 'douyin');
    expect(calls.last.arguments['text'], 'my caption');
    await prepared.dispose();
    expect(await prepared.directory.exists(), isTrue, reason: 'receiver reads after app closes');
    final cancelled = await publisher.prepare([_picture], resolve: (_) async => original, isCurrent: () => true);
    await cancelled.dispose();
    expect(await cancelled.directory.exists(), isFalse);
  });

  test('a retired source cannot finish preparing or leak a partial cache slot', () async {
    final root = await Directory.systemTemp.createTemp('social-retired-');
    addTearDown(() => root.delete(recursive: true));
    final original = await File('${root.path}/original').writeAsBytes([1]);
    var current = true;
    final publisher = SocialPublisher(cacheRoot: () async => root);
    await expectLater(
      publisher.prepare(
        [_picture],
        resolve: (_) async {
          current = false;
          return original;
        },
        isCurrent: () => current,
      ),
      throwsA(isA<SocialPublishError>().having((e) => e.code, 'code', 'source_changed')),
    );
    expect(await Directory('${root.path}/social-publish').list().toList(), isEmpty);
  });
}

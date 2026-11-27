import 'dart:async';
import 'dart:io';

import 'package:dsh_app/l10n/l10n.dart';
import 'package:dsh_app/state/social_publish.dart';
import 'package:dsh_app/ui/social/social_publish_page.dart';
import 'package:dsh_app/ui/theme/theme.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';

class _Prepared extends PreparedSocialShare {
  _Prepared(List<SocialAsset> assets) : super(Directory('/unused'), assets);
  @override
  Future<void> dispose() async {}
}

class _Publisher extends SocialPublisher {
  final picked = <SocialAsset>[
    const SocialAsset(id: 'video', path: '/gallery/movie.mp4', name: 'movie.mp4', mime: 'video/mp4'),
  ];
  int opens = 0;
  String? text;
  bool fail = true;
  Completer<void>? pending;
  @override
  Future<List<SocialAsset>> pickAlbum(int limit) async => picked;
  @override
  Future<PreparedSocialShare> prepare(
    List<SocialAsset> assets, {
    required Future<File> Function(SocialAsset) resolve,
    required bool Function() isCurrent,
  }) async => _Prepared(List.of(assets));
  @override
  Future<void> open(SocialPlatform platform, String text, PreparedSocialShare prepared) async {
    opens++;
    this.text = text;
    await pending?.future;
    if (fail) throw PlatformException(code: 'not_installed');
    prepared.handedOff = true;
  }
}

Widget _app(_Publisher publisher) => ProviderScope(
  overrides: [socialPublisherProvider.overrideWithValue(publisher)],
  child: MaterialApp(
    theme: buildLightTheme(accent: AppAccent.fromThemePack(ThemePack.studio), themePack: ThemePack.studio),
    locale: AppLocale.zhCN,
    supportedLocales: AppLocale.supported,
    localizationsDelegates: const [L10n.delegate, ...GlobalMaterialLocalizations.delegates],
    home: const SocialPublishPage(),
  ),
);

void main() {
  testWidgets('failed target launch retains selected media and edited caption, then retries once', (tester) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(390, 844);
    addTearDown(tester.view.reset);
    tester.binding.defaultBinaryMessenger.setMockMethodCallHandler(SystemChannels.platform, (call) async => null);
    addTearDown(() => tester.binding.defaultBinaryMessenger.setMockMethodCallHandler(SystemChannels.platform, null));
    final publisher = _Publisher();
    await tester.pumpWidget(_app(publisher));
    await tester.pumpAndSettle();
    await tester.tap(find.byKey(const ValueKey('social-album')));
    await tester.pumpAndSettle();
    await tester.enterText(find.byKey(const ValueKey('social-caption')), '为这段视频写的文案');
    final target = find.byKey(const ValueKey('social-target-douyin'));
    await tester.ensureVisible(target);
    await tester.pumpAndSettle();
    await tester.tap(target);
    await tester.pumpAndSettle();
    expect(publisher.opens, 1);
    expect(find.text(appL10n.socialNotInstalled), findsOneWidget);
    expect(tester.widget<TextField>(find.byKey(const ValueKey('social-caption'))).controller!.text, '为这段视频写的文案');
    expect(find.byTooltip(appL10n.commonDelete), findsOneWidget);
    publisher.fail = false;
    publisher.pending = Completer<void>();
    await tester.tap(target);
    await tester.pump();
    await tester.tap(target);
    await tester.pump();
    expect(publisher.opens, 2, reason: 'a busy handoff cannot submit twice');
    publisher.pending!.complete();
    await tester.pumpAndSettle();
    expect(publisher.text, '为这段视频写的文案');
    expect(find.text(appL10n.socialHandedOff), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('mixed media remain editable and never reach target', (tester) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(390, 844);
    addTearDown(tester.view.reset);
    tester.binding.defaultBinaryMessenger.setMockMethodCallHandler(SystemChannels.platform, (call) async => null);
    addTearDown(() => tester.binding.defaultBinaryMessenger.setMockMethodCallHandler(SystemChannels.platform, null));
    final publisher = _Publisher();
    publisher.picked.add(
      const SocialAsset(id: 'image', path: '/gallery/image.png', name: 'image.png', mime: 'image/png'),
    );
    await tester.pumpWidget(_app(publisher));
    await tester.pumpAndSettle();
    await tester.tap(find.byKey(const ValueKey('social-album')));
    await tester.pumpAndSettle();
    final target = find.byKey(const ValueKey('social-target-xiaohongshu'));
    await tester.ensureVisible(target);
    await tester.pumpAndSettle();
    await tester.tap(target);
    await tester.pumpAndSettle();
    expect(find.text(appL10n.socialMixed), findsOneWidget);
    expect(publisher.opens, 0);
    expect(find.byTooltip(appL10n.commonDelete), findsNWidgets(2));
    expect(tester.takeException(), isNull);
  });
}

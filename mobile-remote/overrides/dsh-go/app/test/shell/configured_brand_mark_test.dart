import 'package:dsh_app/state/app_icon_state.dart';
import 'package:dsh_app/ui/shell/brand_mark.dart';
import 'package:dsh_app/ui/shell/studio_drawer_mark.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';

class _Icons extends LauncherIconChannel {
  AppIcon current = AppIcon.night;
  @override
  Future<AppIconState?> state() async => AppIconState(current: current);
  @override
  Future<AppIcon?> set(AppIcon icon) async => current = icon;
}

void main() {
  testWidgets('all brand surfaces follow the selected launcher artwork', (tester) async {
    final icons = _Icons();
    late BuildContext anchor;
    await tester.pumpWidget(
      ProviderScope(
        overrides: [launcherIconChannelProvider.overrideWithValue(icons)],
        child: MaterialApp(
          home: Builder(
            builder: (context) {
              anchor = context;
              return const Scaffold(
                body: Column(children: [BrandMark(size: 28), StudioDrawerMark(), BrandMark(size: 64, tile: true)]),
              );
            },
          ),
        ),
      ),
    );
    await tester.pumpAndSettle();
    List<String> assets() =>
        tester.widgetList<Image>(find.byType(Image)).map((i) => (i.image as AssetImage).assetName).toList();
    expect(assets(), everyElement('assets/do/launcher-night.jpg'));
    final container = ProviderScope.containerOf(anchor);
    await container.read(appIconProvider.notifier).select(AppIcon.frost);
    await tester.pumpAndSettle();
    expect(assets(), hasLength(3));
    expect(assets(), everyElement('assets/do/launcher-frost.jpg'));
  });
}

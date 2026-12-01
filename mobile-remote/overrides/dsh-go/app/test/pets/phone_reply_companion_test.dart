import 'dart:convert';
import 'dart:io';

import 'package:dsh_app/l10n/l10n.dart';
import 'package:dsh_app/pets/pet_overlay_bridge.dart';
import 'package:dsh_app/pets/pet_pack.dart';
import 'package:dsh_app/pets/pet_prefs.dart';
import 'package:dsh_app/pets/pet_sheets.dart';
import 'package:dsh_app/pets/pet_signals.dart';
import 'package:dsh_app/pets/pet_state.dart';
import 'package:dsh_app/state/chat_state.dart';
import 'package:dsh_app/ui/chat/activity_copy.dart';
import 'package:dsh_app/ui/chat/run_info.dart';
import 'package:dsh_app/ui/chat/widgets/activity_strip.dart';
import 'package:dsh_app/ui/chat/widgets/live_clock.dart';
import 'package:dsh_app/ui/pets/pet_perch.dart';
import 'package:dsh_app/ui/pets/pet_sprite.dart';
import 'package:dsh_app/ui/pets/pet_stage.dart';
import 'package:dsh_client/dsh_client.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../chat/support/harness.dart' show ChatHarness, pumpFrames;
import 'support.dart';

void main() {
  for (final selected in [true, false]) {
    testWidgets('phone reply keeps existing copy and uses one pet (selected: $selected)', (tester) async {
      SharedPreferences.setMockInitialValues({});
      usePhoneView(tester);
      final clock = TestClock(DateTime(2026, 11, 25, 15));
      final previousRunClock = runClock;
      runClock = clock.call;
      addTearDown(() => runClock = previousRunClock);
      addTearDown(PetSheets.instance.clear);
      final defaultPack = diskPack(defaultPetId);
      final folder = Directory(PetPack.folder(defaultPetId)).absolute.path;
      final pack = selected
          ? PetPack.parse({
              ...jsonDecode(File('$folder/pack.json').readAsStringSync()) as Map<String, Object?>,
              'id': 'test-selected-pet',
            }, dir: folder)
          : defaultPack;
      final preference = selected ? pack.id : noPetId;
      await warmSheets(tester, pack, [
        for (final phase in [PetStateName.idle, PetStateName.thinking, PetStateName.working]) pack.animFor(phase),
        ?pack.reaction('drag'),
      ]);
      final chat = ChatHarness(session: 's1');
      var tapped = false;
      await tester.pumpWidget(
        testApp(
          Scaffold(
            body: PetStage(
              sessionId: 's1',
              replyCompanion: true,
              child: Column(
                mainAxisAlignment: MainAxisAlignment.end,
                children: [
                  ActivityStripSlot(sessionId: 's1', replyCompanion: true, onTap: () => tapped = true),
                  const PetPerch(
                    kind: PerchKind.composer,
                    child: SizedBox(width: double.infinity, height: 50),
                  ),
                ],
              ),
            ),
          ),
          overrides: [
            ...chat.overrides,
            petPrefsProvider.overrideWith(() => FixedPetPrefs(PetPrefs(packId: preference, loaded: true))),
            petPackProvider.overrideWith((ref, id) async => id == defaultPetId ? defaultPack : pack),
            petClockProvider.overrideWithValue(clock.call),
            petOverlayBridgeProvider.overrideWith((ref) {}),
          ],
        ),
      );
      final ref = ProviderScope.containerOf(tester.element(find.byType(PetStage)));
      await pumpFrames(tester);
      expect(ref.read(petLayerShownProvider), selected);
      expect(find.byType(ActivityStrip), findsNothing);

      final chatState = chat.controllers['s1']!;
      chatState.emit(const ChatState(loading: false, running: true));
      await pumpFrames(tester);
      final activity = ref.read(runActivityProvider('s1'))!;
      final thinking = find.textContaining(appL10n.activityThinkingNow, findRichText: true);
      expect(thinking, findsOneWidget);
      expect(find.textContaining(activityFlavor(activity, clock.now)!.text, findRichText: true), findsOneWidget);
      expect(ref.read(petLayerShownProvider), isTrue);
      expect(petLayer(tester).perch, PerchKind.reply);
      expect(find.byType(PetSprite), findsOneWidget);
      expect(tester.widget<PetSprite>(find.byType(PetSprite)).pack.id, pack.id);
      expect(petLayer(tester).playing?.name, pack.animFor(PetStateName.thinking).name);
      expect(petLayer(tester).foot!.dx, lessThan(tester.getTopLeft(find.byType(ActivityStrip)).dx));
      await tester.tap(thinking);
      expect(tapped, isTrue);

      final sprite = find.byKey(const ValueKey('pet-body'));
      final caption = find.byType(ActivityStrip);
      final startPet = tester.getCenter(sprite);
      final startCaption = tester.getRect(caption);
      final drag = await tester.startGesture(startPet);
      await drag.moveBy(const Offset(15, -4));
      await tester.pump();
      await drag.moveBy(const Offset(235, -28));
      await tester.pump();
      final movedPet = tester.getCenter(sprite);
      final movedCaption = tester.getRect(caption);
      expect(movedPet.dx, greaterThan(310));
      expect(movedCaption.right, lessThan(movedPet.dx));
      expect(movedCaption.center.dy - startCaption.center.dy, closeTo(movedPet.dy - startPet.dy, 1));
      await drag.up();
      await pumpFrames(tester);
      expect(ref.read(petPrefsProvider).position, greaterThan(.8));
      expect(tester.getRect(caption).right, lessThan(tester.getCenter(sprite).dx));

      chatState.emit(
        const ChatState(
          loading: false,
          running: true,
          items: [AssistantChatItem(id: 'reply', text: '你好', reasoning: '', streaming: true)],
        ),
      );
      clock.advance(const Duration(seconds: 2));
      await pumpFrames(tester);
      expect(find.textContaining(appL10n.activityWriting, findRichText: true), findsOneWidget);
      expect(petLayer(tester).playing?.name, pack.animFor(PetStateName.working).name);

      final dragBack = await tester.startGesture(tester.getCenter(sprite));
      await dragBack.moveBy(const Offset(-15, 0));
      await tester.pump();
      await dragBack.moveBy(const Offset(-300, 0));
      await tester.pump();
      expect(tester.getCenter(sprite).dx, lessThan(70));
      expect(tester.getRect(caption).left, greaterThan(tester.getCenter(sprite).dx));
      await dragBack.up();
      await pumpFrames(tester);
      expect(ref.read(petPrefsProvider).position, lessThan(.2));

      chatState.emit(const ChatState(loading: false));
      await pumpFrames(tester);
      expect(find.byType(ActivityStrip), findsNothing);
      expect(petLayer(tester).perch, PerchKind.composer);
      expect(ref.read(petLayerShownProvider), selected);
      expect(ref.read(petPrefsProvider).packId, preference);
    });
  }
}

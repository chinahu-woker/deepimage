import 'dart:convert';

import 'package:dsh_app/pets/pet_pack.dart';
import 'package:dsh_app/pets/pet_pack_validator.dart';
import 'package:dsh_app/pets/pet_prefs.dart';
import 'package:dsh_app/pets/pet_sheets.dart';
import 'package:dsh_app/pets/pet_state.dart';
import 'package:dsh_app/ui/pets/pet_settings_page.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../chat/support/harness.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  test('every Paper Pip state and gesture resolves to a decodable bundled sheet', () async {
    final pack = await PetPack.load(paperPipId);
    final raw = await rootBundle.loadString('${PetPack.folder(pack.id)}/pack.json');
    expect(overlayPackProblem(jsonDecode(raw) as Map<String, Object?>), isNull);
    expect(builtInPets, [pack.id]);
    for (final state in PetStateName.values) {
      expect(pack.states[state.name], isNotEmpty, reason: state.name);
    }
    final cache = PetSheets.instance;
    final wasEnabled = PetSheets.enabled;
    PetSheets.enabled = true;
    addTearDown(() {
      cache.forget(pack.id);
      PetSheets.enabled = wasEnabled;
    });
    for (final anim in pack.animations.values) {
      final sheet = await cache.load(pack, anim, rootBundle);
      for (final frame in anim.frames) {
        expect((frame.i % anim.cols + 1) * anim.frameWidth, lessThanOrEqualTo(sheet.width));
        expect((frame.i ~/ anim.cols + 1) * anim.frameHeight, lessThanOrEqualTo(sheet.height));
      }
      sheet.dispose();
    }
  });

  testWidgets('an explicit off preference survives and the bundled pet can be selected locally', (tester) async {
    SharedPreferences.setMockInitialValues({PetPrefsController.keys.pack: noPetId});
    usePhoneView(tester);
    await tester.pumpWidget(testApp(const PetSettingsPage()));
    for (var i = 0; i < 8; i++) {
      await tester.pump(const Duration(milliseconds: 60));
    }
    final ref = ProviderScope.containerOf(tester.element(find.byType(PetSettingsPage)));
    expect(ref.read(petPrefsProvider).packId, noPetId);
    expect(find.byKey(const ValueKey('pet-option-paper-pip')), findsOneWidget);
    await tester.tap(find.byKey(const ValueKey('pet-option-paper-pip')));
    await tester.pump();
    expect(ref.read(petPrefsProvider).packId, paperPipId);
    expect((await SharedPreferences.getInstance()).getString(PetPrefsController.keys.pack), paperPipId);
    await tester.tap(find.byKey(const ValueKey('pet-option-none')));
    await tester.pump();
    expect(ref.read(petPrefsProvider).packId, noPetId);
  });
}

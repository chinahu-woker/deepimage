import 'package:flutter/material.dart';

import '../../theme/theme.dart';

/// Use the app's dark palette, including readable text and controls, while
/// retaining the user's typography and navigation animation settings.
ThemeData mediaPreviewTheme(BuildContext context) {
  final current = Theme.of(context);
  final surfaces = current.extension<DshSurfaces>();
  final dark = buildDarkTheme(
    accent: surfaces?.accent ?? AppAccent.mist,
    glassBlur: surfaces?.blurEnabled ?? true,
    glyphLocale: Localizations.localeOf(context),
    themePack: current.extension<DshThemeStyle>()?.pack,
  );
  return dark.copyWith(
    textTheme: current.textTheme.apply(bodyColor: dark.colorScheme.onSurface, displayColor: dark.colorScheme.onSurface),
    pageTransitionsTheme: current.pageTransitionsTheme,
  );
}

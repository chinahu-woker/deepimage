import 'package:flutter/widgets.dart';

/// Switches the active workspace from an action anchored in the chat surface.
class StudioDeviceAction extends InheritedWidget {
  const StudioDeviceAction({super.key, required this.onSwitch, required super.child});
  final ValueChanged<BuildContext> onSwitch;
  static StudioDeviceAction? of(BuildContext context) =>
      context.dependOnInheritedWidgetOfExactType<StudioDeviceAction>();
  @override
  bool updateShouldNotify(StudioDeviceAction oldWidget) => oldWidget.onSwitch != onSwitch;
}

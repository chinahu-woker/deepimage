import 'package:flutter/material.dart';

import '../common/do_page_loading.dart';
import '../../launch/launch_state.dart';
import '../../launch/studio_first_open.dart';
import '../../l10n/l10n.dart';
import '../common/do_handwriting.dart';
import '../theme/motion.dart';
import '../shell/brand_glyph.g.dart';

/// The same clock writes the startup mark and carries it into the signed-out page.
class StudioStartup extends StatefulWidget {
  const StudioStartup({super.key, required this.page, required this.revealLogin});

  // null while the real account provider is restoring its session.
  final Widget? page;
  final bool revealLogin;

  static Animation<double> loginClockOf(BuildContext context) =>
      context.dependOnInheritedWidgetOfExactType<_LoginClock>()?.clock ?? kAlwaysCompleteAnimation;

  @override
  State<StudioStartup> createState() => _StudioStartupState();
}

class _LoginClock extends InheritedWidget {
  const _LoginClock(this.clock, {required super.child});
  final Animation<double> clock;

  @override
  bool updateShouldNotify(_LoginClock oldWidget) => clock != oldWidget.clock;
}

class _StudioStartupState extends State<StudioStartup> with TickerProviderStateMixin {
  // Hold the fully written mark before the paper cards gather and move to the form.
  static const _hold = 550 / 1530;
  late final _clock = AnimationController(vsync: this, duration: const Duration(milliseconds: 2100));
  static const _handoff = _hold + .08;
  late final _coverOpacity = _clock
      .drive(CurveTween(curve: const Interval(_hold, _handoff)))
      .drive(Tween(begin: 1.0, end: 0.0));
  late final _strokeClock = _clock
      .drive(CurveTween(curve: const Interval(0, _hold)))
      .drive(Tween(begin: 0.0, end: _hold));
  late final _breath = AnimationController(vsync: this, duration: AppMotion.breath);
  late final _inkOpacity = _breath.drive(Tween(begin: 1.0, end: .76).chain(CurveTween(curve: Curves.easeInOut)));
  bool _warmed = false;
  late bool _entrance;
  double? _target;

  @override
  void initState() {
    super.initState();
    _entrance = StudioFirstOpen.take() && LaunchController.active.value?.showsCustom != true;
    LaunchController.active.addListener(_drive);
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_entrance && !_warmed) {
      _warmed = true;
      precacheImage(const AssetImage('assets/do/mark.png'), context);
    }
    _drive();
  }

  @override
  void didUpdateWidget(StudioStartup oldWidget) {
    super.didUpdateWidget(oldWidget);
    _drive();
  }

  void _drive() {
    if (!_entrance) return;
    if (AppMotion.reduced(context) || (_target == 1 && !widget.revealLogin)) {
      _entrance = false;
      _breath.stop();
      _clock.value = 1;
      return;
    }
    if (LaunchController.active.value != null) return;
    final target = widget.page == null
        ? _hold
        : widget.revealLogin
        ? 1.0
        : _handoff;
    if (_target == target) return;
    _target = target;
    if (widget.page == null) {
      _clock.animateTo(target).then((_) {
        if (mounted && _entrance && widget.page == null) _breath.repeat(reverse: true);
      });
    } else {
      _breath.animateBack(0, duration: AppMotion.quick);
      _clock.animateTo(target).then((_) {
        if (mounted && _target == _handoff) setState(() => _entrance = false);
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final page = widget.page;
    final covered = _entrance && !widget.revealLogin;
    return Stack(
      fit: StackFit.expand,
      children: [
        if (page != null)
          Offstage(
            offstage: covered,
            child: TickerMode(
              enabled: !covered,
              child: ExcludeSemantics(
                excluding: covered,
                child: IgnorePointer(
                  ignoring: covered,
                  child: _LoginClock(
                    _entrance && widget.revealLogin ? _clock : kAlwaysCompleteAnimation,
                    child: FadeTransition(opacity: _entrance ? _inkOpacity : kAlwaysCompleteAnimation, child: page),
                  ),
                ),
              ),
            ),
          ),
        if (covered)
          FadeTransition(
            opacity: _coverOpacity,
            child: Scaffold(
              body: FrostedLoadingSurface(
                blurBackdrop: false,
                child: Center(
                  child: Semantics(
                    label: context.l10n.stateLoading,
                    child: FadeTransition(
                      opacity: _inkOpacity,
                      child: LoginMarkEntrance(page == null ? _clock : _strokeClock),
                    ),
                  ),
                ),
              ),
            ),
          )
        else if (page == null)
          const DoFullScreenLoading(),
      ],
    );
  }

  @override
  void dispose() {
    LaunchController.active.removeListener(_drive);
    _breath.dispose();
    _clock.dispose();
    super.dispose();
  }
}

class LoginReveal extends StatelessWidget {
  const LoginReveal(this.clock, {super.key, required this.child, this.background = false});
  final Animation<double> clock;
  final Widget child;
  final bool background;

  @override
  Widget build(BuildContext context) => AnimatedBuilder(
    animation: clock,
    child: child,
    builder: (_, child) {
      final t = Interval(background ? .59 : .72, 1, curve: Curves.easeOutCubic).transform(clock.value);
      return IgnorePointer(
        ignoring: t == 0,
        child: ExcludeFocus(
          excluding: t == 0,
          child: Opacity(
            opacity: t,
            child: Transform.translate(offset: Offset(0, background ? 0 : 8 * (1 - t)), child: child),
          ),
        ),
      );
    },
  );
}

class LoginMarkEntrance extends StatelessWidget {
  const LoginMarkEntrance(this.clock, {super.key});
  final Animation<double> clock;

  @override
  Widget build(BuildContext context) => SizedBox(
    height: 116,
    child: Flow(
      clipBehavior: Clip.none,
      delegate: _MarkFlight(clock, context, MediaQuery.sizeOf(context).height / 2),
      children: [
        Center(
          child: CustomPaint(size: const Size(96, 96), painter: _GatherPaper(clock)),
        ),
        Image.asset('assets/do/mark.png', height: 116, fit: BoxFit.contain, excludeFromSemantics: true),
        Center(
          child: CustomPaint(
            size: const Size(106, 56),
            painter: DoHandwritingPainter(
              clock.drive(CurveTween(curve: const Interval(0, 550 / 1530))),
              Theme.of(context).colorScheme.onSurface,
            ),
          ),
        ),
      ],
    ),
  );
}

double _segment(double time, int from, int to) => ((time * 1530 - from) / (to - from)).clamp(0, 1).toDouble();

class _MarkFlight extends FlowDelegate {
  _MarkFlight(this.clock, this.anchor, this.screenMiddle) : super(repaint: clock);
  final Animation<double> clock;
  final BuildContext anchor;
  final double screenMiddle;

  @override
  void paintChildren(FlowPaintingContext context) {
    final t = clock.value;
    if (t >= .90) {
      context.paintChild(1);
      return;
    }
    final box = anchor.findRenderObject()! as RenderBox;
    final y = box.localToGlobal(box.size.center(Offset.zero)).dy;
    final travel = Curves.easeOutCubic.transform(_segment(t, 908, 1370));
    final move = Matrix4.translationValues(0, (screenMiddle - y) * (1 - travel), 0);
    final finalCard = Curves.easeInOut.transform(_segment(t, 775, 915));
    if (t * 1530 >= 550 && finalCard < 1) context.paintChild(0, transform: move, opacity: 1 - finalCard);
    if (finalCard > 0) context.paintChild(1, transform: move, opacity: finalCard);
    final ink = 1 - Curves.easeOutCubic.transform(_segment(t, 560, 845));
    if (ink > 0) context.paintChild(2, transform: move, opacity: ink);
  }

  @override
  bool shouldRepaint(_MarkFlight old) => clock != old.clock || screenMiddle != old.screenMiddle;
}

class _GatherPaper extends CustomPainter {
  _GatherPaper(this.clock) : super(repaint: clock);
  final Animation<double> clock;
  @override
  void paint(Canvas canvas, Size size) {
    const colors = [Color(0xffcbbad0), Color(0xffead89c), Color(0xfffffaef)];
    for (var i = 0; i < 3; i++) {
      final f = Curves.easeOutCubic.transform(_segment(clock.value, 550 + i * 45, 885 + i * 30));
      if (f == 0) continue;
      canvas.save();
      canvas.translate(size.width / 2 + (2 - i) * 3 * f, size.height / 2 + 8 * (1 - f));
      canvas.rotate(const [.21, .05, -.14][i] * f);
      canvas.scale(.82 + .18 * f);
      canvas.drawRRect(
        RRect.fromRectAndRadius(const Rect.fromLTWH(-37, -35, 74, 70), const Radius.circular(12)),
        Paint()..color = colors[i].withValues(alpha: f),
      );
      if (i == 2) {
        final ink = Curves.easeOutCubic.transform(_segment(clock.value, 560, 845));
        canvas.scale(1.02);
        canvas.translate(-BrandGlyph.box.center.dx, -BrandGlyph.box.center.dy);
        canvas.drawPath(BrandGlyph.mark, Paint()..color = const Color(0xff232420).withValues(alpha: ink));
      }
      canvas.restore();
    }
  }

  @override
  bool shouldRepaint(_GatherPaper old) => old.clock != clock;
}

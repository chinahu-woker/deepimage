import 'package:flutter/material.dart';

import '../../l10n/l10n.dart';
import 'do_handwriting.dart';
import '../theme/motion.dart';

/// One solid brand period, followed by three hollow periods on the same baseline.
class DoLoadingMark extends StatefulWidget {
  const DoLoadingMark({super.key, this.large = false});

  final bool large;

  @override
  State<DoLoadingMark> createState() => _DoLoadingMarkState();
}

class _DoLoadingMarkState extends State<DoLoadingMark> with SingleTickerProviderStateMixin {
  late final _phase = AnimationController(vsync: this, duration: const Duration(milliseconds: 1150));

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (AppMotion.reduced(context)) {
      _phase.stop();
      _phase.value = .75;
    } else if (!_phase.isAnimating) {
      _phase.repeat();
    }
  }

  @override
  Widget build(BuildContext context) {
    final size = widget.large ? 36.0 : 17.0;
    final color = Theme.of(context).colorScheme.onSurface;
    return Semantics(
      label: widget.large ? context.l10n.stateLoading : context.l10n.chatReplying,
      child: ExcludeSemantics(
        child: Row(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.end,
          children: [
            CustomPaint(
              size: Size(size * 144 / 76, size),
              painter: DoHandwritingPainter(kAlwaysCompleteAnimation, color),
            ),
            for (var i = 0; i < 3; i++)
              Padding(
                padding: EdgeInsetsDirectional.only(start: size * .12),
                child: AnimatedBuilder(
                  animation: _phase,
                  child: Container(
                    width: size * .22,
                    height: size * .22,
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      border: Border.all(color: color, width: size * .055),
                    ),
                  ),
                  builder: (_, child) {
                    final appear = Interval(
                      .08 + i * .16,
                      .25 + i * .16,
                      curve: Curves.easeOut,
                    ).transform(_phase.value);
                    final reset = const Interval(.78, 1).transform(_phase.value);
                    return Opacity(opacity: appear * (1 - reset), child: child);
                  },
                ),
              ),
          ],
        ),
      ),
    );
  }

  @override
  void dispose() {
    _phase.dispose();
    super.dispose();
  }
}

/// A send acknowledgement. Its layout takes its final height on the first frame.
class DoSentEntrance extends StatelessWidget {
  const DoSentEntrance({super.key, required this.child, required this.animate});

  final Widget child;
  final bool animate;

  @override
  Widget build(BuildContext context) => TweenAnimationBuilder<double>(
    tween: Tween(begin: animate && !AppMotion.reduced(context) ? 0 : 1, end: 1),
    duration: AppMotion.of(context, const Duration(milliseconds: 200)),
    curve: Curves.easeOutCubic,
    child: child,
    builder: (_, t, child) => Opacity(
      opacity: .55 + .45 * t,
      child: Transform.translate(offset: Offset(0, 6 * (1 - t)), child: child),
    ),
  );
}

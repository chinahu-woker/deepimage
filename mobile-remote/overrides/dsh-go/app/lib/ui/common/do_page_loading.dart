import 'dart:ui' show ImageFilter;

import 'package:flutter/material.dart';

import '../../l10n/l10n.dart';
import '../theme/motion.dart';
import '../theme/surfaces.dart';
import 'do_handwriting.dart';

/// A stationary veil. Only the ink repaints while a page is waiting.
class FrostedLoadingSurface extends StatelessWidget {
  const FrostedLoadingSurface({super.key, required this.child, this.blurBackdrop = true});
  final Widget child;
  final bool blurBackdrop;
  static final _frost = ImageFilter.blur(sigmaX: 10, sigmaY: 10);

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final surface = theme.colorScheme.surface;
    final blur =
        blurBackdrop && (theme.extension<DshSurfaces>()?.blurEnabled ?? true) && !MediaQuery.highContrastOf(context);
    final plane = DecoratedBox(
      decoration: BoxDecoration(
        gradient: LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [
            Color.alphaBlend(
              theme.colorScheme.onSurface.withValues(alpha: .025),
              surface,
            ).withValues(alpha: blur ? .78 : 1),
            surface.withValues(alpha: blur ? .56 : 1),
          ],
        ),
      ),
      child: child,
    );
    return blur
        ? ClipRect(
            child: BackdropFilter(filter: _frost, child: plane),
          )
        : plane;
  }
}

class DoPageLoading extends StatefulWidget {
  const DoPageLoading({
    super.key,
    this.label,
    this.progress,
    this.padding = const EdgeInsets.symmetric(vertical: 24),
    this.blurBackdrop = true,
  });
  final String? label;
  final double? progress;
  final EdgeInsetsGeometry padding;
  final bool blurBackdrop;

  @override
  State<DoPageLoading> createState() => _DoPageLoadingState();
}

class _DoPageLoadingState extends State<DoPageLoading> with SingleTickerProviderStateMixin {
  late final _cycle = AnimationController(vsync: this, duration: const Duration(milliseconds: 2600));
  late final _stroke = _cycle.drive(CurveTween(curve: const Interval(0, .46)));
  late final _opacity = _cycle.drive(
    Tween(begin: 1.0, end: 0.0).chain(CurveTween(curve: const Interval(.82, 1, curve: Curves.easeIn))),
  );

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (AppMotion.reduced(context)) {
      _cycle.stop();
      _cycle.value = .6;
    } else if (!_cycle.isAnimating) {
      _cycle.repeat();
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final label = widget.label;
    final progress = widget.progress;
    final percentage = progress == null ? null : '${(progress.clamp(0, 1) * 100).round()}%';
    return Semantics(
      label: label ?? context.l10n.stateLoading,
      value: percentage,
      child: ExcludeSemantics(
        child: FrostedLoadingSurface(
          blurBackdrop: widget.blurBackdrop,
          child: Center(
            child: Padding(
              padding: widget.padding,
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Flexible(
                    child: FittedBox(
                      fit: BoxFit.scaleDown,
                      child: RepaintBoundary(
                        child: FadeTransition(
                          opacity: _opacity,
                          child: CustomPaint(
                            size: const Size(88, 46),
                            painter: DoHandwritingPainter(_stroke, theme.colorScheme.onSurface),
                          ),
                        ),
                      ),
                    ),
                  ),
                  if (label != null) ...[
                    const SizedBox(height: 8),
                    Text(
                      percentage == null ? label : '$label · $percentage',
                      textAlign: TextAlign.center,
                      style: theme.textTheme.bodySmall,
                    ),
                  ],
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  @override
  void dispose() {
    _cycle.dispose();
    super.dispose();
  }
}

/// The full-screen brand stage for first entry; resource loaders remain local.
class DoFullScreenLoading extends StatelessWidget {
  const DoFullScreenLoading({super.key, this.label});
  final String? label;
  @override
  Widget build(BuildContext context) => Scaffold(
    body: SizedBox.expand(child: DoPageLoading(label: label, blurBackdrop: false)),
  );
}

/// Keep the destination mounted while one opaque loading stage owns the screen.
class DoLoadingGate extends StatefulWidget {
  const DoLoadingGate({super.key, required this.loading, required this.child, this.label});
  final bool loading;
  final Widget child;
  final String? label;
  @override
  State<DoLoadingGate> createState() => _DoLoadingGateState();
}

class _DoLoadingGateState extends State<DoLoadingGate> {
  // Attach once. The overlay content follows loading declaratively, so no
  // show/hide mutation is needed during a destination's build or refresh.
  final _overlay = OverlayPortalController()..show();
  @override
  Widget build(BuildContext context) {
    final visible = widget.loading && TickerMode.valuesOf(context).enabled;
    return OverlayPortal(
      overlayLocation: OverlayChildLocation.rootOverlay,
      controller: _overlay,
      overlayChildBuilder: (_) => visible
          ? Positioned.fill(
              child: BlockSemantics(child: DoFullScreenLoading(label: widget.label)),
            )
          : const SizedBox.shrink(),
      child: TickerMode(
        enabled: !widget.loading,
        child: ExcludeFocus(
          excluding: widget.loading,
          child: ExcludeSemantics(
            excluding: widget.loading,
            child: IgnorePointer(
              ignoring: widget.loading,
              child: Opacity(opacity: widget.loading ? 0 : 1, child: widget.child),
            ),
          ),
        ),
      ),
    );
  }
}

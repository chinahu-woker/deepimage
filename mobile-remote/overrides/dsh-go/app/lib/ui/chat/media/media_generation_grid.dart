import 'dart:ui' show lerpDouble;

import 'package:flutter/material.dart';

import '../../theme/theme.dart';

/// The generation placeholder stays at the requested media size. Its tiles
/// subdivide over a short interval, then hold while the provider is still busy.
class MediaGenerationGrid extends StatefulWidget {
  const MediaGenerationGrid({super.key, this.caption});

  final String? caption;

  @override
  State<MediaGenerationGrid> createState() => _MediaGenerationGridState();
}

class _MediaGenerationGridState extends State<MediaGenerationGrid> with SingleTickerProviderStateMixin {
  late final _split = AnimationController(vsync: this, duration: AppMotion.breath * 3, upperBound: 2);

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (AppMotion.reduced(context)) {
      _split.stop();
      _split.value = 1;
    } else if (!_split.isAnimating && !_split.isCompleted) {
      _split.forward();
    }
  }

  @override
  void dispose() {
    _split.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final colors = theme.colorScheme;
    return RepaintBoundary(
      child: ClipRSuperellipse(
        borderRadius: BorderRadius.circular(18),
        child: Stack(
          fit: StackFit.expand,
          children: [
            CustomPaint(
              painter: _GenerationTiles(_split, colors.surfaceContainerHigh, colors.primary, colors.tertiary),
            ),
            if (widget.caption case final caption?)
              PositionedDirectional(
                start: 10,
                bottom: 10,
                end: 10,
                child: Align(
                  alignment: AlignmentDirectional.bottomStart,
                  child: DecoratedBox(
                    decoration: ShapeDecoration(
                      color: colors.surface.withValues(alpha: .91),
                      shape: const StadiumBorder(),
                    ),
                    child: Padding(
                      padding: const EdgeInsets.symmetric(horizontal: 11, vertical: 5),
                      child: Text(
                        caption,
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                        style: theme.textTheme.labelSmall,
                      ),
                    ),
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }
}

/// Only used for a generation observed in progress, after a real frame has
/// decoded. Historical media and reduced-motion users get the frame directly.
class MediaGenerationReveal extends StatelessWidget {
  const MediaGenerationReveal({super.key, required this.child});

  final Widget child;

  @override
  Widget build(BuildContext context) {
    if (AppMotion.reduced(context)) return child;
    return TweenAnimationBuilder<double>(
      tween: Tween(begin: 0, end: 1),
      duration: AppMotion.slow + AppMotion.quick,
      child: child,
      builder: (context, value, image) => value >= 1
          ? image!
          : Stack(
              fit: StackFit.passthrough,
              children: [
                const Positioned.fill(child: MediaGenerationGrid()),
                ClipPath(clipper: _RevealTiles(value), child: image),
              ],
            ),
    );
  }
}

class _GenerationTiles extends CustomPainter {
  _GenerationTiles(this.split, this.base, this.primary, this.tertiary) : super(repaint: split);

  final Animation<double> split;
  final Color base;
  final Color primary;
  final Color tertiary;

  @override
  void paint(Canvas canvas, Size size) {
    if (size.isEmpty) return;
    final brush = Paint()..color = base;
    canvas.drawRect(Offset.zero & size, brush);
    Color tint(int index) => Color.lerp(base, index.isEven ? primary : tertiary, .09 + (index % 5) * .045)!;
    void draw(Rect tile, int depth, int index, Color color) {
      final progress = (split.value - depth - (index % 3) * .13).clamp(0.0, 1.0);
      if (depth >= 2 || progress == 0) {
        canvas.drawRect(tile, brush..color = color);
        return;
      }
      final gap = lerpDouble(0, 1.8, Curves.easeOut.transform(progress))!;
      final (first, second) = _bisect(tile, horizontal: depth.isOdd, gap: gap);
      draw(first, depth + 1, index * 2, Color.lerp(color, tint(index * 2), progress)!);
      draw(second, depth + 1, index * 2 + 1, Color.lerp(color, tint(index * 2 + 1), progress)!);
    }

    for (final (index, tile) in _initialTiles(size, gap: 2).indexed) {
      draw(tile, 0, index, tint(index));
    }
  }

  @override
  bool shouldRepaint(_GenerationTiles oldDelegate) =>
      oldDelegate.split != split ||
      oldDelegate.base != base ||
      oldDelegate.primary != primary ||
      oldDelegate.tertiary != tertiary;
}

class _RevealTiles extends CustomClipper<Path> {
  const _RevealTiles(this.progress);

  final double progress;

  @override
  Path getClip(Size size) {
    final path = Path();
    if (size.isEmpty) return path;
    for (final outer in _initialTiles(size)) {
      final (left, right) = _bisect(outer, horizontal: false);
      for (final column in [left, right]) {
        final (first, second) = _bisect(column, horizontal: true);
        for (final tile in [first, second]) {
          final delay = (tile.center.dx / size.width + tile.center.dy / size.height) * .23;
          final open = AppMotion.enter.transform(((progress - delay) / .54).clamp(0.0, 1.0));
          path.addRect(Rect.fromCenter(center: tile.center, width: tile.width * open, height: tile.height * open));
        }
      }
    }
    return path;
  }

  @override
  bool shouldReclip(_RevealTiles oldClipper) => oldClipper.progress != progress;
}

List<Rect> _initialTiles(Size size, {double gap = 0}) {
  final (left, right) = _bisect(Offset.zero & size, horizontal: false, ratio: .46, gap: gap);
  final (topLeft, bottomLeft) = _bisect(left, horizontal: true, ratio: .57, gap: gap);
  final (topRight, bottomRight) = _bisect(right, horizontal: true, ratio: .39, gap: gap);
  return [topLeft, topRight, bottomLeft, bottomRight];
}

(Rect, Rect) _bisect(Rect tile, {required bool horizontal, double ratio = .5, double gap = 0}) {
  final halfGap = gap / 2;
  if (horizontal) {
    final y = tile.top + tile.height * ratio;
    return (
      Rect.fromLTRB(tile.left, tile.top, tile.right, y - halfGap),
      Rect.fromLTRB(tile.left, y + halfGap, tile.right, tile.bottom),
    );
  }
  final x = tile.left + tile.width * ratio;
  return (
    Rect.fromLTRB(tile.left, tile.top, x - halfGap, tile.bottom),
    Rect.fromLTRB(x + halfGap, tile.top, tile.right, tile.bottom),
  );
}

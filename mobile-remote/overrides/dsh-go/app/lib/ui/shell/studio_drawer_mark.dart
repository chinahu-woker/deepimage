import 'package:flutter/material.dart';

import 'brand_glyph.g.dart';

/// Both approved outlines occupy the same 134 × 63 ink box. Paint the ink
/// they share once so the D and the period stay solid throughout the blend.
class StudioDrawerMark extends StatelessWidget {
  const StudioDrawerMark({super.key, this.progress = 0});

  final double progress;
  static const width = 50.0;
  static const height = 44.0;
  static double insetOf(BuildContext context) => MediaQuery.sizeOf(context).width <= 350 ? 8 : 17;

  @override
  Widget build(BuildContext context) => CustomPaint(
    size: const Size(38.3, 18),
    painter: _DrawerMarkPainter(progress, Theme.of(context).colorScheme.onSurface),
  );
}

class _DrawerMarkPainter extends CustomPainter {
  const _DrawerMarkPainter(this.progress, this.ink);
  final double progress;
  final Color ink;

  static final _standard = BrandGlyph.mark
      .shift(-BrandGlyph.box.topLeft)
      .transform(Matrix4.diagonal3Values(2.5, 2.5, 1).storage);
  // The joined master from the approved workbench drawing.
  static final _joined =
      (Path()
            ..fillType = PathFillType.evenOdd
            ..moveTo(6, 7)
            ..relativeLineTo(24, 0)
            ..relativeCubicTo(22, 0, 34, 11, 34, 30)
            ..relativeCubicTo(0, 6, -1, 10, -3, 14)
            ..relativeCubicTo(5, 3, 8, 3, 12, 1)
            ..relativeCubicTo(-1, -2, -1, -5, -1, -8)
            ..relativeCubicTo(0, -13, 10, -23, 24, -23)
            ..relativeCubicTo(15, 0, 24, 10, 24, 24)
            ..relativeCubicTo(0, 13, -10, 24, -25, 24)
            ..relativeCubicTo(-7, 0, -13, -2, -17, -6)
            ..relativeCubicTo(-9, 5, -18, 4, -25, -1)
            ..relativeCubicTo(-6, 4, -14, 6, -24, 6)
            ..lineTo(6, 68)
            ..close()
            ..moveTo(21, 20)
            ..lineTo(21, 55)
            ..lineTo(30, 55)
            ..relativeCubicTo(12, 0, 19, -6, 19, -18)
            ..relativeCubicTo(0, -12, -7, -17, -19, -17)
            ..close()
            ..moveTo(96, 34)
            ..relativeCubicTo(-6, 0, -10, 4, -10, 11)
            ..relativeCubicTo(0, 7, 4, 11, 10, 11)
            ..relativeCubicTo(6, 0, 10, -4, 10, -11)
            ..relativeCubicTo(0, -7, -4, -11, -10, -11)
            ..close()
            ..addOval(Rect.fromCircle(center: const Offset(132, 61), radius: 8)))
          .shift(const Offset(-6, -6));
  static final _common = Path.combine(PathOperation.intersect, _standard, _joined);
  static final _outgoing = Path.combine(PathOperation.difference, _standard, _joined);
  static final _incoming = Path.combine(PathOperation.difference, _joined, _standard);

  @override
  void paint(Canvas canvas, Size size) {
    canvas.save();
    canvas.scale(size.width / 134, size.height / 63);
    final paint = Paint()..color = ink;
    if (progress == 0 || progress == 1) {
      canvas.drawPath(progress == 0 ? _standard : _joined, paint);
    } else {
      canvas.drawPath(_common, paint);
      canvas.drawPath(_outgoing, paint..color = ink.withValues(alpha: 1 - progress));
      canvas.drawPath(_incoming, paint..color = ink.withValues(alpha: progress));
    }
    canvas.restore();
  }

  @override
  bool shouldRepaint(_DrawerMarkPainter old) => old.progress != progress || old.ink != ink;
}

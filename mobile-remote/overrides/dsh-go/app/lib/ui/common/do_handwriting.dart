import 'package:flutter/material.dart';

class DoHandwritingPainter extends CustomPainter {
  DoHandwritingPainter(this.clock, this.color) : super(repaint: clock);
  final Animation<double> clock;
  final Color color;
  double _stroke(int from, int to) => ((clock.value * 550 - from) / (to - from)).clamp(0.0, 1.0);
  static final strokes = [
    (Path()
          ..moveTo(13, 60)
          ..lineTo(13, 13)
          ..lineTo(31, 13)
          ..cubicTo(65, 13, 70, 60, 32, 62)
          ..lineTo(13, 62))
        .computeMetrics()
        .first,
    (Path()
          ..moveTo(46, 57)
          ..quadraticBezierTo(67, 67, 81, 55))
        .computeMetrics()
        .first,
    (Path()
          ..moveTo(81, 53)
          ..cubicTo(70, 21, 112, 17, 113, 44)
          ..cubicTo(114, 68, 84, 68, 80, 49))
        .computeMetrics()
        .first,
  ];
  // Clip the writing strokes to the counters and outer edge of the approved joined mark.
  static final outline = Path()
    ..fillType = PathFillType.evenOdd
    ..moveTo(6, 7)
    ..lineTo(30, 7)
    ..cubicTo(52, 7, 64, 18, 64, 37)
    ..cubicTo(64, 43, 63, 47, 61, 51)
    ..cubicTo(66, 54, 69, 54, 73, 52)
    ..cubicTo(72, 50, 72, 47, 72, 44)
    ..cubicTo(72, 31, 82, 21, 96, 21)
    ..cubicTo(111, 21, 120, 31, 120, 45)
    ..cubicTo(120, 58, 110, 69, 95, 69)
    ..cubicTo(88, 69, 82, 67, 78, 63)
    ..cubicTo(69, 68, 60, 67, 53, 62)
    ..cubicTo(47, 66, 39, 68, 29, 68)
    ..lineTo(6, 68)
    ..close()
    ..moveTo(21, 20)
    ..lineTo(21, 55)
    ..lineTo(30, 55)
    ..cubicTo(42, 55, 49, 49, 49, 37)
    ..cubicTo(49, 25, 42, 20, 30, 20)
    ..close()
    ..moveTo(96, 34)
    ..cubicTo(90, 34, 86, 38, 86, 45)
    ..cubicTo(86, 52, 90, 56, 96, 56)
    ..cubicTo(102, 56, 106, 52, 106, 45)
    ..cubicTo(106, 38, 102, 34, 96, 34)
    ..close();

  @override
  void paint(Canvas canvas, Size size) {
    canvas.save();
    canvas.scale(size.width / 144, size.height / 76);
    final paint = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = 19
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;
    canvas.save();
    canvas.clipPath(outline);
    for (var i = 0; i < 3; i++) {
      final f = _stroke(const [0, 284, 350][i], const [305, 365, 495][i]);
      if (f > 0) canvas.drawPath(strokes[i].extractPath(0, strokes[i].length * f), paint);
    }
    canvas.restore();
    final dot = Curves.easeOutCubic.transform(_stroke(470, 550));
    canvas.drawCircle(const Offset(132, 61), 8 * dot, paint..style = PaintingStyle.fill);
    canvas.restore();
  }

  @override
  bool shouldRepaint(DoHandwritingPainter old) => old.clock != clock || old.color != color;
}

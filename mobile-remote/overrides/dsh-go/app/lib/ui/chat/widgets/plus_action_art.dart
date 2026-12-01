import 'package:flutter/material.dart';

import '../../theme/app_icons.dart';

/// The composer drawer's illustrations share a 32-unit canvas and two ink tones.
enum PlusActionArt {
  album(AppIcons.gallery, 0, 0),
  camera(AppIcons.camera, 2, 3),
  files(AppIcons.files, 4, 4),
  generate(AppIcons.generateMedia, 6, 1),
  call(AppIcons.call, 1, 6),
  knowledge(Icons.library_books_outlined, 5, 5),
  images(Icons.photo_library_outlined, 2, 2),
  publish(AppIcons.share, 4, 7);

  const PlusActionArt(this.icon, this.iconTint, this.artTint);

  final IconData icon;
  final int iconTint;
  final int artTint;

  Widget draw(Color ink) => CustomPaint(size: const Size.square(36), painter: _ActionPainter(this, ink));
}

class _ActionPainter extends CustomPainter {
  const _ActionPainter(this.art, this.ink);

  final PlusActionArt art;
  final Color ink;

  static Path _rounded(double x, double y, double width, double height, double radius) =>
      Path()..addRRect(RRect.fromRectAndRadius(Rect.fromLTWH(x, y, width, height), Radius.circular(radius)));

  static Path _sparkle(double x, double y, double radius) => Path()
    ..moveTo(x, y - radius)
    ..quadraticBezierTo(x + radius * .18, y - radius * .18, x + radius, y)
    ..quadraticBezierTo(x + radius * .18, y + radius * .18, x, y + radius)
    ..quadraticBezierTo(x - radius * .18, y + radius * .18, x - radius, y)
    ..quadraticBezierTo(x - radius * .18, y - radius * .18, x, y - radius)
    ..close();

  @override
  void paint(Canvas canvas, Size size) {
    canvas.save();
    canvas.scale(size.width / 32, size.height / 32);
    final line = Paint()
      ..color = ink
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.45
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;
    final wash = Paint()..color = ink.withValues(alpha: .13);
    final dot = Paint()..color = ink;

    void outline(Path path) {
      canvas.drawPath(path, wash);
      canvas.drawPath(path, line);
    }

    switch (art) {
      case PlusActionArt.album:
        canvas.drawPath(
          Path()
            ..moveTo(4.5, 22)
            ..lineTo(4.5, 8.5)
            ..quadraticBezierTo(4.5, 6.5, 6.5, 6.5)
            ..lineTo(22.5, 6.5),
          line,
        );
        outline(_rounded(8, 10, 19.5, 16, 2.5));
        canvas.drawCircle(const Offset(22.5, 14.5), 1.4, dot);
        canvas.drawPath(
          Path()
            ..moveTo(8.5, 22)
            ..lineTo(14, 16.5)
            ..quadraticBezierTo(14.8, 15.7, 15.5, 16.5)
            ..lineTo(19.5, 21)
            ..lineTo(22, 18.8)
            ..quadraticBezierTo(22.6, 18.2, 23.2, 18.8)
            ..lineTo(27, 22.3),
          line,
        );
      case PlusActionArt.camera:
        outline(
          Path()
            ..moveTo(7, 10.5)
            ..lineTo(10.5, 10.5)
            ..lineTo(13, 7)
            ..lineTo(19, 7)
            ..lineTo(21.5, 10.5)
            ..lineTo(25, 10.5)
            ..quadraticBezierTo(28, 10.5, 28, 13.5)
            ..lineTo(28, 22.5)
            ..quadraticBezierTo(28, 25.5, 25, 25.5)
            ..lineTo(7, 25.5)
            ..quadraticBezierTo(4, 25.5, 4, 22.5)
            ..lineTo(4, 13.5)
            ..quadraticBezierTo(4, 10.5, 7, 10.5)
            ..close(),
        );
        canvas.drawCircle(const Offset(16, 17.7), 4.6, line);
        canvas.drawCircle(const Offset(24.4, 14.2), 1, dot);
      case PlusActionArt.files:
        canvas.drawPath(
          Path()
            ..moveTo(5, 23)
            ..lineTo(5, 9)
            ..quadraticBezierTo(5, 7, 7, 7)
            ..lineTo(12, 7)
            ..lineTo(15, 10)
            ..lineTo(23, 10)
            ..quadraticBezierTo(25, 10, 25, 12)
            ..lineTo(25, 14),
          line,
        );
        outline(
          Path()
            ..moveTo(5, 23)
            ..lineTo(8.3, 15)
            ..quadraticBezierTo(8.8, 13.5, 10.3, 13.5)
            ..lineTo(26.5, 13.5)
            ..quadraticBezierTo(28, 13.5, 27.4, 15)
            ..lineTo(24.6, 23.1)
            ..quadraticBezierTo(24, 25, 22, 25)
            ..lineTo(7, 25)
            ..quadraticBezierTo(5, 25, 5, 23)
            ..close(),
        );
        canvas.drawLine(const Offset(11, 18), const Offset(18, 18), line);
      case PlusActionArt.generate:
        outline(_sparkle(13, 18, 9));
        outline(_sparkle(24, 8.5, 4.5));
        canvas.drawCircle(const Offset(25.5, 22), 1.5, dot);
      case PlusActionArt.call:
        outline(
          Path()
            ..moveTo(9.5, 5.5)
            ..quadraticBezierTo(6.7, 4.8, 5.5, 8)
            ..cubicTo(3, 15, 16.3, 28.9, 23.3, 26.5)
            ..quadraticBezierTo(26.7, 25.4, 26, 22.7)
            ..lineTo(21, 19.6)
            ..quadraticBezierTo(20, 19, 19.3, 20)
            ..lineTo(17.5, 22)
            ..quadraticBezierTo(12.4, 19.7, 9.9, 14.5)
            ..lineTo(12, 12.5)
            ..quadraticBezierTo(13, 11.8, 12.4, 10.7)
            ..close(),
        );
        canvas.drawPath(
          Path()
            ..moveTo(20, 6)
            ..quadraticBezierTo(26, 6.4, 26.6, 12.4)
            ..moveTo(19.5, 10)
            ..quadraticBezierTo(22.2, 10.2, 22.6, 12.9),
          line,
        );
      case PlusActionArt.knowledge:
        outline(
          Path()
            ..moveTo(16, 9)
            ..quadraticBezierTo(9.5, 5, 4.5, 8.2)
            ..lineTo(4.5, 23)
            ..quadraticBezierTo(10.7, 20.3, 16, 24.5)
            ..quadraticBezierTo(21.3, 20.3, 27.5, 23)
            ..lineTo(27.5, 8.2)
            ..quadraticBezierTo(22.5, 5, 16, 9)
            ..close(),
        );
        canvas.drawLine(const Offset(16, 9), const Offset(16, 24), line);
        canvas.drawPath(
          Path()
            ..moveTo(8, 12.5)
            ..quadraticBezierTo(10, 12, 12.8, 13.3)
            ..moveTo(8, 16.3)
            ..quadraticBezierTo(10, 15.8, 12.8, 17.1),
          line,
        );
        canvas.drawPath(
          Path()
            ..moveTo(20, 7.4)
            ..lineTo(23.8, 7)
            ..lineTo(23.8, 17)
            ..lineTo(21.9, 15.3)
            ..lineTo(20, 17.2)
            ..close(),
          dot,
        );
      case PlusActionArt.images:
        canvas.drawPath(
          Path()
            ..moveTo(8, 18)
            ..lineTo(8, 7.5)
            ..quadraticBezierTo(8, 5, 10.5, 5)
            ..lineTo(21.5, 5)
            ..quadraticBezierTo(24, 5, 24, 7.5)
            ..lineTo(24, 18),
          line,
        );
        canvas.drawCircle(const Offset(19.5, 9.5), 1.3, dot);
        canvas.drawPath(
          Path()
            ..moveTo(9, 16.6)
            ..lineTo(14, 12)
            ..lineTo(19, 17),
          line,
        );
        outline(_rounded(4.5, 18, 23, 9.5, 2.5));
        canvas.drawLine(const Offset(13.5, 22.5), const Offset(18.5, 22.5), line);
      case PlusActionArt.publish:
        outline(
          Path()
            ..moveTo(5, 13)
            ..lineTo(27, 5.5)
            ..lineTo(22, 26.5)
            ..lineTo(15.3, 20)
            ..lineTo(11.2, 24)
            ..lineTo(11.1, 16.6)
            ..close(),
        );
        canvas.drawPath(
          Path()
            ..moveTo(11.1, 16.6)
            ..lineTo(27, 5.5)
            ..lineTo(15.3, 20),
          line,
        );
    }
    canvas.restore();
  }

  @override
  bool shouldRepaint(_ActionPainter oldDelegate) => oldDelegate.art != art || oldDelegate.ink != ink;
}

part of 'knowledge_page.dart';

typedef _RailRowLayout = ({int depth, double extent});
typedef _RailNode = ({Offset center, double top, double distance});

class _SourceRailList extends StatefulWidget {
  const _SourceRailList({
    required this.rows,
    required this.active,
    required this.rowBuilder,
  });

  final List<_SourceRow> rows;
  final int active;
  final Widget Function(BuildContext context, int index, bool active)
  rowBuilder;

  @override
  State<_SourceRailList> createState() => _SourceRailListState();
}

class _SourceRailListState extends State<_SourceRailList>
    with TickerProviderStateMixin {
  late final _travel = AnimationController.unbounded(vsync: this)
    ..addListener(_updateHeading);
  late final _turn = AnimationController.unbounded(vsync: this);
  late final _motion = Listenable.merge([_travel, _turn]);
  _RailGeometry? _geometry;
  (int?, int?)? _previousRow;
  double? _destination;
  double? _heading;
  bool _backwards = false;
  bool _reduced = false;

  static (int?, int?) _identity(_SourceRow row) =>
      (row.folder?.id, row.file?.id);

  void _updateHeading({bool snap = false}) {
    final track = _geometry!;
    final distance = _travel.value.clamp(0.0, track.metric.length);
    final delta =
        track.positionAt(math.min(track.metric.length, distance + 1)) -
        track.positionAt(math.max(0, distance - 1));
    final angle =
        math.atan2(delta.dy, delta.dx) +
        math.pi / 2 +
        (_backwards ? math.pi : 0);
    const fullTurn = 2 * math.pi;
    final heading =
        angle + fullTurn * (((_heading ?? angle) - angle) / fullTurn).round();
    if (snap || _reduced || _heading == null) {
      _turn.value = heading;
    } else if (heading != _heading) {
      unawaited(
        _turn.animateWith(
          SpringSimulation(
            const SpringDescription(mass: 1, stiffness: 260, damping: 30),
            _turn.value,
            heading,
            _turn.velocity,
          ),
        ),
      );
    }
    _heading = heading;
  }

  @override
  void dispose() {
    _travel.dispose();
    _turn.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final scale = MediaQuery.textScalerOf(context);
    final titleHeight =
        scale.scale(theme.textTheme.bodyLarge?.fontSize ?? 16) * 1.35;
    final subtitleHeight =
        scale.scale(theme.textTheme.bodyMedium?.fontSize ?? 14) * 1.35;
    final rows = widget.rows;
    final active = widget.active;
    _reduced = AppMotion.reduced(context);
    final layout = [
      for (final row in rows)
        (
          depth: row.depth,
          extent: math.max(
            48.0,
            12 +
                titleHeight +
                (row.file?.hasText == false ? subtitleHeight : 0),
          ),
        ),
    ];
    var geometry = _geometry;
    if (geometry == null || !listEquals(geometry.layout, layout)) {
      geometry = _geometry = _RailGeometry(layout);
      final previous = rows.indexWhere((row) => _identity(row) == _previousRow);
      _travel.value = geometry.nodes[previous < 0 ? active : previous].distance;
      _destination = _travel.value;
    }
    final destination = geometry.nodes[active].distance;
    if (_destination != destination || _reduced && _travel.isAnimating) {
      _backwards = destination < _travel.value;
      _destination = destination;
      if (_reduced) {
        _travel.value = destination;
      } else {
        unawaited(
          _travel.animateWith(
            SpringSimulation(
              const SpringDescription(mass: .6, stiffness: 140, damping: 26),
              _travel.value,
              destination,
              _travel.velocity,
            ),
          ),
        );
      }
    }
    if (_reduced && _turn.isAnimating) _updateHeading(snap: true);
    _previousRow = _identity(rows[active]);
    final track = geometry;
    final ink = theme.colorScheme.onSurface;
    final direction = Directionality.of(context);
    return SliverVariedExtentList.builder(
      itemCount: rows.length,
      itemExtentBuilder: (index, _) =>
          index < layout.length ? layout[index].extent : null,
      itemBuilder: (context, index) => CustomPaint(
        foregroundPainter: _SourceRail(
          track: track,
          index: index,
          travel: _travel,
          turn: _turn,
          motion: _motion,
          direction: direction,
          ink: ink,
          coveredInk: Color.lerp(theme.colorScheme.surface, ink, .45)!,
        ),
        child: widget.rowBuilder(context, index, index == active),
      ),
    );
  }
}

/// One path through the centers of the visible rows. On a change of depth,
/// 30% of the gap stays vertical at each end, as in the supplied RailToc.
class _RailGeometry {
  _RailGeometry(this.layout) {
    final path = Path();
    var top = 0.0;
    var last = Offset(xForDepth(layout.first.depth), 0);
    var distance = 0.0;
    path.moveTo(last.dx, last.dy);
    void join(Offset point) {
      path.lineTo(point.dx, point.dy);
      distance += (point - last).distance;
      last = point;
    }

    for (final row in layout) {
      final center = Offset(xForDepth(row.depth), top + row.extent / 2);
      if (last.dx != center.dx) {
        final bend = (center.dy - last.dy) * .3;
        join(Offset(last.dx, last.dy + bend));
        join(Offset(center.dx, center.dy - bend));
      }
      join(center);
      nodes.add((center: center, top: top, distance: distance));
      top += row.extent;
    }
    metric = path.computeMetrics().single;
  }

  final List<_RailRowLayout> layout;
  final List<_RailNode> nodes = [];
  late final PathMetric metric;
  final _dashes = <int, Path>{};

  static double xForDepth(int depth) => 5 + 14.0 * depth.clamp(0, 6);

  double startOf(int index) => index == 0 ? 0 : nodes[index - 1].distance;
  double endOf(int index) =>
      index + 1 == nodes.length ? metric.length : nodes[index + 1].distance;

  Offset positionAt(double distance) =>
      metric.getTangentForOffset(distance)?.position ?? nodes.last.center;

  Path dashesFor(int index) => _dashes.putIfAbsent(index, () {
    const step = 7.0;
    final start = startOf(index);
    final end = endOf(index);
    final dashes = Path();
    for (
      var cursor = (start / step).floorToDouble() * step;
      cursor < end;
      cursor += step
    ) {
      final from = math.max(start, cursor);
      final to = math.min(end, cursor + 2);
      if (from < to) dashes.addPath(metric.extractPath(from, to), Offset.zero);
    }
    return dashes;
  });
}

/// Paint only the slice exposed by this lazy sliver row. Dash phase, progress,
/// and the paper plane position all use the same path distance.
class _SourceRail extends CustomPainter {
  _SourceRail({
    required this.track,
    required this.index,
    required this.travel,
    required this.turn,
    required Listenable motion,
    required this.direction,
    required this.ink,
    required this.coveredInk,
  }) : super(repaint: motion);

  final _RailGeometry track;
  final int index;
  final Animation<double> travel;
  final Animation<double> turn;
  final TextDirection direction;
  final Color ink;
  final Color coveredInk;

  static final _plane = Path()
    ..moveTo(0, -10)
    ..lineTo(8.5, 9)
    ..lineTo(0, 5.5)
    ..lineTo(-8.5, 9)
    ..close();

  @override
  void paint(Canvas canvas, Size size) {
    final node = track.nodes[index];
    final metric = track.metric;
    final distance = travel.value.clamp(0.0, metric.length);
    final position = track.positionAt(distance);
    final showPlane =
        position.dy >= node.top - 10 &&
        position.dy <= node.top + size.height + 10;
    final rowBounds = Rect.fromLTWH(-8, node.top, size.width + 16, size.height);
    canvas.save();
    canvas.clipRect(Rect.fromLTWH(-8, 0, size.width + 16, size.height));
    if (direction == TextDirection.rtl) {
      canvas.translate(size.width, 0);
      canvas.scale(-1, 1);
    }
    canvas.translate(0, -node.top);

    void mask(Offset center) => canvas.clipPath(
      Path()
        ..fillType = PathFillType.evenOdd
        ..addRect(rowBounds.inflate(12))
        ..addOval(Rect.fromCircle(center: center, radius: 4)),
    );

    final stroke = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.25
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;
    canvas.save();
    if (showPlane) mask(position);
    canvas.save();
    mask(node.center);
    // Leave the fading lead-in above the first node free of dashes.
    canvas.save();
    if (index == 0) {
      canvas.clipRect(
        Rect.fromLTWH(-8, node.center.dy, size.width + 16, size.height),
      );
    }
    canvas.drawPath(
      track.dashesFor(index),
      stroke..color = ink.withValues(alpha: .25),
    );
    canvas.restore();
    final from = track.startOf(index);
    final to = math.min(distance, track.endOf(index));
    if (to > from) {
      stroke.color = coveredInk;
      if (index == 0) {
        stroke.shader = LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [coveredInk.withValues(alpha: 0), coveredInk],
        ).createShader(Rect.fromLTWH(0, 0, 1, node.center.dy - 4));
      }
      canvas.drawPath(metric.extractPath(from, to), stroke);
      stroke.shader = null;
    }
    canvas.restore();
    if (node.distance <= distance + .5) {
      canvas.drawCircle(node.center, 3, Paint()..color = coveredInk);
    } else {
      canvas.drawCircle(
        node.center,
        3.25,
        stroke..color = ink.withValues(alpha: .30),
      );
    }
    canvas.restore();

    if (showPlane) {
      canvas.translate(position.dx, position.dy);
      canvas.rotate(turn.value);
      canvas.scale(16 / 24);
      canvas.drawPath(_plane, Paint()..color = ink);
      canvas.drawPath(
        _plane,
        stroke
          ..color = ink
          ..strokeWidth = 1.5,
      );
    }
    canvas.restore();
  }

  @override
  bool shouldRepaint(_SourceRail old) =>
      old.track != track ||
      old.index != index ||
      old.travel != travel ||
      old.turn != turn ||
      old.direction != direction ||
      old.ink != ink ||
      old.coveredInk != coveredInk;
}

import 'dart:async';

import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'relay_management_client.dart';
import 'studio_account_state.dart';

final trendBoardsProvider = StreamProvider.autoDispose.family<List<TrendBoard>, String>((ref, owner) {
  final stop = Completer<void>();
  final controller = StreamController<List<TrendBoard>>();
  final boards = <TrendBoard>[];
  final account = ref.read(studioAccountProvider.notifier);
  final revision = account.sessionRevision;
  bool current() =>
      !stop.isCompleted &&
      ref.mounted &&
      account.sessionRevision == revision &&
      ref.read(studioAccountProvider).value?.identity == owner;
  ref.onDispose(stop.complete);
  Future<void> load() async {
    try {
      final data = await relayManagementRequest(
        ref,
        owner,
        workbenchTrendsPath,
        abortTrigger: stop.future,
        onTrendSource: (source) {
          if (!current()) return;
          boards.add(TrendBoard.parse(source));
          controller.add(List.unmodifiable(boards));
        },
      );
      if (!current()) return;
      if (data.containsKey('sources')) {
        final sources = data['sources'];
        if (sources is! List) throw const FormatException('Invalid trend boards');
        controller.add([for (final source in sources) TrendBoard.parse(source)]);
      } else if (boards.isEmpty) {
        controller.add(const []);
      }
    } catch (error, stack) {
      if (current()) controller.addError(error, stack);
    } finally {
      unawaited(controller.close());
    }
  }

  unawaited(load());
  return controller.stream;
}, retry: (_, _) => null);

enum TrendBoardStatus { ready, stale, error }

class TrendBoard {
  const TrendBoard({
    required this.id,
    required this.label,
    required this.status,
    this.fetchedAt,
    this.items = const [],
  });

  factory TrendBoard.parse(Object? value) {
    if (value is! Map) throw const FormatException('Invalid trend board');
    if (value
        case {
          'id': final String id,
          'label': final String label,
          'status': final String status,
          'items': final List items,
        }
        when id.isNotEmpty && label.trim().isNotEmpty) {
      return TrendBoard(
        id: id,
        label: label,
        status: switch (status) {
          'ready' => TrendBoardStatus.ready,
          'stale' => TrendBoardStatus.stale,
          _ => TrendBoardStatus.error,
        },
        fetchedAt: _date(value['fetchedAt']),
        items: [for (final item in items) ?TrendItem.tryParse(item)],
      );
    }
    throw const FormatException('Invalid trend board');
  }

  final String id;
  final String label;
  final TrendBoardStatus status;
  final DateTime? fetchedAt;
  final List<TrendItem> items;
}

class TrendItem {
  const TrendItem({required this.title, this.url, this.publishedAt, this.heat});

  static TrendItem? tryParse(Object? value) {
    if (value is! Map) return null;
    if (value case {'title': final String title} when title.trim().isNotEmpty) {
      final rawUrl = value['url'];
      final uri = rawUrl is String ? Uri.tryParse(rawUrl) : null;
      final heat = value['heat'];
      return TrendItem(
        title: title.trim(),
        url: uri != null && const {'https', 'http'}.contains(uri.scheme) && uri.host.isNotEmpty && uri.userInfo.isEmpty
            ? uri
            : null,
        publishedAt: _date(value['publishedAt']),
        heat: heat is String && heat.trim().isNotEmpty ? heat.trim() : null,
      );
    }
    return null;
  }

  final String title;
  final Uri? url;
  final DateTime? publishedAt;
  final String? heat;
}

DateTime? _date(Object? value) => value is String ? DateTime.tryParse(value) : null;

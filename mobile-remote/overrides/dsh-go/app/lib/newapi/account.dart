import 'dart:convert';

import 'package:crypto/crypto.dart';

import 'package:dsh_remote/dsh_remote.dart' show RemoteApiException;

import '../ui/studio/studio_newapi.dart';

Map<String, Object?> newApiObject(Object? value) => value is Map
    ? {
        for (final e in value.entries)
          if (e.key is String) e.key as String: e.value,
      }
    : <String, Object?>{};

class NewApiIdentity {
  NewApiIdentity(this.owner, this.values) {
    if (values['id'] is! int || owner != 'newapi:${studioNewApiOrigin.origin}:${values['id']}') {
      throw const RemoteApiException('NEWAPI_AUTH_FAILED', 'Unexpected management account.');
    }
  }
  final String owner;
  final Map<String, Object?> values;
  int get id => values['id'] as int;
  int get role => values['role'] is int ? values['role'] as int : 1;
  bool get admin => role >= 10;
  bool get root => role >= 100;
  String get name => [
    values['display_name'],
    values['username'],
    id,
  ].where((v) => v != null && '$v'.trim().isNotEmpty).first.toString();
  Map<String, Object?> get permissions => newApiObject(newApiObject(values['permissions'])['admin_permissions']);
  bool allows({int minimumRole = 1, String? resource, String action = 'read'}) {
    if (role < minimumRole) return false;
    if (root || minimumRole < 10 || resource == null) return true;
    final declared = newApiObject(values['permissions']);
    // Older servers have role permissions only. If a fine-grained map is
    // provided, absent actions are denied rather than elevated by role.
    if (!declared.containsKey('admin_permissions')) return true;
    return newApiObject(permissions[resource])[action] == true;
  }
}

class NewApiRows {
  const NewApiRows(this.items, {this.total, this.extra = const {}});
  final List<Map<String, Object?>> items;
  final int? total;
  final Map<String, Object?> extra;
  factory NewApiRows.parse(Object? value, {String? listKey}) {
    final object = newApiObject(value);
    Object? rows = value;
    if (value is Map) {
      rows = listKey != null
          ? object[listKey]
          : object['items'] ?? object['data'] ?? object['plans'] ?? object['records'] ?? object['plugins'];
      if (rows is! List && listKey == null) {
        rows = [
          for (final e in object.entries) {'name': e.key, 'value': e.value},
        ];
      }
    }
    return NewApiRows(
      [
        if (rows is List)
          for (final item in rows)
            if (item is Map) newApiObject(item) else {'name': '$item', 'value': item},
      ],
      total: object['total'] is num ? (object['total'] as num).toInt() : null,
      extra: object,
    );
  }
  bool hasNext(int page, int size) => total == null ? items.length == size : page * size < total!;
}

class NewApiAnnouncement {
  const NewApiAnnouncement({
    required this.id,
    required this.title,
    required this.content,
    this.published = '',
    this.type = 'default',
  });
  final String id, title, content, published, type;
  static List<NewApiAnnouncement> fromStatus(Object? value) {
    final status = newApiObject(value);
    if (status['announcements_enabled'] == false || status['announcements_enabled'] == 'false') return const [];
    var raw = status['announcements'];
    if (raw is String) {
      try {
        raw = jsonDecode(raw);
      } on FormatException {
        return const [];
      }
    }
    if (raw is! List) return const [];
    return [
      for (final item in raw.whereType<Map>())
        if (item['content'] is String && (item['content'] as String).trim().isNotEmpty)
          NewApiAnnouncement(
            id: sha256
                .convert(utf8.encode('${item['id'] ?? ''}\n${item['publishDate'] ?? ''}\n${item['content']}'))
                .toString(),
            title: item['title'] is String ? item['title'] as String : '',
            content: item['content'] as String,
            published: '${item['publishDate'] ?? item['created_at'] ?? ''}',
            type: '${item['type'] ?? 'default'}',
          ),
    ];
  }
}

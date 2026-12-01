import 'dart:convert';

import 'package:http/http.dart' as http;

typedef WeChatCloudLibrary = ({String id, String name});
typedef WeChatCloudHit = ({String document, String title, String excerpt});
typedef WeChatCloudDocument = ({String title, String summary, Uri? link});

final _safeId = RegExp(r'^[A-Za-z0-9_-]{1,128}$');

bool isWeChatKnowledgeId(String value) => _safeId.hasMatch(value);
bool isWeChatKnowledgeKey(String value) => RegExp(r'^[!-~]{1,2048}$').hasMatch(value);

class WeChatKnowledgeException implements Exception {
  const WeChatKnowledgeException([this.status]);
  final int? status;
}

class WeChatCloudKnowledge {
  WeChatCloudKnowledge(this._client, this._key);

  final http.Client _client;
  final String _key;

  Future<Map<String, dynamic>> _request(String path, {Map<String, String>? query, Object? body}) async {
    final uri = Uri.https('weknora.weixin.qq.com', '/api/v1/$path', query);
    final request = http.Request(body == null ? 'GET' : 'POST', uri)
      ..followRedirects = false
      ..headers['X-API-Key'] = _key;
    if (body != null) {
      request.headers['Content-Type'] = 'application/json; charset=utf-8';
      request.body = jsonEncode(body);
    }
    final response = await _client.send(request).then(http.Response.fromStream).timeout(const Duration(seconds: 15));
    if (response.statusCode != 200) throw WeChatKnowledgeException(response.statusCode);
    if (jsonDecode(utf8.decode(response.bodyBytes)) case final Map<String, dynamic> envelope
        when envelope['success'] == true && envelope.containsKey('data')) {
      return envelope;
    }
    throw const WeChatKnowledgeException();
  }

  Future<List<WeChatCloudLibrary>> libraries() async {
    final libraries = <String, WeChatCloudLibrary>{};
    for (var page = 1; ; page++) {
      const pageSize = 20;
      final response = await _request('knowledge-bases', query: {'page': '$page', 'page_size': '$pageSize'});
      final rows = response['data'];
      if (rows is! List) throw const WeChatKnowledgeException();
      final before = libraries.length;
      for (final row in rows) {
        if (row case {'id': final String id, 'name': final String name}
            when isWeChatKnowledgeId(id) && name.trim().isNotEmpty) {
          libraries[id] = (id: id, name: name.trim());
        }
      }
      if (rows.length < pageSize || libraries.length == before || page == 20) return libraries.values.toList();
    }
  }

  Future<List<WeChatCloudHit>> search(String id, String question) async {
    if (!isWeChatKnowledgeId(id)) throw const WeChatKnowledgeException();
    final response = await _request(
      'knowledge-search',
      body: {
        'query': question,
        'knowledge_base_ids': [id],
      },
    );
    final rows = response['data'];
    if (rows is! List) throw const WeChatKnowledgeException();
    final documents = <String>{};
    return [
      for (final row in rows)
        if (row
            case {'knowledge_id': final String id, 'knowledge_title': final String title, 'content': final String text}
            when isWeChatKnowledgeId(id) && text.trim().isNotEmpty && documents.add(id))
          (document: id, title: title, excerpt: String.fromCharCodes(text.trim().runes.take(1400))),
    ].take(4).toList();
  }

  Future<WeChatCloudDocument> document(String id) async {
    if (!isWeChatKnowledgeId(id)) throw const WeChatKnowledgeException();
    final response = await _request('knowledge/$id');
    if (response['data'] case {'title': final String title} && final Map<String, dynamic> row) {
      final source = row['source'];
      final uri = source is String ? Uri.tryParse(source) : null;
      return (
        title: title,
        summary: row['description'] is String ? row['description'] as String : '',
        link: uri != null && uri.scheme == 'https' && uri.host.isNotEmpty && uri.userInfo.isEmpty ? uri : null,
      );
    }
    throw const WeChatKnowledgeException();
  }
}

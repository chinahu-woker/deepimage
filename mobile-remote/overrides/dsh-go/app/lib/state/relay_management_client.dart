import 'dart:async';
import 'dart:convert';

import 'package:dsh_remote/dsh_remote.dart' show RemoteApiException;
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:http/http.dart' as http;

import '../newapi/account.dart';
import '../ui/studio/studio_model.dart';
import 'app_info.dart';
import 'studio_account_state.dart';

const workbenchTrendsPath = '/api/v1/workbench/trends';

Future<Map<String, Object?>> relayManagementRequest(
  Ref ref,
  String owner,
  String path, {
  Map<String, String>? query,
  Map<String, Object?>? body,
  Future<void>? abortTrigger,
  void Function(Object?)? onTrendSource,
}) {
  if (!const {
    '/api/v1/mobile/push-config',
    '/api/v1/diagnostics/reports',
    '/api/v1/mobile/search-config',
    workbenchTrendsPath,
  }.contains(path)) {
    throw ArgumentError('Invalid relay management route');
  }
  final origin = Uri.parse(AppInfo.remoteConsole);
  if (!AppInfo.allowsServiceTransport(origin)) {
    throw const RemoteApiException('RELAY_UNAVAILABLE', 'Relay requires HTTPS.');
  }
  return ref.read(studioAccountProvider.notifier).withAccount(owner, (_, token) async {
    final client = ref.read(studioModelClientProvider)();
    final stop = Completer<void>();
    void abort() {
      if (!stop.isCompleted) stop.complete();
    }

    abortTrigger?.then((_) => abort());
    try {
      final request =
          http.AbortableRequest(
              body == null ? 'GET' : 'POST',
              origin.replace(path: path, queryParameters: query),
              abortTrigger: stop.future,
            )
            ..followRedirects = false
            ..headers.addAll({
              'Authorization': 'Bearer $token',
              'Accept': onTrendSource == null ? 'application/json' : 'application/x-ndjson',
              if (body != null) 'Content-Type': 'application/json',
            });
      if (body != null) request.body = jsonEncode(body);
      final response = await client.send(request).timeout(const Duration(seconds: 12));
      if (response.statusCode == 404) {
        throw const RemoteApiException('RELAY_FEATURE_UNAVAILABLE', 'Relay feature unavailable.', status: 404);
      }
      if (response.statusCode < 200 || response.statusCode >= 300) {
        throw RemoteApiException('RELAY_UNAVAILABLE', 'Relay request failed.', status: response.statusCode);
      }
      final maxBytes = path == workbenchTrendsPath ? 512 * 1024 : 128 * 1024;
      var received = 0;
      final chunks = response.stream.timeout(const Duration(seconds: 12)).map((chunk) {
        received += chunk.length;
        if (received > maxBytes) throw const FormatException('Response exceeds limit');
        return chunk;
      });
      if (onTrendSource != null && response.headers['content-type']?.contains('application/x-ndjson') == true) {
        await for (final line in chunks.transform(utf8.decoder).transform(const LineSplitter())) {
          final record = jsonDecode(line);
          if (record case {'done': true}) return <String, Object?>{};
          if (record case {'source': final Map source}) {
            onTrendSource(source);
          } else {
            throw const FormatException('Invalid trend event');
          }
        }
        throw const FormatException('Incomplete trend stream');
      }
      final bytes = <int>[];
      await for (final chunk in chunks) {
        bytes.addAll(chunk);
      }
      return newApiObject(jsonDecode(utf8.decode(bytes)));
    } finally {
      if (!stop.isCompleted) stop.complete();
      client.close();
    }
  });
}

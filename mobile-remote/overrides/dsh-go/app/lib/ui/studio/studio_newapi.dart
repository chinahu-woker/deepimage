import 'dart:async';
import 'dart:convert';
import 'dart:io' show HandshakeException, SocketException;

import 'package:dsh_remote/dsh_remote.dart' show RemoteApiException;
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:http/http.dart' as http;

import '../../state/app_info.dart';
import 'studio_model.dart';

final studioNewApiClientProvider = Provider<StudioNewApiClient Function()>((ref) {
  final createClient = ref.watch(studioModelClientProvider);
  return () => StudioNewApiClient(createClient());
});

final studioNewApiOrigin = Uri.parse(studioModelUrl).resolve('/');
final studioUsesDirectNewApi =
    AppInfo.allowsServiceTransport(studioNewApiOrigin) &&
    (const bool.hasEnvironment('DEEP_NEWAPI_DIRECT')
        ? const bool.fromEnvironment('DEEP_NEWAPI_DIRECT') && const bool.hasEnvironment('DEEP_MODEL_URL')
        : studioNewApiOrigin.origin == 'https://token.aikna.cn');

bool get studioDirectAccountEnabled => AppInfo.studioLocalRuntime && studioUsesDirectNewApi;

bool studioServerUnavailable(RemoteApiException error) =>
    error.code == 'CONNECTION_FAILED' || (error.status ?? 0) >= 500 || error.status == 408;

class StudioNewApiSession {
  const StudioNewApiSession(this.account, this.access, this.refresh, this.expiresAt);

  final String account;
  final String access;
  final String refresh;
  final DateTime expiresAt;
}

typedef StudioAccountProfile = ({String name, int? remaining, int? used, int? requests});

typedef StudioUsageEntry = ({String model, int units, int time});
typedef StudioUsagePage = ({List<StudioUsageEntry> items, bool hasNext});

typedef StudioKeyInfo = ({int id, String name, bool managed});
typedef StudioKeyPage = ({List<StudioKeyInfo> keys, bool hasNext});

class StudioModelGroup {
  const StudioModelGroup(this.id, {this.description = '', this.ratio});
  final String id;
  final String description;
  final double? ratio;
}

class StudioNewApiClient {
  StudioNewApiClient(this._http);

  static const _tokenName = 'deepOperation-mobile-model';
  static const _unavailable = RemoteApiException('STUDIO_MODEL_UNAVAILABLE', 'NewAPI model authorization failed.');
  final http.Client _http;

  void close() => _http.close();

  Future<({String? challenge, StudioNewApiSession? session})> login(String username, String password) async {
    String? cookie;
    final data = _object(
      await _request(
        '/api/user/login',
        body: {'username': username.trim(), 'password': password},
        onCookie: (value) => cookie = value,
      ),
    );
    if (data?['require_verification'] == true) {
      final flow = data?['flow_token'];
      final methods = data?['methods'];
      if (flow is! String ||
          flow.isEmpty ||
          methods is! List ||
          !methods.any((item) => item is Map && item['method'] == '2fa' && item['available'] == true)) {
        throw const RemoteApiException('NEWAPI_VERIFICATION_UNSUPPORTED', 'This verification method is unsupported.');
      }
      return (challenge: flow, session: null);
    }
    return (challenge: null, session: _session(data, cookie));
  }

  Future<StudioNewApiSession> verify(String challenge, String code) =>
      _authenticate('/api/user/login/verify', {'flow_token': challenge, 'method': '2fa', 'code': code});

  Future<StudioNewApiSession> refresh(String cookie) =>
      _authenticate('/api/user/auth/refresh', const {}, refreshCookie: cookie);

  Future<void> logout(String cookie) async {
    await _request('/api/user/auth/logout', body: const {}, refreshCookie: cookie);
  }

  Future<StudioNewApiSession> _authenticate(String path, Map<String, Object?> body, {String? refreshCookie}) async {
    String? cookie;
    final data = _object(
      await _request(path, body: body, refreshCookie: refreshCookie, onCookie: (value) => cookie = value),
    );
    return _session(data, cookie);
  }

  static Map<String, Object?>? _object(Object? value) => value is Map<String, Object?> ? value : null;

  StudioNewApiSession _session(Map<String, Object?>? response, String? cookie) {
    final access = response?['access_token'];
    final user = _object(response?['user']);
    final id = user?['id'];
    final expires = response?['access_expires_at'];
    if (access is! String || access.isEmpty || access.length > 8192 || RegExp(r'\s').hasMatch(access)) {
      throw const RemoteApiException('NEWAPI_SESSION_ACCESS_MISSING', 'NewAPI did not return an access token.');
    }
    if (id is! int || id < 1) {
      throw const RemoteApiException('NEWAPI_SESSION_OWNER_MISSING', 'NewAPI did not return an account identifier.');
    }
    if (cookie == null) {
      throw const RemoteApiException('NEWAPI_SESSION_COOKIE_MISSING', 'NewAPI did not return a refresh cookie.');
    }
    return StudioNewApiSession(
      'newapi:${studioNewApiOrigin.origin}:$id',
      access,
      cookie,
      expires is int && expires > 0
          ? DateTime.fromMillisecondsSinceEpoch(expires * 1000)
          : DateTime.now().add(const Duration(minutes: 5)),
    );
  }

  static bool validRefreshCookie(String value) => RegExp(r'^[A-Za-z0-9._~%+-]{1,2048}$').hasMatch(value);

  static String? _refreshCookie(String? headers) {
    if (headers == null) return null;
    // package:http joins Set-Cookie fields with commas, which also occur in
    // Expires. Match only cookie names at the start of a field.
    String? refresh;
    for (final match in RegExp(r'(?:^|,)\s*new_api_refresh=([^;,]*)').allMatches(headers)) {
      var value = match[1]!.trim();
      if (value.length >= 2 && value.startsWith('"') && value.endsWith('"')) {
        value = value.substring(1, value.length - 1);
      }
      refresh = validRefreshCookie(value) ? value : null;
    }
    return refresh;
  }

  Future<StudioAccountProfile> profile(String access, String identity) async {
    final user = _object(await _request('/api/user/self', bearer: access));
    final id = user?['id'];
    if (id is! int || identity != 'newapi:${studioNewApiOrigin.origin}:$id') {
      throw const RemoteApiException('NEWAPI_AUTH_FAILED', 'Unexpected NewAPI account.');
    }
    final name = [
      user?['display_name'],
      user?['username'],
    ].whereType<String>().map((v) => v.trim()).where((v) => v.isNotEmpty).firstOrNull;
    return (
      name: name ?? '#$id',
      remaining: user?['quota'] as int?,
      used: user?['used_quota'] as int?,
      requests: user?['request_count'] as int?,
    );
  }

  Future<StudioUsagePage> usage(String access, int page) async {
    const size = 20;
    final result = _object(
      await _request('/api/log/self', query: {'p': '$page', 'page_size': '$size', 'type': '2'}, bearer: access),
    );
    final rows = result?['items'];
    if (rows is! List) throw _unavailable;
    return (
      items: [
        for (final row in rows)
          if (row case {'model_name': final String name, 'quota': final int quota, 'created_at': final int time})
            (model: name, units: quota, time: time),
      ],
      hasNext: result?['total'] is int ? page * size < (result!['total'] as int) : rows.length == size,
    );
  }

  Future<StudioKeyPage> keys(String access, int page) async {
    const size = 20;
    final result = _object(await _request('/api/token/', query: {'p': '$page', 'page_size': '$size'}, bearer: access));
    final items = result?['items'];
    if (items is! List) throw _unavailable;
    return (
      keys: [
        for (final item in items)
          if (item case {'id': final int id, 'name': final String name})
            (id: id, name: name, managed: name == _tokenName),
      ],
      hasNext: result?['total'] is int ? page * size < (result!['total'] as int) : items.length == size,
    );
  }

  Future<void> createKey(String access, String name, int quota) async {
    if (name.trim().isEmpty || name.trim() == _tokenName || quota <= 0) throw ArgumentError('Invalid API key settings');
    await _request(
      '/api/token/',
      bearer: access,
      body: {'name': name.trim(), 'remain_quota': quota, 'unlimited_quota': false, 'expired_time': -1},
    );
  }

  Future<void> deleteKey(String access, StudioKeyInfo key) async {
    if (key.managed || key.id <= 0) throw ArgumentError('Invalid API key');
    await _request('/api/token/${key.id}', method: 'DELETE', bearer: access);
  }

  Future<String> revealKey(String access, int id) async {
    final value = _object(await _request('/api/token/$id/key', bearer: access, body: const {}))?['key'];
    if (value is! String || value.contains('*') || !StudioModelSettings.validKey(value)) throw _unavailable;
    return value.startsWith('sk-') ? value : 'sk-$value';
  }

  /// Management calls use the signed-in session, never the model API key.
  Future<Object?> management(
    String access,
    String path, {
    String method = 'GET',
    Map<String, String>? query,
    Map<String, Object?>? body,
    bool envelope = false,
    String? securityProof,
    Duration timeout = const Duration(seconds: 30),
  }) {
    final uri = Uri.tryParse(path);
    if (uri == null ||
        uri.hasScheme ||
        uri.hasAuthority ||
        uri.hasQuery ||
        uri.hasFragment ||
        !path.startsWith('/api/') ||
        path.contains('..') ||
        !const {'GET', 'POST', 'PUT', 'PATCH', 'DELETE'}.contains(method)) {
      throw ArgumentError('Invalid management request');
    }
    return _request(
      path,
      bearer: access,
      method: method,
      query: query,
      body: body,
      management: true,
      securityProof: securityProof,
      envelope: envelope,
      timeout: timeout,
    );
  }

  Future<Object?> publicInformation(String path) {
    if (!const {'/api/status', '/api/notice', '/api/ratio_config'}.contains(path)) {
      throw ArgumentError('Invalid public information');
    }
    return _request(path, management: true);
  }

  Future<List<StudioModelGroup>> usableGroups(String access) async {
    final raw = _object(await _request('/api/user/self/groups', bearer: access));
    if (raw == null) throw _unavailable;
    return [
      for (final entry in raw.entries)
        if (entry.key.isNotEmpty && entry.value is Map)
          StudioModelGroup(
            entry.key,
            description: _object(entry.value)?['desc'] is String ? _object(entry.value)!['desc'] as String : '',
            ratio: _object(entry.value)?['ratio'] is num ? (_object(entry.value)!['ratio'] as num).toDouble() : null,
          ),
    ];
  }

  Future<StudioModelSettings> authorizeModel(
    String access, {
    required bool Function() current,
    String? selectedGroup,
  }) async {
    if (selectedGroup != null) {
      final allowed = await usableGroups(access);
      if (!current() || !allowed.any((group) => group.id == selectedGroup)) {
        throw const RemoteApiException('NEWAPI_GROUP_UNAVAILABLE', 'The group is no longer available.', status: 403);
      }
    }
    const preferred = [
      studioDefaultModel,
      'deepseek-v4.1-flash-1017',
      'deepseek-flash',
      'deepseek-v4-pro',
      'deepseek-chat',
    ];
    Future<List<String>> groupModels(String? group) async {
      if (!current()) throw _unavailable;
      final result = await _request('/api/user/models', query: {'group': ?group}, bearer: access);
      if (result is! List || !current()) throw _unavailable;
      return result.whereType<String>().toList();
    }

    Future<(String?, List<String>)> accountModels() async {
      final owner = _object(await _request('/api/user/self', bearer: access));
      final group = owner?['group'];
      final defaultGroup = group is String && group.isNotEmpty ? group : null;
      return (defaultGroup, await groupModels(defaultGroup));
    }

    bool validToken(Map token) =>
        token['name'] == _tokenName &&
        token['id'] is int &&
        (token['id'] as int) > 0 &&
        token['status'] == 1 &&
        token['model_limits_enabled'] == true &&
        token['model_limits'] is String;

    Future<Map?> findToken() async {
      final page = _object(
        await _request('/api/token/search', query: const {'keyword': _tokenName, 'page_size': '100'}, bearer: access),
      );
      final items = page?['items'];
      final total = page?['total'];
      if (items is! List || (total is num && total > items.length)) throw _unavailable;
      final named = items.whereType<Map>().where((item) => item['name'] == _tokenName).toList();
      if (named.isEmpty) return null;
      if (named.length == 1 && validToken(named.single)) return named.single;
      throw _unavailable;
    }

    final (metadata, (defaultGroup, defaultModels), found) = await (
      _modelMetadata(access),
      accountModels(),
      findToken(),
    ).wait;
    if (!current()) throw _unavailable;
    List<String> chatModels(List<String> ids) {
      final allowed = ids.where((id) => id.trim().isNotEmpty && id.length <= 128 && !id.contains(',')).where((id) {
        if (studioDecisionModels.contains(id)) return false;
        final entry = metadata[id];
        return entry == null || (entry.endpoints.isEmpty && entry.kind == StudioModelKind.other)
            ? _isDeepSeekChat(id)
            : entry.kind == StudioModelKind.chat && entry.endpoints.contains('openai');
      }).toSet();
      return [...preferred.where(allowed.remove), ...allowed.toList()..sort()];
    }

    final savedGroup = found?['group'];
    if (savedGroup != null && savedGroup is! String) throw _unavailable;
    // An owner may select a specific group for this managed token. Refresh
    // that group's catalog instead of rejecting it or resetting its choice.
    var tokenGroup = selectedGroup ?? savedGroup as String? ?? '';
    var groupIds = tokenGroup.isEmpty || tokenGroup == defaultGroup ? defaultModels : await groupModels(tokenGroup);
    var models = chatModels(groupIds);
    if (models.isEmpty && selectedGroup == null && found == null && defaultGroup != 'auto') {
      groupIds = await groupModels('auto');
      models = chatModels(groupIds);
      tokenGroup = 'auto';
    }
    bool matchesGroup(Map token) => (token['group'] ?? '') == tokenGroup;
    if (models.isEmpty || !current()) throw _unavailable;
    var token = found;
    final catalog = {
      for (final id in groupIds)
        if (id.isNotEmpty && id.length <= 128 && !id.contains(','))
          id: (metadata[id]?.kind == StudioModelKind.other && models.contains(id))
              ? StudioCatalogEntry(StudioModelKind.chat, metadata[id]!.description)
              : metadata[id] ??
                    StudioCatalogEntry.fromRelay(id, {
                      if (models.contains(id)) 'supported_endpoint_types': ['openai'],
                    }),
    };
    final speechIds = catalog.keys
        .where(
          (id) =>
              catalog[id]!.kind == StudioModelKind.asr ||
              catalog[id]!.kind == StudioModelKind.speech ||
              catalog[id]!.kind == StudioModelKind.realtime,
        )
        .toSet();
    final decisionIds = studioDecisionModels.where(groupIds.contains).toList();
    // The managed key also serves tools, not only the chat model picker.
    // Use the account's actual group catalog, including image/video/embedding
    // routes; the public pricing catalog alone never grants access.
    final limits = {...models, ...catalog.keys, ...decisionIds}.join(',');
    if (token == null) {
      await _request(
        '/api/token/',
        body: {
          'name': _tokenName,
          'expired_time': -1,
          'unlimited_quota': true,
          'model_limits_enabled': true,
          'model_limits': limits,
          'group': tokenGroup,
          'allow_user_quota_query': false,
        },
        bearer: access,
      );
      token = await findToken();
    } else if (token['model_limits'] != limits || !matchesGroup(token)) {
      // NewAPI's update replaces these fields. Preserve the existing
      // expiry, quota and network restrictions on this dedicated token.
      if (token['expired_time'] is! int || token['remain_quota'] is! int || token['unlimited_quota'] is! bool) {
        throw _unavailable;
      }
      final updated = _object(
        await _request(
          '/api/token/',
          method: 'PUT',
          body: {
            for (final field in const [
              'id',
              'name',
              'expired_time',
              'remain_quota',
              'unlimited_quota',
              'allow_ips',
              'group',
              'cross_group_retry',
              'allow_user_quota_query',
            ])
              if (token.containsKey(field)) field: token[field],
            'group': tokenGroup,
            'model_limits_enabled': true,
            'model_limits': limits,
          },
          bearer: access,
        ),
      );
      if (!current()) throw _unavailable;
      token = updated != null && validToken(updated) && updated['id'] == token['id'] ? updated : await findToken();
    }
    if (token == null || !matchesGroup(token) || !current()) throw _unavailable;
    final granted = (token['model_limits'] as String).split(',').map((id) => id.trim()).toSet();
    final synced = models.where(granted.contains).toList();
    if (synced.isEmpty) throw _unavailable;
    final secret = _object(await _request('/api/token/${token['id']}/key', body: const {}, bearer: access))?['key'];
    if (secret is! String || secret.contains('*') || !StudioModelSettings.validKey(secret)) throw _unavailable;
    final key = secret.startsWith('sk-') ? secret : 'sk-$secret';
    final allowedAudio = speechIds.where(granted.contains).toSet();
    var voiceCatalogSynced = true;
    // The pricing catalog can omit endpoint metadata supplied by /v1/models.
    final needsRoutes =
        [
          StudioModelKind.speech,
          StudioModelKind.asr,
        ].any((kind) => !allowedAudio.any((id) => catalog[id]!.kind == kind && catalog[id]!.hasCallRoute)) ||
        allowedAudio.any((id) => catalog[id]!.kind == StudioModelKind.realtime && !catalog[id]!.hasCallRoute);
    if (needsRoutes && current()) {
      try {
        final entries = await _request('/v1/models', bearer: key);
        if (entries is List) {
          for (final item in entries.whereType<Map>()) {
            final id = item['id'];
            if (id is! String || !granted.contains(id) || !catalog.containsKey(id) || catalog[id]!.hasCallRoute) {
              continue;
            }
            final scoped = StudioCatalogEntry.fromRelay(id, item);
            if (scoped.hasCallRoute) {
              allowedAudio.add(id);
              catalog[id] = StudioCatalogEntry(scoped.kind, catalog[id]!.description, endpoints: scoped.endpoints);
            }
          }
        }
      } on RemoteApiException {
        voiceCatalogSynced = false;
      }
    }
    String? choose(StudioModelKind kind, List<String> preferred) {
      final usable = allowedAudio.where((id) => catalog[id]!.kind == kind && catalog[id]!.hasCallRoute);
      return preferred.where(usable.contains).firstOrNull ?? usable.firstOrNull;
    }

    if (!current()) throw _unavailable;
    return StudioModelSettings(
      key: key,
      model: synced.first,
      models: synced,
      group: tokenGroup.isEmpty ? defaultGroup : tokenGroup,
      decisionModels: decisionIds.where(granted.contains).toList(),
      catalog: catalog,
      transcriptionModel: choose(StudioModelKind.asr, const ['FunAudioLLM/SenseVoiceSmall', 'whisper-1']),
      synthesisModel: choose(StudioModelKind.speech, const ['FunAudioLLM/CosyVoice2-0.5B', 'tts-1', 'gpt-4o-mini-tts']),
      realtimeModel: choose(StudioModelKind.realtime, const []),
      voiceCatalogSynced: voiceCatalogSynced,
      voiceCatalogVersion: 2,
      voiceCatalogSyncedAt: DateTime.now(),
    );
  }

  Future<Map<String, StudioCatalogEntry>> _modelMetadata(String access) async {
    try {
      final catalog = await _request('/api/pricing', bearer: access);
      return {
        if (catalog is List)
          for (final entry in catalog.whereType<Map>())
            if (entry['model_name'] case final String name) name: StudioCatalogEntry.fromRelay(name, entry),
      };
    } on RemoteApiException catch (error) {
      if (studioServerUnavailable(error) || error.code == 'RATE_LIMITED') rethrow;
      // A server without endpoint metadata can still advertise DeepSeek chat.
      return const {};
    }
  }

  static bool _isDeepSeekChat(String model) {
    final id = model.toLowerCase().split('/').last;
    return model == studioDefaultModel ||
        RegExp(r'^deepseek-(chat|coder|reasoner|flash|v[234]|r1)([.\w-]*)$').hasMatch(id) &&
            !RegExp(r'vision|embed|rerank|ocr').hasMatch(id);
  }

  Future<Object?> _request(
    String path, {
    Map<String, String>? query,
    Map<String, Object?>? body,
    String? bearer,
    String? method,
    String? refreshCookie,
    void Function(String)? onCookie,
    bool management = false,
    String? securityProof,
    bool envelope = false,
    Duration timeout = const Duration(seconds: 15),
  }) async {
    final url = studioNewApiOrigin.replace(path: path, queryParameters: query);
    if (!AppInfo.allowsServiceTransport(studioNewApiOrigin)) {
      throw const RemoteApiException('NEWAPI_UNAVAILABLE', 'NewAPI requires HTTPS.');
    }
    final stop = Completer<void>();
    final request = http.AbortableRequest(method ?? (body == null ? 'GET' : 'POST'), url, abortTrigger: stop.future)
      ..followRedirects = false
      ..headers['Accept'] = 'application/json';
    if (bearer != null) request.headers['Authorization'] = 'Bearer $bearer';
    if (securityProof != null) request.headers['X-Security-Proof'] = securityProof;
    if (refreshCookie != null) {
      if (!validRefreshCookie(refreshCookie)) {
        throw const RemoteApiException('NEWAPI_AUTH_FAILED', 'Invalid NewAPI refresh session.');
      }
      request.headers['Cookie'] = 'new_api_refresh=$refreshCookie';
      request.headers['Origin'] = studioNewApiOrigin.origin;
    }
    if (body != null) {
      request.headers['Content-Type'] = 'application/json';
      request.body = jsonEncode(body);
    }

    Future<Object?> read() async {
      final response = await _http.send(request);
      final status = response.statusCode;
      if (status == 429) {
        stop.complete();
        throw RemoteApiException(
          'RATE_LIMITED',
          'NewAPI rate limit.',
          status: status,
          retryable: true,
          retryAt: RemoteApiException.retryTime(response.headers['retry-after']),
        );
      }
      if (management && const {401, 403, 404, 405, 409, 422}.contains(status)) {
        stop.complete();
        throw RemoteApiException(
          switch (status) {
            401 => 'NEWAPI_AUTH_FAILED',
            403 => 'NEWAPI_PERMISSION_DENIED',
            404 || 405 => 'NEWAPI_FEATURE_UNAVAILABLE',
            409 => 'NEWAPI_OPERATION_CONFLICT',
            _ => 'NEWAPI_INVALID_FIELDS',
          },
          'NewAPI management request rejected.',
          status: status,
        );
      }
      if ((status < 200 || status >= 300) && status != 409) {
        stop.complete();
        if (bearer == null && (status == 401 || refreshCookie == null && status == 403)) {
          throw RemoteApiException('NEWAPI_AUTH_FAILED', 'NewAPI rejected the sign-in.', status: status);
        }
        throw RemoteApiException('NEWAPI_UNAVAILABLE', 'NewAPI request failed.', status: status);
      }
      final bytes = <int>[];
      await for (final chunk in response.stream) {
        if (bytes.length + chunk.length > 1024 * 1024) {
          stop.complete();
          throw const RemoteApiException('NEWAPI_UNAVAILABLE', 'NewAPI response exceeds the limit.');
        }
        bytes.addAll(chunk);
      }
      final Map<String, Object?>? decoded;
      try {
        decoded = _object(jsonDecode(utf8.decode(bytes)));
      } on FormatException {
        throw RemoteApiException('NEWAPI_INVALID_RESPONSE', 'NewAPI returned invalid JSON.', status: status);
      }
      if (status == 409) {
        if (decoded?['code'] == 'AUTH_SESSION_LIMIT') {
          throw const RemoteApiException('AUTH_SESSION_LIMIT', 'NewAPI active sign-in limit reached.', status: 409);
        }
        throw const RemoteApiException('NEWAPI_SIGN_IN_CONFLICT', 'NewAPI reported a sign-in conflict.', status: 409);
      }
      if (path == '/v1/models' && decoded?['data'] is List) return decoded!['data'];
      if (management &&
          decoded?['message'] == 'success' &&
          (path.startsWith('/api/subscription/') && path.endsWith('/pay') ||
              const {
                '/api/user/amount',
                '/api/user/pay',
                '/api/user/stripe/amount',
                '/api/user/stripe/pay',
                '/api/user/creem/pay',
                '/api/user/waffo/amount',
                '/api/user/waffo/pay',
                '/api/user/waffo-pancake/amount',
                '/api/user/waffo-pancake/pay',
              }.contains(path))) {
        return envelope || decoded!.containsKey('url') ? decoded : decoded['data'];
      }
      if (decoded == null || decoded['success'] is! bool) {
        throw RemoteApiException('NEWAPI_INVALID_RESPONSE', 'NewAPI response has no success status.', status: status);
      }
      if (decoded['success'] != true) {
        if (management) {
          throw RemoteApiException(
            decoded['code'] is String && RegExp(r'^[A-Z][A-Z0-9_]{1,80}$').hasMatch(decoded['code'] as String)
                ? decoded['code'] as String
                : 'NEWAPI_OPERATION_REJECTED',
            'NewAPI did not accept this operation.',
            status: status,
          );
        }
        if (refreshCookie != null && decoded['code'] != 'AUTH_UNAUTHORIZED') {
          throw RemoteApiException('NEWAPI_UNAVAILABLE', 'NewAPI could not renew this session.', status: status);
        }
        throw bearer == null
            ? RemoteApiException('NEWAPI_AUTH_FAILED', 'NewAPI rejected the sign-in.', status: status)
            : _unavailable;
      }
      final refresh = _refreshCookie(response.headers['set-cookie']);
      if (refresh != null) onCookie?.call(refresh);
      return envelope ? decoded : decoded['data'];
    }

    try {
      return await read().timeout(timeout);
    } on TimeoutException {
      if (!stop.isCompleted) stop.complete();
      throw const RemoteApiException('CONNECTION_FAILED', 'NewAPI request timed out.');
    } on http.ClientException {
      throw const RemoteApiException('CONNECTION_FAILED', 'NewAPI could not be reached.');
    } on SocketException {
      throw const RemoteApiException('CONNECTION_FAILED', 'NewAPI could not be reached.');
    } on HandshakeException {
      throw const RemoteApiException('CONNECTION_FAILED', 'Could not establish a secure NewAPI connection.');
    }
  }
}

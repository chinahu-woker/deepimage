import 'dart:convert';
import 'dart:io';

import 'package:dsh_remote/dsh_remote.dart';
import 'package:dsh_remote/src/transport/relay_transport.dart' show connectControlSocket;
import 'package:test/test.dart';

const _loginPath = '/api/v1/auth/newapi/login';
const _verifyPath = '/api/v1/auth/newapi/verify';
const _credentials = {'username': 'fixture-user', 'password': 'fixture-password'};
const _challenge = {'challengeId': 'verification-challenge', 'code': '123456'};

Future<RemoteServerApi> _serve(
  List<(String, Map<String, Object?>)> requests,
  (int, Object) Function(String, Map<String, Object?>) reply,
) async {
  final server = await HttpServer.bind(InternetAddress.loopbackIPv4, 0);
  final api = RemoteServerApi('http://127.0.0.1:${server.port}');
  addTearDown(() async {
    api.close();
    await server.close(force: true);
  });
  server.listen((request) async {
    final fields = Map<String, Object?>.from(jsonDecode(await utf8.decoder.bind(request).join()) as Map);
    final path = request.uri.path;
    requests.add((path, fields));
    final (status, body) = reply(path, fields);
    request.response
      ..statusCode = status
      ..headers.contentType = ContentType.json
      ..write(jsonEncode(body));
    await request.response.close();
  });
  return api;
}

Map<String, Object> _error(String code) => {
  'error': {'code': code, 'message': code},
};

void main() {
  test('a proxy error on the device list does not assert session expiry', () async {
    final server = await HttpServer.bind(InternetAddress.loopbackIPv4, 0);
    final api = RemoteServerApi('http://127.0.0.1:${server.port}');
    addTearDown(() async {
      api.close();
      await server.close(force: true);
    });
    server.listen((request) async {
      request.response
        ..statusCode = 403
        ..headers.contentType = ContentType.html
        ..write('<h1>Temporarily unavailable</h1>');
      await request.response.close();
    });
    await expectLater(
      api.listHosts('fixture-access-token'),
      throwsA(
        isA<RemoteApiException>()
            .having((e) => e.retryable, 'retryable', true)
            .having((e) => e.isAuthFailure, 'auth failure', false),
      ),
    );
  });

  test('the control socket does not follow an Upgrade redirect', () async {
    final server = await HttpServer.bind(InternetAddress.loopbackIPv4, 0);
    final client = HttpClient();
    addTearDown(() async {
      client.close(force: true);
      await server.close(force: true);
    });
    var redirected = false;
    server.listen((request) async {
      if (request.uri.path == '/redirect') {
        request.response
          ..statusCode = 302
          ..headers.set(HttpHeaders.locationHeader, '/unexpected');
      } else {
        redirected = true;
        request.response.statusCode = 500;
      }
      await request.response.close();
    });
    await expectLater(
      connectControlSocket(
        Uri.parse('ws://127.0.0.1:${server.port}/redirect'),
        const Duration(seconds: 2),
        httpClient: client,
      ),
      throwsA(isA<WebSocketException>().having((e) => e.httpStatusCode, 'HTTP status', 302)),
    );
    expect(redirected, isFalse);
  });

  for (final legacy in [false, true]) {
    test('sign-in and verification work with a ${legacy ? 'legacy' : 'current'} Relay', () async {
      final requests = <(String, Map<String, Object?>)>[];
      const challenge = {'requireVerification': true, 'challengeId': 'verification-challenge'};
      const login = {'token': 'fixture-account-token', 'account': 'fixture-user'};
      final api = await _serve(requests, (path, fields) {
        if (legacy && fields.containsKey('forCloud')) return (400, _error('INVALID_MESSAGE'));
        return (200, path == _loginPath ? challenge : login);
      });

      expect(await api.newApiLogin(' fixture-user ', 'fixture-password', forCloud: true), challenge);
      expect(await api.newApiVerify('verification-challenge', '123456', forCloud: true), login);
      expect(requests, hasLength(legacy ? 4 : 2));
      expect(requests.map((request) => request.$1), [
        _loginPath,
        if (legacy) _loginPath,
        _verifyPath,
        if (legacy) _verifyPath,
      ]);
      expect(requests.map((request) => request.$2), [
        {..._credentials, 'forCloud': true},
        if (legacy) _credentials,
        {..._challenge, 'forCloud': true},
        if (legacy) _challenge,
      ]);
    });
  }

  for (final legacy in [false, true]) {
    test('Studio requests a model grant on ${legacy ? 'legacy' : 'current'} Relay', () async {
      final requests = <(String, Map<String, Object?>)>[];
      const login = {'token': 'fixture-account-token', 'account': 'fixture-user'};
      const grant = {'model': 'fixture-model', 'key': 'fixture-model-key'};
      final api = await _serve(requests, (_, fields) {
        if (legacy && fields['forStudio'] == true) return (400, _error('INVALID_MESSAGE'));
        return (200, {...login, if (!legacy) 'studioModel': grant});
      });

      final expected = {...login, if (!legacy) 'studioModel': grant};
      expect(await api.newApiStudioLogin(' fixture-user ', 'fixture-password'), expected);
      expect(await api.newApiStudioVerify('verification-challenge', '123456'), expected);
      expect(requests.map((request) => request.$1), [
        _loginPath,
        if (legacy) _loginPath,
        _verifyPath,
        if (legacy) _verifyPath,
      ]);
      expect(requests.map((request) => request.$2), [
        {..._credentials, 'forStudio': true},
        if (legacy) _credentials,
        {..._challenge, 'forStudio': true},
        if (legacy) _challenge,
      ]);
    });
  }

  for (final (status, code, payload, forCloud) in [
    (401, 'NEWAPI_AUTH_FAILED', _error('NEWAPI_AUTH_FAILED'), true),
    (429, 'RATE_LIMITED', _error('RATE_LIMITED'), true),
    (400, 'INVALID_MESSAGE', 'unstructured proxy error', true),
    (400, 'INVALID_MESSAGE', _error('INVALID_MESSAGE'), false),
  ]) {
    test('HTTP $status ($payload, forCloud: $forCloud) does not trigger a retry', () async {
      final requests = <(String, Map<String, Object?>)>[];
      final api = await _serve(requests, (_, _) => (status, payload));

      await expectLater(
        api.newApiLogin('fixture-user', 'fixture-password', forCloud: forCloud),
        throwsA(isA<RemoteApiException>().having((error) => error.code, 'code', code)),
      );
      expect(requests, hasLength(1));
    });
  }
}

import 'dart:convert';
import 'dart:io';

import 'package:dsh_remote/dsh_remote.dart';
import 'package:test/test.dart';

void main() {
  test('approved QR pins the computer; changed keys and other servers are rejected', () async {
    final server = await HttpServer.bind(InternetAddress.loopbackIPv4, 0);
    final origin = 'http://127.0.0.1:${server.port}';
    final saved = MemorySecretStore();
    final key = base64Url.encode(List.filled(32, 1)).replaceAll('=', '');
    var currentKey = key;
    var approved = false;
    Map<String, Object?> host() => {'deviceId': 'pc-1', 'identityKey': currentKey, 'name': 'Computer', 'role': 'host', 'platform': 'darwin', 'membershipId': 'owner-1', 'online': true};
    server.listen((req) async {
      await req.drain<void>();
      final expires = DateTime.now().add(const Duration(hours: 1)).millisecondsSinceEpoch;
      final Object value;
      switch (req.uri.path) {
        case '/api/v1/devices/register':
          value = {'accessToken': 'test-device-access-token', 'refreshToken': 'test-device-refresh-token', 'accessTokenExpiresAt': expires, 'refreshTokenExpiresAt': expires};
        case '/api/v1/pairings/claim':
          value = {'id': 'pair-1', 'host': host(), 'approved': approved, 'expiresAt': expires};
        case '/api/v1/devices':
          value = {'items': [host()]};
        case '/api/v1/devices/pc-1':
          value = host();
        default:
          req.response.statusCode = 404;
          value = {};
      }
      req.response.headers.contentType = ContentType.json;
      req.response.write(jsonEncode(value));
      await req.response.close();
    });
    final account = RemoteAccount(secrets: saved, serverUrl: origin);
    addTearDown(() async { await account.close(); await server.close(force: true); });
    await account.authorizeAccountToken('short-lived-account-token', 'owner-1');
    String qr(String target, String identity) => Uri(scheme: 'deepoperation', host: 'pair', queryParameters: {'server': target, 'id': 'pair-1', 'code': 'one-use-code', 'host': 'pc-1', 'key': identity}).toString();
    await account.pairFromCode(qr(origin, key));
    expect((await account.listHosts()).single.trust, RemoteHostTrust.unpinned);
    approved = true;
    await account.pairFromCode(qr(origin, key));
    expect((await account.listHosts()).single.trust, RemoteHostTrust.pinned);
    currentKey = base64Url.encode(List.filled(32, 2)).replaceAll('=', '');
    expect((await account.listHosts()).single.trust, RemoteHostTrust.keyChanged);
    await expectLater(account.pairFromCode(qr(origin, currentKey)), throwsA(isA<RemoteConnectException>()));
    await expectLater(
      account.pairFromCode(qr('https://different.example', key)),
      throwsA(isA<RemoteConnectException>().having((error) => error.code, 'code', 'PAIRING_SERVER_MISMATCH')),
    );
    expect(saved.values.values.any((v) => v.contains('short-lived-account-token')), false);
  });
}

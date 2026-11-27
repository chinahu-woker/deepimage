import 'dart:convert';
import 'dart:math';
import 'dart:typed_data';

import 'package:dsh_remote/dsh_remote.dart' show RemoteApiException;
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:passkeys/authenticator.dart';
import 'package:passkeys/types.dart';
import 'package:pointycastle/asn1.dart';
import 'package:pointycastle/export.dart';

import '../../../newapi/account.dart';
import '../../../newapi/labels.dart';
import '../../../newapi/resources.dart';
import '../../../state/studio_account_state.dart';
import 'console_widgets.dart';

typedef SecurityOperation = ({String scope, Map<String, Object?> context});
SecurityOperation? securityOperation(String path, String method, Map<String, Object?> body) {
  if (method == 'GET') return null;
  final user = RegExp(r'^/api/user/(\d+)(?:/(reset_passkey|2fa))?$').firstMatch(path);
  if (user != null && method == 'DELETE') {
    return (
      scope: user[2] == 'reset_passkey'
          ? 'admin.user.passkey.reset'
          : user[2] == '2fa'
          ? 'admin.user.2fa.disable'
          : 'admin.user.delete',
      context: {'user_id': int.parse(user[1]!)},
    );
  }
  if (path == '/api/user/manage') {
    return (scope: 'admin.user.manage', context: {'user_id': body['id'], 'action': body['action']});
  }
  if (path == '/api/user/' &&
      method == 'PUT' &&
      ((body['password'] is String && (body['password'] as String).isNotEmpty) || body['admin_permissions'] != null)) {
    return (scope: 'admin.user.update', context: {'user_id': body['id']});
  }
  if (path == '/api/user/' && method == 'POST' && body['role'] is int && (body['role'] as int) >= 10) {
    return (scope: 'admin.user.create', context: {'role': body['role']});
  }
  if (path == '/api/user/access_tokens' && method == 'POST') {
    return (scope: 'access_token.generate', context: {'scopes': body['scopes'], 'expires_at': body['expires_at']});
  }
  final access = RegExp(r'^/api/user/access_tokens/(\d+|legacy)$').firstMatch(path);
  if (access != null) {
    if (method == 'DELETE') {
      return (
        scope: 'access_token.revoke',
        context: access[1] == 'legacy' ? {'legacy': true} : {'token_id': int.parse(access[1]!)},
      );
    }
    if (method == 'PATCH' && body.containsKey('scopes')) {
      return (scope: 'access_token.update', context: {'token_id': int.parse(access[1]!), 'scopes': body['scopes']});
    }
  }
  final channel = RegExp(r'^/api/channel/(\d+)/key$').firstMatch(path);
  if (channel != null) return (scope: 'channel.key.read', context: {'channel_id': int.parse(channel[1]!)});
  final ownBinding = RegExp(r'^/api/user/oauth/bindings/(\d+)$').firstMatch(path);
  if (ownBinding != null && method == 'DELETE') {
    return (scope: 'account.binding.unbind', context: {'provider_id': int.parse(ownBinding[1]!)});
  }
  final scopes = <String, String>{
    '/api/user/passkey/register/begin': 'passkey.register',
    '/api/user/passkey': 'passkey.delete',
    '/api/user/2fa/setup': '2fa.setup',
    '/api/user/2fa/disable': '2fa.disable',
    '/api/user/2fa/backup_codes': '2fa.backup_codes.regenerate',
  };
  if (scopes.containsKey(path)) return (scope: scopes[path]!, context: {});
  if (path == '/api/user/self' && method == 'DELETE') return (scope: 'account.delete', context: {});
  return null;
}

Future<Object?> consoleRequest(
  BuildContext context,
  WidgetRef ref,
  String owner,
  String path, {
  String method = 'GET',
  Map<String, Object?>? body,
  Map<String, String>? query,
  SecurityOperation? operation,
  Duration timeout = const Duration(seconds: 30),
}) async {
  final account = ref.read(studioAccountProvider.notifier);
  final verification = operation ?? securityOperation(path, method, body ?? {});
  String? proof;
  if (verification != null) {
    proof = await verifyOperation(context, ref, owner, verification);
    if (proof == null) throw const RemoteApiException('NEWAPI_CANCELLED', 'Verification cancelled.');
  }
  if (!context.mounted) throw StateError('Account changed');
  return account.withAccount(
    owner,
    (api, token) =>
        api.management(token, path, method: method, body: body, query: query, securityProof: proof, timeout: timeout),
  );
}

Future<String?> verifyOperation(BuildContext context, WidgetRef ref, String owner, SecurityOperation operation) async {
  final account = ref.read(studioAccountProvider.notifier);
  final requirements = newApiObject(
    await account.withAccount(
      owner,
      (api, token) => api.management(token, '/api/verify/methods', query: {'scope': operation.scope}),
    ),
  );
  if (!context.mounted) return null;
  final methods = (requirements['methods'] is List ? requirements['methods'] as List : const [])
      .whereType<Map>()
      .where((m) => m['available'] == true)
      .map((m) => '${m['method']}')
      .where((m) => const {'password', '2fa', 'passkey'}.contains(m))
      .toList();
  if (methods.isEmpty) {
    throw const RemoteApiException('NEWAPI_SECURITY_UNAVAILABLE', 'No supported verification method.');
  }
  final result = await consoleForm(
    context,
    owner: owner,
    title: newApiLabel('securityVerify'),
    target: newApiLabel(operation.scope),
    fields: [
      NewApiField('method', initial: methods.first, choices: {for (final m in methods) m: m}),
      const NewApiField('verification_value', type: NewApiFieldType.secret),
    ],
    submit: (fields) async {
      final method = fields['method'];
      if (method == 'passkey') {
        final begin = newApiObject(
          await account.withAccount(
            owner,
            (api, token) => api.management(
              token,
              '/api/user/passkey/verify/begin',
              method: 'POST',
              body: {'scope': operation.scope, 'context': operation.context},
            ),
          ),
        );
        final options = newApiObject(newApiObject(begin['options'])['publicKey'] ?? begin['options']);
        final response = await PasskeyAuthenticator(debugMode: false)
            .authenticate(AuthenticateRequestType.fromJson(Map<String, dynamic>.from(options)));
        return account.withAccount(
          owner,
          (api, token) => api.management(
            token,
            '/api/user/passkey/verify/finish',
            method: 'POST',
            body: {'flow_token': begin['flow_token'], 'credential': response.toJson()},
          ),
        );
      }
      final value = fields['verification_value'];
      if (value is! String || value.isEmpty) {
        throw const RemoteApiException('NEWAPI_INVALID_FIELDS', 'Verification value required.');
      }
      final payload = <String, Object?>{
        'scope': operation.scope,
        'context': operation.context,
        'method': method,
        if (method == '2fa') 'code': value,
      };
      if (method == 'password') {
        if (requirements['password_encryption_enabled'] == true) {
          final key = newApiObject(
            await account.withAccount(owner, (api, token) => api.management(token, '/api/user/login/encryption-key')),
          );
          payload.addAll(encryptVerificationPassword(value, key));
        } else {
          payload['password'] = value;
        }
      }
      return account.withAccount(
        owner,
        (api, token) => api.management(token, '/api/verify', method: 'POST', body: payload),
      );
    },
  );
  final token = newApiObject(result?.data)['proof_token'];
  return result?.completed == true && token is String ? token : null;
}

Map<String, Object?> encryptVerificationPassword(String password, Map<String, Object?> key) {
  final pem = key['public_key'];
  final id = key['kid'];
  if (pem is! String || id is! String) {
    throw const RemoteApiException('NEWAPI_INVALID_RESPONSE', 'Missing password encryption key.');
  }
  final der = base64Decode(pem.replaceAll(RegExp(r'-----[^-]+-----|\s'), '').trim());
  final outer = ASN1Parser(der).nextObject() as ASN1Sequence;
  final bits = outer.elements![1] as ASN1BitString;
  final rsa = ASN1Parser(Uint8List.fromList(bits.stringValues!)).nextObject() as ASN1Sequence;
  final publicKey = RSAPublicKey(
    (rsa.elements![0] as ASN1Integer).integer!,
    (rsa.elements![1] as ASN1Integer).integer!,
  );
  final source = Random.secure();
  Uint8List bytes(int n) => Uint8List.fromList(List.generate(n, (_) => source.nextInt(256)));
  final random = FortunaRandom()..seed(KeyParameter(bytes(32)));
  final cipher = OAEPEncoding.withSHA256(RSAEngine(), Uint8List.fromList(utf8.encode('password-v2')))
    ..init(true, ParametersWithRandom(PublicKeyParameter<RSAPublicKey>(publicKey), random));
  final aesKey = bytes(32), nonce = bytes(12);
  final gcm = GCMBlockCipher(AESEngine())
    ..init(true, AEADParameters(KeyParameter(aesKey), 128, nonce, Uint8List.fromList(utf8.encode('password-v2:$id'))));
  final wrapped = cipher.process(aesKey);
  final encrypted = gcm.process(Uint8List.fromList(utf8.encode(password)));
  return {
    'password_encrypted': 'v2.${base64Encode(wrapped)}.${base64Encode(nonce)}.${base64Encode(encrypted)}',
    'encryption_key_id': id,
  };
}

import 'dart:convert';

import 'package:crypto/crypto.dart';

import '../remote/secret_store.dart';

String studioWorkspaceDigest(String scope) => sha256.convert(utf8.encode(scope)).toString();

/// Call under the workspace queue: only the original account may migrate the
/// previously device-wide credentials and view preferences.
Future<bool> ownsLegacyStudioWorkspace(SecretStore store, String scope) async {
  const key = 'studio.local.workspace-owner';
  var owner = await store.read(key);
  if (owner == null) {
    await store.write(key, scope);
    owner = scope;
  }
  final account = (jsonDecode(scope) as List)[1];
  if (owner == scope || owner == account) return true;
  try {
    return (jsonDecode(owner) as List)[1] == account;
  } catch (_) {
    return false;
  }
}

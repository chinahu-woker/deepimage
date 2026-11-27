import 'dart:convert';

import 'package:dsh_remote/dsh_remote.dart' show RemoteApiException;
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../newapi/account.dart';
import '../../../newapi/resources.dart';
import '../../../newapi/labels.dart';
import 'console_widgets.dart';
import 'security_verification.dart';

Future<Object?> consoleResourceMutation(
  BuildContext context,
  WidgetRef ref,
  String owner,
  NewApiResource spec,
  Map<String, Object?> values, {
  required String method,
  Map<String, Object?>? baseline,
  bool sensitive = true,
}) async {
  if (spec.key == 'deployments' && method == 'POST') {
    final quote = await consoleRequest(
      context,
      ref,
      owner,
      '/api/deployments/price-estimation',
      method: 'POST',
      body: {
        for (final key in const ['location_ids', 'hardware_id', 'gpus_per_container', 'duration_hours'])
          key: values[key],
        'replica_count': newApiObject(values['container_config'])['replica_count'] ?? 1,
        'currency': 'USD',
      },
    );
    if (!context.mounted) throw StateError('Account changed');
    final result = await consoleForm(
      context,
      owner: owner,
      title: newApiLabel('confirmDeployment'),
      target:
          '${values['resource_private_name']}\n${newApiLabel('paymentQuote')}: ${const JsonEncoder.withIndent('  ').convert(quote)}',
      submit: (_) =>
          consoleRequest(context, ref, owner, spec.path, method: 'POST', body: spec.payload(values, create: true)),
    );
    if (result?.completed != true) throw const RemoteApiException('NEWAPI_CANCELLED', 'Deployment cancelled.');
    return result?.data;
  }
  if (spec.key == 'requestPlugins') {
    final latest = newApiObject(await consoleRequest(context, ref, owner, spec.path));
    final rows = NewApiRows.parse(latest, listKey: 'instances').items;
    final id = values['id'] ?? baseline?['id'];
    final found = rows.where((r) => r['id'] == id).firstOrNull;
    if (method == 'POST' && found != null ||
        method != 'POST' && (found == null || jsonEncode(found) != jsonEncode(baseline))) {
      throw const RemoteApiException('NEWAPI_OPERATION_CONFLICT', 'Plugin instances changed.', status: 409);
    }
    final next = [
      for (final r in rows)
        if (r['id'] != id) r,
    ];
    if (method != 'DELETE') next.add({...?found, ...values});
    if (!context.mounted) throw StateError('Account changed');
    return consoleRequest(context, ref, owner, spec.path, method: 'PUT', body: {'instances': next});
  }
  return consoleRequest(
    context,
    ref,
    owner,
    method == 'POST' ? spec.path : spec.target(values, update: method != 'DELETE'),
    method: method,
    body: method == 'DELETE' ? null : spec.payload(values, create: method == 'POST', sensitive: sensitive),
  );
}

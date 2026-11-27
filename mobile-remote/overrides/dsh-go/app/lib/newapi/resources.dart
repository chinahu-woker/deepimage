import 'account.dart';

enum NewApiFieldType { text, multiline, integer, decimal, toggle, secret, json, jsonText }

class NewApiField {
  const NewApiField(
    this.key, {
    this.type = NewApiFieldType.text,
    this.required = false,
    this.initial,
    this.choices = const {},
    this.minimum,
    this.createOnly = false,
    this.label,
  });
  final String key;
  final String? label;
  final NewApiFieldType type;
  final bool required, createOnly;
  final Object? initial;
  final Map<Object, String> choices;
  final num? minimum;
}

class NewApiAction {
  const NewApiAction(
    this.key,
    this.path, {
    this.method = 'POST',
    this.fields = const [],
    this.body = const {},
    this.query = const {},
    this.record = true,
    this.selected = false,
    this.danger = false,
    this.minimumRole = 1,
    this.resource,
    this.permission = 'write',
    this.resultTitle,
  });
  final String key, path, method, permission;
  final String? resource, resultTitle;
  final List<NewApiField> fields;
  final Map<String, Object?> body;
  final Map<String, String> query;
  final bool record, selected, danger;
  final int minimumRole;
  String resolved(Map<String, Object?> row) => path.replaceAllMapped(RegExp(r'\{([a-z_]+)\}'), (m) {
    final value = row[m[1]];
    if (value == null || '$value'.isEmpty) throw ArgumentError('Missing operation target');
    return Uri.encodeComponent('$value');
  });
}

class NewApiResource {
  const NewApiResource(
    this.key,
    this.path, {
    this.minimumRole = 1,
    this.searchKey = 'keyword',
    this.permissionResource,
    this.fields = const [],
    this.searchPath,
    this.canCreate = false,
    this.canEdit = false,
    this.canDelete = false,
    this.idKey = 'id',
    this.detailPath,
    this.updatePath,
    this.updateMethod = 'PUT',
    this.listKey,
    this.wrapper,
    this.query = const {},
    this.actions = const [],
    this.writePermission = 'write',
    this.deletePermission = 'write',
    this.createPermission = 'write',
  });
  final String key, path, idKey, updateMethod, writePermission, deletePermission, createPermission, searchKey;
  final String? permissionResource, searchPath, detailPath, updatePath, listKey, wrapper;
  final int minimumRole;
  final List<NewApiField> fields;
  final Map<String, String> query;
  final List<NewApiAction> actions;
  final bool canCreate, canEdit, canDelete;
  bool allowed(NewApiIdentity identity, [String action = 'read']) =>
      identity.allows(minimumRole: minimumRole, resource: permissionResource, action: action);
  String target(Map<String, Object?> row, {bool update = false}) {
    final value = row[idKey];
    if (value == null || '$value'.isEmpty) throw ArgumentError('Missing record identifier');
    final template = update ? updatePath : detailPath;
    return template?.replaceAll('{id}', Uri.encodeComponent('$value')) ??
        '${path.replaceFirst(RegExp(r'/$'), '')}/${Uri.encodeComponent('$value')}';
  }

  Map<String, Object?> payload(Map<String, Object?> row, {required bool create, bool sensitive = true}) {
    final clean = {...row};
    if (key == 'channels' && !create) clean.remove('status');
    if (key == 'channels' && !sensitive) clean.removeWhere((k, v) => newApiChannelSensitiveFields.contains(k));
    for (final key in const ['password', 'key', 'client_secret', 'secret', 'access_token', 'refresh_token']) {
      final value = clean[key];
      if (value == null || value == '' || value is String && value.contains('***')) clean.remove(key);
    }
    if (key == 'models' || key == 'users') {
      clean.removeWhere((k, v) => !{'id', ...fields.map((f) => f.key)}.contains(k));
    }
    if (create && key != 'requestPlugins') clean.remove('id');
    if (key == 'users') clean.remove('admin_permissions');
    if (key == 'channels' && create) return {'mode': 'single', 'channel': clean};
    return wrapper == null || wrapper == 'subscription' ? clean : {wrapper!: clean};
  }
}

const newApiChannelSensitiveFields = {
  'type',
  'key',
  'base_url',
  'openai_organization',
  'setting',
  'settings',
  'param_override',
  'header_override',
  'other',
};

const _name = NewApiField('name', required: true);
const _status = NewApiField(
  'status',
  type: NewApiFieldType.integer,
  initial: 1,
  choices: {1: 'enabled', 2: 'disabled'},
);
const _description = NewApiField('description', type: NewApiFieldType.multiline);
const _group = NewApiField('group', initial: 'default');

const newApiResources = <NewApiResource>[
  NewApiResource(
    'tokens',
    '/api/token/',
    searchPath: '/api/token/search',
    canCreate: true,
    canEdit: true,
    canDelete: true,
    updatePath: '/api/token/',
    fields: [
      _name,
      _status,
      NewApiField('remain_quota', type: NewApiFieldType.integer, initial: 0, minimum: 0),
      NewApiField('unlimited_quota', type: NewApiFieldType.toggle, initial: false),
      NewApiField('expired_time', type: NewApiFieldType.integer, initial: -1),
      _group,
      NewApiField('model_limits_enabled', type: NewApiFieldType.toggle, initial: false),
      NewApiField('model_limits', type: NewApiFieldType.multiline),
      NewApiField('allow_ips', type: NewApiFieldType.multiline),
      NewApiField('allow_user_quota_query', type: NewApiFieldType.toggle, initial: true),
      NewApiField('cross_group_retry', type: NewApiFieldType.toggle, initial: false),
      NewApiField('auto_groups', type: NewApiFieldType.json, initial: <String>[]),
    ],
    actions: [
      NewApiAction('reveal', '/api/token/{id}/key'),
      NewApiAction('batchDelete', '/api/token/batch', record: false, selected: true, danger: true),
    ],
  ),
  NewApiResource(
    'accessTokens',
    '/api/user/access_tokens',
    canCreate: true,
    canEdit: true,
    canDelete: true,
    updateMethod: 'PATCH',
    fields: [
      _name,
      NewApiField('expires_at', type: NewApiFieldType.integer, initial: 0),
      NewApiField('scopes', type: NewApiFieldType.json, initial: <String>[], required: true),
    ],
    actions: [
      NewApiAction('scopes', '/api/user/access_tokens/catalog', method: 'GET', record: false, permission: 'read'),
    ],
  ),
  NewApiResource(
    'sessions',
    '/api/user/sessions',
    idKey: 'sid',
    canDelete: true,
    actions: [NewApiAction('revokeOthers', '/api/user/sessions/revoke-others', record: false, danger: true)],
  ),
  NewApiResource('myLogs', '/api/log/self', searchKey: 'model_name', query: {'type': '0'}),
  NewApiResource('myAudit', '/api/audit/self'),
  NewApiResource('myTasks', '/api/task/self', idKey: 'task_id'),
  NewApiResource('myMidjourney', '/api/mj/self', idKey: 'mj_id'),
  NewApiResource('myTopups', '/api/user/topup/self'),
  NewApiResource('oauthBindings', '/api/user/oauth/bindings', idKey: 'provider_id', canDelete: true),
  NewApiResource(
    'users',
    '/api/user/',
    minimumRole: 10,
    searchPath: '/api/user/search',
    canCreate: true,
    canEdit: true,
    canDelete: true,
    updatePath: '/api/user/',
    fields: [
      NewApiField('username', required: true),
      NewApiField(
        'role',
        type: NewApiFieldType.integer,
        initial: 1,
        createOnly: true,
        choices: {1: 'user', 10: 'administrator'},
      ),
      NewApiField('display_name'),
      NewApiField('email'),
      NewApiField('password', type: NewApiFieldType.secret),
      _group,
      NewApiField('quota', type: NewApiFieldType.integer, initial: 0, minimum: 0),
      NewApiField('remark', type: NewApiFieldType.multiline),
    ],
    actions: [
      NewApiAction('enable', '/api/user/manage', body: {'action': 'enable'}),
      NewApiAction('disable', '/api/user/manage', body: {'action': 'disable'}, danger: true),
      NewApiAction('promote', '/api/user/manage', body: {'action': 'promote'}, minimumRole: 100),
      NewApiAction('demote', '/api/user/manage', body: {'action': 'demote'}, minimumRole: 100, danger: true),
      NewApiAction('resetPasskey', '/api/user/{id}/reset_passkey', method: 'DELETE', danger: true),
      NewApiAction('disable2fa', '/api/user/{id}/2fa', method: 'DELETE', danger: true),
      NewApiAction(
        'userSubscriptions',
        '/api/subscription/admin/users/{id}/subscriptions',
        method: 'GET',
        permission: 'read',
      ),
      NewApiAction(
        'bindSubscription',
        '/api/subscription/admin/bind',
        fields: [NewApiField('plan_id', type: NewApiFieldType.integer, required: true)],
      ),
      NewApiAction('userOAuth', '/api/user/{id}/oauth/bindings', method: 'GET', permission: 'read'),
    ],
  ),
  NewApiResource(
    'channels',
    '/api/channel/',
    minimumRole: 10,
    permissionResource: 'channel',
    searchPath: '/api/channel/search',
    canCreate: true,
    canEdit: true,
    canDelete: true,
    updatePath: '/api/channel/',
    createPermission: 'sensitive_write',
    deletePermission: 'sensitive_write',
    fields: [
      _name,
      NewApiField(
        'type',
        type: NewApiFieldType.integer,
        initial: 1,
        required: true,
        choices: {
          1: 'OpenAI',
          2: 'Midjourney',
          3: 'Azure',
          4: 'Ollama',
          5: 'MidjourneyPlus',
          6: 'OpenAIMax',
          7: 'OhMyGPT',
          8: 'Custom',
          9: 'AILS',
          10: 'AIProxy',
          11: 'PaLM',
          12: 'API2GPT',
          13: 'AIGC2D',
          14: 'Anthropic',
          15: 'Baidu',
          16: 'Zhipu',
          17: 'Ali',
          18: 'Xunfei',
          19: '360',
          20: 'OpenRouter',
          21: 'AIProxyLibrary',
          22: 'FastGPT',
          23: 'Tencent',
          24: 'Gemini',
          25: 'Moonshot',
          26: 'Zhipu_v4',
          27: 'Perplexity',
          31: 'LingYiWanWu',
          33: 'Aws',
          34: 'Cohere',
          35: 'MiniMax',
          36: 'SunoAPI',
          37: 'Dify',
          38: 'Jina',
          40: 'SiliconFlow',
          41: 'VertexAi',
          42: 'Mistral',
          43: 'DeepSeek',
          44: 'MokaAI',
          45: 'VolcEngine',
          46: 'BaiduV2',
          47: 'Xinference',
          48: 'Xai',
          49: 'Coze',
          50: 'Kling',
          51: 'Jimeng',
          52: 'Vidu',
          53: 'Submodel',
          54: 'DoubaoVideo',
          55: 'Sora',
          56: 'Replicate',
          57: 'Codex',
          58: 'AdvancedCustom',
          59: 'Sub2API',
          60: 'NewAPI',
          61: 'TaskPlugin',
          62: 'VLLM',
          63: 'SGLang',
        },
      ),
      NewApiField(
        'status',
        type: NewApiFieldType.integer,
        initial: 1,
        choices: {1: 'enabled', 2: 'disabled'},
        createOnly: true,
      ),
      NewApiField('base_url'),
      NewApiField('key', type: NewApiFieldType.secret),
      _group,
      NewApiField('models', label: 'modelsField', type: NewApiFieldType.multiline, required: true),
      NewApiField('test_model'),
      NewApiField('priority', type: NewApiFieldType.integer, initial: 0),
      NewApiField('weight', type: NewApiFieldType.integer, initial: 1, minimum: 0),
      NewApiField('tag'),
      NewApiField('auto_ban', type: NewApiFieldType.integer, initial: 1, choices: {0: 'disabled', 1: 'enabled'}),
      NewApiField('openai_organization'),
      NewApiField('model_mapping', type: NewApiFieldType.jsonText),
      NewApiField('status_code_mapping', type: NewApiFieldType.jsonText),
      NewApiField('setting', type: NewApiFieldType.jsonText),
      NewApiField('settings', type: NewApiFieldType.jsonText),
      NewApiField('param_override', type: NewApiFieldType.jsonText),
      NewApiField('header_override', type: NewApiFieldType.jsonText),
      NewApiField('other', type: NewApiFieldType.multiline),
      NewApiField('remark', type: NewApiFieldType.multiline),
    ],
    actions: [
      NewApiAction('channelKey', '/api/channel/{id}/key', minimumRole: 100, permission: 'secret_view'),
      NewApiAction(
        'test',
        '/api/channel/test/{id}',
        method: 'GET',
        permission: 'operate',
        fields: [NewApiField('model')],
      ),
      NewApiAction('balance', '/api/channel/update_balance/{id}', method: 'GET', permission: 'operate'),
      NewApiAction('upstreamModels', '/api/channel/fetch_models/{id}', method: 'GET', permission: 'operate'),
      NewApiAction('detectModels', '/api/channel/upstream_updates/detect', permission: 'operate'),
      NewApiAction(
        'applyModels',
        '/api/channel/upstream_updates/apply',
        permission: 'write',
        fields: [
          NewApiField('add_models', type: NewApiFieldType.json, initial: <String>[]),
          NewApiField('remove_models', type: NewApiFieldType.json, initial: <String>[]),
          NewApiField('ignore_models', type: NewApiFieldType.json, initial: <String>[]),
        ],
      ),
      NewApiAction('copy', '/api/channel/copy/{id}', permission: 'sensitive_write'),
      NewApiAction('enable', '/api/channel/{id}/status', body: {'status': 1}, permission: 'operate'),
      NewApiAction('disable', '/api/channel/{id}/status', body: {'status': 2}, permission: 'operate', danger: true),
      NewApiAction(
        'multiKeys',
        '/api/channel/multi_key/manage',
        fields: [
          NewApiField(
            'action',
            initial: 'get_key_status',
            choices: {
              'get_key_status': 'view',
              'enable_all_keys': 'enable',
              'disable_all_keys': 'disable',
              'enable_key': 'enableKey',
              'disable_key': 'disableKey',
              'delete_key': 'deleteKey',
            },
          ),
          NewApiField('key_index', type: NewApiFieldType.integer, initial: 0),
        ],
        permission: 'operate',
      ),
      NewApiAction('testAll', '/api/channel/test', method: 'GET', record: false, permission: 'operate'),
      NewApiAction('balanceAll', '/api/channel/update_balance', method: 'GET', record: false, permission: 'operate'),
      NewApiAction('detectAllModels', '/api/channel/upstream_updates/detect_all', record: false, permission: 'operate'),
      NewApiAction('applyAllModels', '/api/channel/upstream_updates/apply_all', record: false),
      NewApiAction('repairAbilities', '/api/channel/fix', record: false, permission: 'operate'),
      NewApiAction(
        'batchTag',
        '/api/channel/batch/tag',
        record: false,
        selected: true,
        fields: [NewApiField('tag', required: true)],
      ),
      NewApiAction(
        'batchStatus',
        '/api/channel/status/batch',
        record: false,
        selected: true,
        permission: 'operate',
        fields: [_status],
      ),
      NewApiAction(
        'batchDelete',
        '/api/channel/batch',
        record: false,
        selected: true,
        permission: 'sensitive_write',
        danger: true,
      ),
      NewApiAction(
        'deleteDisabled',
        '/api/channel/disabled',
        method: 'DELETE',
        record: false,
        permission: 'sensitive_write',
        danger: true,
      ),
    ],
  ),
  NewApiResource(
    'models',
    '/api/models/',
    minimumRole: 10,
    searchPath: '/api/models/search',
    canCreate: true,
    canEdit: true,
    canDelete: true,
    updatePath: '/api/models/',
    fields: [
      NewApiField('model_name', required: true),
      _description,
      NewApiField('icon'),
      NewApiField('tags'),
      NewApiField('vendor_id', type: NewApiFieldType.integer, initial: 0),
      NewApiField('status', type: NewApiFieldType.integer, initial: 1, choices: {0: 'disabled', 1: 'enabled'}),
      NewApiField('name_rule', type: NewApiFieldType.integer, initial: 0),
      NewApiField('endpoints', type: NewApiFieldType.jsonText),
      NewApiField('sync_official', type: NewApiFieldType.integer, initial: 0),
    ],
    actions: [
      NewApiAction('missingModels', '/api/models/missing', method: 'GET', record: false, permission: 'read'),
      NewApiAction(
        'syncPreview',
        '/api/models/sync_upstream/preview',
        method: 'GET',
        record: false,
        permission: 'read',
      ),
      NewApiAction('syncModels', '/api/models/sync_upstream', record: false),
      NewApiAction('batchDelete', '/api/models/delete', record: false, selected: true, danger: true),
    ],
  ),
  NewApiResource(
    'vendors',
    '/api/vendors/',
    minimumRole: 10,
    searchPath: '/api/vendors/search',
    canCreate: true,
    canEdit: true,
    canDelete: true,
    updatePath: '/api/vendors/',
    fields: [_name, _description, NewApiField('icon'), _status],
  ),
  NewApiResource(
    'redemptions',
    '/api/redemption/',
    minimumRole: 10,
    searchPath: '/api/redemption/search',
    canCreate: true,
    canEdit: true,
    canDelete: true,
    updatePath: '/api/redemption/',
    fields: [
      _name,
      _status,
      NewApiField('quota', type: NewApiFieldType.integer, initial: 0, minimum: 0),
      NewApiField('count', type: NewApiFieldType.integer, initial: 1, minimum: 1, createOnly: true),
      NewApiField('expired_time', type: NewApiFieldType.integer, initial: 0),
    ],
    actions: [
      NewApiAction('batchDelete', '/api/redemption/batch', record: false, selected: true, danger: true),
      NewApiAction('deleteInvalid', '/api/redemption/invalid', method: 'DELETE', record: false, danger: true),
    ],
  ),
  NewApiResource('groups', '/api/group/', minimumRole: 10),
  NewApiResource(
    'prefillGroups',
    '/api/prefill_group/',
    minimumRole: 10,
    canCreate: true,
    canEdit: true,
    canDelete: true,
    updatePath: '/api/prefill_group/',
    fields: [
      _name,
      NewApiField('description', type: NewApiFieldType.multiline),
      NewApiField('type', required: true),
      NewApiField('items', type: NewApiFieldType.json, initial: <String>[], required: true),
    ],
  ),
  NewApiResource(
    'subscriptions',
    '/api/subscription/admin/plans',
    minimumRole: 10,
    wrapper: 'plan',
    canCreate: true,
    canEdit: true,
    fields: [
      NewApiField('title', required: true),
      NewApiField('subtitle'),
      NewApiField('price_amount', type: NewApiFieldType.decimal, initial: 0, minimum: 0),
      NewApiField('currency', initial: 'USD'),
      NewApiField(
        'duration_unit',
        initial: 'month',
        choices: {'hour': 'hour', 'day': 'day', 'month': 'month', 'year': 'year', 'custom': 'custom'},
      ),
      NewApiField('duration_value', type: NewApiFieldType.integer, initial: 1, minimum: 1),
      NewApiField('custom_seconds', type: NewApiFieldType.integer, initial: 0),
      NewApiField('enabled', type: NewApiFieldType.toggle, initial: true),
      NewApiField('sort_order', type: NewApiFieldType.integer, initial: 0),
      NewApiField('total_amount', type: NewApiFieldType.integer, initial: 0, minimum: 0),
      NewApiField(
        'quota_reset_period',
        initial: 'never',
        choices: {'never': 'never', 'daily': 'daily', 'weekly': 'weekly', 'monthly': 'monthly', 'custom': 'custom'},
      ),
      NewApiField('quota_reset_custom_seconds', type: NewApiFieldType.integer, initial: 0),
      NewApiField('max_purchase_per_user', type: NewApiFieldType.integer, initial: 0),
      NewApiField('upgrade_group'),
      NewApiField('downgrade_group'),
      NewApiField('allow_balance_pay', type: NewApiFieldType.toggle, initial: true),
      NewApiField('allow_wallet_overflow', type: NewApiFieldType.toggle, initial: true),
      NewApiField('stripe_price_id'),
      NewApiField('creem_product_id'),
      NewApiField('waffo_pancake_product_id'),
    ],
    actions: [
      NewApiAction('enable', '/api/subscription/admin/plans/{id}', method: 'PATCH', body: {'enabled': true}),
      NewApiAction(
        'disable',
        '/api/subscription/admin/plans/{id}',
        method: 'PATCH',
        body: {'enabled': false},
        danger: true,
      ),
      NewApiAction('resetPlan', '/api/subscription/admin/plans/{id}/subscriptions/reset', danger: true),
    ],
  ),
  NewApiResource('logs', '/api/log/', minimumRole: 10, searchKey: 'model_name', query: {'type': '0'}),
  NewApiResource('audit', '/api/audit', minimumRole: 10, permissionResource: 'audit'),
  NewApiResource('tasks', '/api/task', minimumRole: 10, idKey: 'task_id'),
  NewApiResource(
    'topups',
    '/api/user/topup',
    minimumRole: 10,
    actions: [NewApiAction('completeTopup', '/api/user/topup/complete', danger: true)],
  ),
  NewApiResource(
    'oauthProviders',
    '/api/custom-oauth-provider/',
    minimumRole: 100,
    canCreate: true,
    canEdit: true,
    canDelete: true,
    fields: [
      _name,
      NewApiField('provider_key', required: true, createOnly: true),
      NewApiField('client_id', required: true),
      NewApiField('client_secret', type: NewApiFieldType.secret),
      NewApiField('authorization_endpoint', required: true),
      NewApiField('token_endpoint', required: true),
      NewApiField('user_info_endpoint'),
      NewApiField('scopes', initial: 'openid profile email'),
      NewApiField('enabled', type: NewApiFieldType.toggle, initial: true),
      NewApiField('icon'),
    ],
  ),
  NewApiResource(
    'taskPlugins',
    '/api/plugin/task',
    minimumRole: 100,
    idKey: 'key',
    canCreate: true,
    fields: [
      NewApiField('source', type: NewApiFieldType.multiline, required: true),
      NewApiField('enabled', type: NewApiFieldType.toggle, initial: true),
      NewApiField('remark', type: NewApiFieldType.multiline),
    ],
    actions: [
      NewApiAction('versions', '/api/plugin/task/{key}/versions', method: 'GET', permission: 'read'),
      NewApiAction('activate', '/api/plugin/task/{key}/activate', fields: [NewApiField('version', required: true)]),
      NewApiAction(
        'pluginStatus',
        '/api/plugin/task/{key}/status',
        fields: [NewApiField('enabled', type: NewApiFieldType.toggle, initial: true)],
      ),
      NewApiAction(
        'dryRun',
        '/api/plugin/task/{key}/dryrun',
        fields: [NewApiField('input', type: NewApiFieldType.json, initial: <String, Object?>{})],
      ),
      NewApiAction(
        'deleteVersion',
        '/api/plugin/task/{key}/versions/{version}',
        method: 'DELETE',
        danger: true,
        fields: [NewApiField('version', required: true)],
      ),
      NewApiAction(
        'pluginRuntime',
        '/api/plugin/task/runtime/status',
        method: 'GET',
        record: false,
        permission: 'read',
      ),
      NewApiAction(
        'pluginSources',
        '/api/plugin/task/marketplace/sources',
        method: 'GET',
        record: false,
        permission: 'read',
      ),
    ],
  ),
  NewApiResource(
    'requestPlugins',
    '/api/request_plugin/instances',
    minimumRole: 100,
    listKey: 'instances',
    canCreate: true,
    canEdit: true,
    canDelete: true,
    fields: [
      NewApiField('id', required: true, createOnly: true),
      _name,
      NewApiField('plugin', required: true),
      NewApiField('enabled', type: NewApiFieldType.toggle, initial: true),
      NewApiField('global', type: NewApiFieldType.toggle, initial: false),
      NewApiField('groups', type: NewApiFieldType.json, initial: <String>[]),
      NewApiField('models', label: 'modelsField', type: NewApiFieldType.json, initial: <String>[]),
      NewApiField('config', type: NewApiFieldType.json, initial: <String, Object?>{}),
    ],
    actions: [
      NewApiAction(
        'dryRun',
        '/api/request_plugin/dry_run',
        fields: [
          NewApiField('format', required: true, initial: 'openai'),
          NewApiField('path', initial: '/v1/chat/completions'),
          NewApiField('model', required: true),
          NewApiField('group', initial: 'default'),
          NewApiField(
            'body',
            type: NewApiFieldType.json,
            required: true,
            initial: <String, Object?>{'messages': <Object?>[]},
          ),
        ],
      ),
    ],
  ),
  NewApiResource(
    'deployments',
    '/api/deployments/',
    minimumRole: 10,
    searchPath: '/api/deployments/search',
    canCreate: true,
    canEdit: false,
    canDelete: true,
    fields: [
      NewApiField('resource_private_name', required: true),
      NewApiField('duration_hours', type: NewApiFieldType.integer, initial: 1, minimum: 1),
      NewApiField('gpus_per_container', type: NewApiFieldType.integer, initial: 1, minimum: 1),
      NewApiField('hardware_id', type: NewApiFieldType.integer, required: true, minimum: 1),
      NewApiField('location_ids', type: NewApiFieldType.json, initial: <int>[], required: true),
      NewApiField(
        'container_config',
        type: NewApiFieldType.json,
        required: true,
        initial: <String, Object?>{'replica_count': 1, 'traffic_port': 8000, 'env_variables': <String, Object?>{}},
      ),
      NewApiField(
        'registry_config',
        type: NewApiFieldType.json,
        required: true,
        initial: <String, Object?>{'image_url': ''},
      ),
    ],
    actions: [
      NewApiAction('deploymentSettings', '/api/deployments/settings', method: 'GET', record: false, permission: 'read'),
      NewApiAction('testConnection', '/api/deployments/test-connection', record: false),
      NewApiAction(
        'hardwareTypes',
        '/api/deployments/hardware-types',
        method: 'GET',
        record: false,
        permission: 'read',
      ),
      NewApiAction('locations', '/api/deployments/locations', method: 'GET', record: false, permission: 'read'),
      NewApiAction('renameDeployment', '/api/deployments/{id}/name', method: 'PUT', fields: [_name]),
      NewApiAction(
        'extendDeployment',
        '/api/deployments/{id}/extend',
        fields: [NewApiField('duration_hours', type: NewApiFieldType.integer, required: true, minimum: 1)],
      ),
      NewApiAction(
        'updateDeployment',
        '/api/deployments/{id}',
        method: 'PUT',
        fields: [
          NewApiField('env_variables', type: NewApiFieldType.json, initial: <String, Object?>{}),
          NewApiField('secret_env_variables', type: NewApiFieldType.json, initial: <String, Object?>{}),
          NewApiField('entrypoint', type: NewApiFieldType.json, initial: <String>[]),
          NewApiField('args', type: NewApiFieldType.json, initial: <String>[]),
          NewApiField('traffic_port', type: NewApiFieldType.integer),
          NewApiField('image_url'),
          NewApiField('registry_username'),
          NewApiField('registry_secret', type: NewApiFieldType.secret),
          NewApiField('command'),
        ],
      ),
      NewApiAction('deploymentLogs', '/api/deployments/{id}/logs', method: 'GET', permission: 'read'),
      NewApiAction('deploymentContainers', '/api/deployments/{id}/containers', method: 'GET', permission: 'read'),
    ],
  ),
  NewApiResource(
    'systemTasks',
    '/api/system-task/list',
    minimumRole: 100,
    idKey: 'task_id',
    actions: [
      NewApiAction(
        'cleanupLogs',
        '/api/system-task/log-cleanup',
        record: false,
        danger: true,
        fields: [NewApiField('target_timestamp', type: NewApiFieldType.integer, required: true)],
      ),
      NewApiAction('clearHistory', '/api/system-task/history', method: 'DELETE', record: false, danger: true),
    ],
  ),
  NewApiResource(
    'instances',
    '/api/system-info/instances',
    minimumRole: 100,
    idKey: 'node_name',
    detailPath: '/api/system-info/instances/{id}',
    actions: [
      NewApiAction('syncStatus', '/api/system-info/sync', method: 'GET', record: false, permission: 'read'),
      NewApiAction('deleteStale', '/api/system-info/stale-instances', method: 'DELETE', record: false, danger: true),
      NewApiAction('deleteInstance', '/api/system-info/instances/{node_name}', method: 'DELETE', danger: true),
    ],
  ),
];

NewApiResource newApiResource(String key) {
  final child = RegExp(r'^(userSubscriptions|userOAuth):(\d+)$').firstMatch(key);
  if (child != null) {
    final id = child[2]!;
    if (child[1] == 'userOAuth') {
      return NewApiResource(
        key,
        '/api/user/$id/oauth/bindings',
        minimumRole: 10,
        idKey: 'provider_id',
        canDelete: true,
      );
    }
    return NewApiResource(
      key,
      '/api/subscription/admin/users/$id/subscriptions',
      minimumRole: 10,
      wrapper: 'subscription',
      canCreate: true,
      detailPath: '/api/subscription/admin/user_subscriptions/{id}',
      canDelete: true,
      fields: const [NewApiField('plan_id', type: NewApiFieldType.integer, required: true, minimum: 1)],
      actions: [
        NewApiAction(
          'invalidateSubscription',
          '/api/subscription/admin/user_subscriptions/{id}/invalidate',
          danger: true,
        ),
        NewApiAction(
          'resetUserSubscriptions',
          '/api/subscription/admin/users/$id/subscriptions/reset',
          record: false,
          danger: true,
          fields: const [
            NewApiField('plan_id', type: NewApiFieldType.integer, required: true, minimum: 1),
            NewApiField('advance_reset_time', type: NewApiFieldType.toggle, initial: true),
          ],
        ),
      ],
    );
  }
  return newApiResources.firstWhere((s) => s.key == key);
}

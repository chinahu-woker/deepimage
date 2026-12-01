import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:url_launcher/url_launcher.dart';
import 'package:uuid/uuid.dart';

import '../l10n/l10n.dart';
import '../state/hosts_state.dart';
import '../ui/common/do_page_loading.dart';
import 'knowledge_state.dart';
import 'wechat_cloud_knowledge.dart';

const _platform = 'https://weknora.weixin.qq.com/platform';

String weChatCloudError(L10n l, Object error) => switch (error) {
  WeChatKnowledgeException(status: 401 || 403) => l.knowledgeCloudUnauthorized,
  WeChatKnowledgeException(status: 429) => l.knowledgeCloudRateLimited,
  _ => l.knowledgeCloudUnavailable,
};

Future<void> _open(BuildContext context, Uri uri) async {
  try {
    if (await launchUrl(uri, mode: LaunchMode.externalApplication)) return;
  } catch (_) {
    // Surface unavailable links without exposing the URL or document details.
  }
  if (context.mounted) {
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(context.l10n.knowledgeCloudUnavailable)));
  }
}

class WeChatCloudPage extends ConsumerWidget {
  const WeChatCloudPage({super.key, required this.scope});
  final String scope;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l = context.l10n;
    final current = ref.watch(knowledgeScopeProvider) == scope;
    final catalog = current ? ref.watch(weChatCloudCatalogProvider(scope)) : null;
    void editKey() => unawaited(
      showDialog<void>(
        context: context,
        builder: (_) => _WeChatKeyDialog(scope: scope),
      ),
    );
    return Scaffold(
      appBar: AppBar(title: Text(l.knowledgeCloudTitle)),
      body: !current
          ? Center(child: Text(l.knowledgeAccountChanged))
          : ListView(
              padding: const EdgeInsets.fromLTRB(16, 8, 16, 24),
              children: [
                ListTile(
                  leading: const Icon(Icons.qr_code_2_outlined),
                  title: Text(l.knowledgeCloudClawBot),
                  subtitle: Text(l.knowledgeCloudClawBotHelp),
                  trailing: const Icon(Icons.open_in_new, size: 18),
                  onTap: () => unawaited(_open(context, Uri.parse(_platform))),
                ),
                const Divider(),
                if (catalog!.isLoading)
                  const Padding(padding: EdgeInsets.all(16), child: LinearProgressIndicator())
                else if (catalog.hasError) ...[
                  ListTile(
                    title: Text(weChatCloudError(l, catalog.error!)),
                    trailing: IconButton(
                      tooltip: l.commonRetry,
                      onPressed: () => ref.invalidate(weChatCloudCatalogProvider(scope)),
                      icon: const Icon(Icons.refresh),
                    ),
                  ),
                  ListTile(title: Text(l.knowledgeCloudChangeKey), onTap: editKey),
                ] else if (catalog.value case final data?) ...[
                  ListTile(
                    leading: const Icon(Icons.check_circle_outline),
                    title: Text(l.knowledgeCloudConnected),
                    trailing: IconButton(
                      tooltip: l.commonRetry,
                      onPressed: () => ref.invalidate(weChatCloudCatalogProvider(scope)),
                      icon: const Icon(Icons.refresh),
                    ),
                  ),
                  if (data.libraries.isEmpty) ListTile(title: Text(l.knowledgeCloudNoLibraries)),
                  for (final library in data.libraries)
                    ListTile(leading: const Icon(Icons.library_books_outlined), title: Text(library.name)),
                  const Divider(),
                  ListTile(title: Text(l.knowledgeCloudChangeKey), onTap: editKey),
                ] else
                  ListTile(
                    leading: const Icon(Icons.key_outlined),
                    title: Text(l.knowledgeCloudManage),
                    subtitle: Text(l.knowledgeCloudKeyHelp),
                    trailing: const Icon(Icons.chevron_right),
                    onTap: editKey,
                  ),
              ],
            ),
    );
  }
}

class _WeChatKeyDialog extends ConsumerStatefulWidget {
  const _WeChatKeyDialog({required this.scope});
  final String scope;

  @override
  ConsumerState<_WeChatKeyDialog> createState() => _WeChatKeyDialogState();
}

class _WeChatKeyDialogState extends ConsumerState<_WeChatKeyDialog> {
  final _input = TextEditingController();
  bool _saving = false;
  String? _error;

  bool get _current => mounted && ref.read(knowledgeScopeProvider) == widget.scope;

  @override
  void dispose() {
    _input.dispose();
    super.dispose();
  }

  Future<void> _save() async {
    if (_saving || !_current) return;
    final l = context.l10n;
    final key = _input.text.trim();
    if (!isWeChatKnowledgeKey(key)) {
      setState(() => _error = l.knowledgeCloudUnauthorized);
      return;
    }
    setState(() {
      _saving = true;
      _error = null;
    });
    final client = ref.read(weChatKnowledgeClientProvider)();
    try {
      await WeChatCloudKnowledge(client, key).libraries();
      if (!_current) return;
      final store = ref.read(secretStoreProvider);
      final storageKey = weChatKnowledgeSettingsKey(widget.scope);
      final previous = WeChatKnowledgeCredential.decode(await store.read(storageKey));
      if (!_current) return;
      final credential = previous?.key == key ? previous! : WeChatKnowledgeCredential(key, const Uuid().v4());
      await store.write(storageKey, credential.encode());
      if (!mounted || !_current) return;
      ref.invalidate(weChatCloudCatalogProvider(widget.scope));
      ref.invalidate(weChatCloudDocumentProvider);
      Navigator.of(context).pop();
    } catch (error) {
      if (_current) setState(() => _error = weChatCloudError(l, error));
    } finally {
      client.close();
      if (mounted) setState(() => _saving = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final current = ref.watch(knowledgeScopeProvider) == widget.scope;
    final l = context.l10n;
    return PopScope(
      canPop: !_saving,
      child: AlertDialog(
        title: Text(l.knowledgeCloudKey),
        scrollable: true,
        content: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(current ? l.knowledgeCloudKeyHelp : l.knowledgeAccountChanged),
            TextButton(
              onPressed: _saving ? null : () => unawaited(_open(context, Uri.parse('$_platform/openapi'))),
              child: Text(l.knowledgeCloudOpenKeys),
            ),
            TextField(
              controller: _input,
              enabled: current && !_saving,
              obscureText: true,
              enableSuggestions: false,
              autocorrect: false,
              decoration: InputDecoration(labelText: l.knowledgeCloudKey, errorText: _error, errorMaxLines: 3),
              onSubmitted: (_) => unawaited(_save()),
            ),
            if (_saving) const LinearProgressIndicator(),
          ],
        ),
        actions: [
          TextButton(onPressed: _saving ? null : () => Navigator.of(context).pop(), child: Text(l.commonCancel)),
          FilledButton(onPressed: current && !_saving ? _save : null, child: Text(l.commonSave)),
        ],
      ),
    );
  }
}

class WeChatCloudSourcePage extends ConsumerWidget {
  const WeChatCloudSourcePage({super.key, required this.source});
  final ({String scope, String keyId, String id}) source;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l = context.l10n;
    final current = ref.watch(knowledgeScopeProvider) == source.scope;
    return Scaffold(
      appBar: AppBar(title: Text(l.knowledgeCloudTitle)),
      body: !current
          ? Center(child: Text(l.knowledgeAccountChanged))
          : ref
                .watch(weChatCloudDocumentProvider(source))
                .when(
                  skipLoadingOnRefresh: false,
                  loading: () => const DoPageLoading(),
                  error: (error, _) => Center(
                    child: TextButton(
                      onPressed: () => ref.invalidate(weChatCloudDocumentProvider(source)),
                      child: Text(weChatCloudError(l, error)),
                    ),
                  ),
                  data: (document) => ListView(
                    padding: const EdgeInsets.all(20),
                    children: [
                      Text(document.title, style: Theme.of(context).textTheme.titleLarge),
                      if (document.summary.isNotEmpty)
                        Padding(padding: const EdgeInsets.only(top: 12), child: SelectableText(document.summary)),
                      if (document.link case final link?)
                        ListTile(
                          title: Text(l.knowledgeCloudOpenOriginal),
                          trailing: const Icon(Icons.open_in_new, size: 18),
                          onTap: () => unawaited(_open(context, link)),
                        ),
                    ],
                  ),
                ),
    );
  }
}

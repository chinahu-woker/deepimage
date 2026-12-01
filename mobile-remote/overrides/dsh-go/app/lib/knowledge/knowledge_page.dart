import 'dart:async';
import 'dart:io';
import 'dart:math' as math;
import 'dart:ui' show PathMetric;

import 'package:dsh_client/dsh_client.dart';
import 'package:flutter/foundation.dart' show listEquals;
import 'package:flutter/material.dart';
import 'package:flutter/physics.dart' show SpringDescription, SpringSimulation;
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:path_provider/path_provider.dart';

import '../ui/common/do_page_loading.dart';
import '../l10n/l10n.dart';
import '../state/connection_state.dart';
import '../state/hosts_state.dart';
import '../ui/providers/provider_widgets.dart' show FormBottomBar;
import '../ui/remote/wechat_knowledge_store.dart';
import '../ui/shell/page_frame.dart';
import '../ui/theme/app_icons.dart';
import '../ui/theme/theme.dart';
import '../links/share_intake.dart';
import 'knowledge_import_page.dart';
import 'knowledge_share.dart';
import 'knowledge_ingest.dart';
import 'knowledge_state.dart';
import 'knowledge_store.dart';
import 'sag2.dart';
import 'wechat_cloud_knowledge.dart';
import 'wechat_cloud_page.dart';

part 'knowledge_source_picker.dart';
part 'knowledge_source_rail.dart';

String knowledgeLabel(BuildContext context, String zh, String en) =>
    Localizations.localeOf(context).languageCode == 'zh' ? zh : en;
String knowledgeTitle(BuildContext context) => knowledgeLabel(context, '本地知识库', 'Local knowledge base');

void openKnowledge(BuildContext context, {int? category}) {
  unawaited(
    Navigator.of(context).push<void>(MaterialPageRoute(builder: (_) => KnowledgePage(initialCategory: category))),
  );
}

String _folderName(BuildContext context, KnowledgeCategory folder) =>
    folder.wechat ? knowledgeLabel(context, '微信聊天记录', 'WeChat chat history') : folder.name;

Map<int?, List<KnowledgeCategory>> _foldersByParent(List<KnowledgeCategory> folders) {
  final children = <int?, List<KnowledgeCategory>>{};
  for (final folder in folders) {
    (children[folder.parent] ??= []).add(folder);
  }
  return children;
}

Iterable<({KnowledgeCategory folder, int depth, String path})> _categoryPaths(
  BuildContext context,
  Map<int?, List<KnowledgeCategory>> children, {
  int? parent,
  int depth = 0,
  String path = '',
}) sync* {
  for (final folder in children[parent] ?? const <KnowledgeCategory>[]) {
    final name = _folderName(context, folder);
    final full = path.isEmpty ? name : '$path / $name';
    yield (folder: folder, depth: depth, path: full);
    yield* _categoryPaths(context, children, parent: folder.id, depth: depth + 1, path: full);
  }
}

String knowledgeSourcesName(KnowledgeSources sources) =>
    [sources.local?.name, sources.wechat?.library.name].whereType<String>().join(' + ');

bool openKnowledgeCitation(BuildContext context, String url) {
  final uri = Uri.tryParse(url);
  if (uri == null || uri.scheme != knowledgeCitationScheme) return false;
  final ProviderContainer container;
  try {
    container = ProviderScope.containerOf(context, listen: false);
  } on StateError {
    return true;
  }
  final scope = container.read(knowledgeScopeProvider);
  final segments = uri.pathSegments;
  if (uri.host == 'wechat' && scope != null && segments.length == 2 && segments.every(isWeChatKnowledgeId)) {
    if (!container.read(weChatCloudEnabledProvider)) {
      final l = context.l10n;
      ScaffoldMessenger.maybeOf(context)
          ?.showSnackBar(SnackBar(content: Text('${l.knowledgeCloudTitle} · ${l.remoteUnavailable}')));
      return true;
    }
    unawaited(
      Navigator.of(context).push<void>(
        MaterialPageRoute(
          builder: (_) => WeChatCloudSourcePage(source: (scope: scope, keyId: segments[0], id: segments[1])),
        ),
      ),
    );
    return true;
  }
  if (uri.host != 'source' || segments.length != 1) return true;
  final id = int.tryParse(segments.single);
  if (id != null && scope != null) {
    unawaited(() async {
      final KnowledgeHit? hit;
      try {
        hit = await KnowledgeStore(scope).citation(id);
      } catch (_) {
        if (context.mounted) {
          ScaffoldMessenger.maybeOf(context)
              ?.showSnackBar(SnackBar(content: Text(knowledgeLabel(context, '无法读取引用原文', 'Could not read citation'))));
        }
        return;
      }
      if (!context.mounted || container.read(knowledgeScopeProvider) != scope) return;
      final document = hit?.document;
      if (document == null) {
        ScaffoldMessenger.maybeOf(context)
            ?.showSnackBar(SnackBar(content: Text(knowledgeLabel(context, '该来源已删除', 'Source unavailable'))));
        return;
      }
      await Navigator.of(context).push<void>(
        MaterialPageRoute(
          builder: (_) => KnowledgeSourcePage(scope: scope, document: document, highlight: id),
        ),
      );
    }());
  }
  return true;
}

Future<bool> _deleteKnowledgeDocument(BuildContext context, WidgetRef ref, String scope, KnowledgeDocument file) async {
  final l = context.l10n;
  final accepted = await showDialog<bool>(
    context: context,
    builder: (dialog) => AlertDialog(
      title: Text(l.knowledgeDeleteTitle),
      content: Text('${file.title}\n\n${l.knowledgeDeleteHint}'),
      actions: [
        TextButton(onPressed: () => Navigator.pop(dialog, false), child: Text(knowledgeLabel(context, '取消', 'Cancel'))),
        FilledButton(onPressed: () => Navigator.pop(dialog, true), child: Text(l.knowledgeDelete)),
      ],
    ),
  );
  bool current() => context.mounted && ref.read(knowledgeScopeProvider) == scope;
  if (accepted != true || !current()) return false;
  try {
    await KnowledgeStore(scope).deleteDocument(file.category, file.id, current: current);
    if (!current()) return false;
    ref.invalidate(knowledgeTreeProvider(scope));
    return true;
  } catch (_) {
    if (context.mounted && current()) {
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(l.knowledgeDeleteFailed)));
    }
    return false;
  }
}

class KnowledgePage extends ConsumerStatefulWidget {
  const KnowledgePage({super.key, this.initialCategory});
  final int? initialCategory;
  @override
  ConsumerState<KnowledgePage> createState() => _KnowledgePageState();
}

enum _ImportSource { file, folder, savedWechat, messages, desktopFiles, legacy }

enum _FolderMenu { create, file, folder }

class _KnowledgePageState extends ConsumerState<KnowledgePage> {
  late final String? _owner;
  int? _category;
  bool _initialRevealed = false;
  int? _syncTarget;
  String? _desktop;
  final _expanded = <int>{};
  bool _busy = false;
  String? _status;
  final _deleting = <int>{};
  String _t(String zh, String en) => knowledgeLabel(context, zh, en);

  @override
  void initState() {
    super.initState();
    _owner = ref.read(knowledgeScopeProvider);
    _category = widget.initialCategory;
  }

  bool _owns(String scope) => mounted && ref.read(knowledgeScopeProvider) == scope;

  void _reload({int? category, int? parent}) {
    ref.invalidate(knowledgeTreeProvider(_owner!));
    setState(() {
      if (category != null) {
        _category = category;
        _expanded.add(category);
      }
      if (parent != null) _expanded.add(parent);
    });
  }

  Future<void> _create(String scope, {int? parent}) async {
    if (_busy) return;
    var value = '';
    final name = (await showDialog<String>(
      context: context,
      builder: (dialog) => AlertDialog(
        title: Text(parent == null ? _t('新建目录', 'New folder') : _t('新建子目录', 'New subfolder')),
        content: TextField(
          autofocus: true,
          maxLength: 80,
          onChanged: (text) => value = text,
          onSubmitted: (text) => Navigator.pop(dialog, text),
          decoration: InputDecoration(labelText: _t('目录名称', 'Folder name')),
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(dialog), child: Text(_t('取消', 'Cancel'))),
          FilledButton(onPressed: () => Navigator.pop(dialog, value), child: Text(_t('创建', 'Create'))),
        ],
      ),
    ))?.trim();
    if (!_owns(scope) || name == null || name.isEmpty) return;
    try {
      final store = KnowledgeStore(scope);
      final id = await store.createCategory(name, parent: parent);
      if (_owns(scope)) _reload(category: id, parent: parent);
    } catch (_) {
      if (_owns(scope)) {
        setState(() => _status = _t('无法创建目录，请检查同级是否已存在同名目录。', 'Check for a folder with the same name at this level.'));
      }
    }
  }

  Future<void> _import(String scope, _ImportSource source, {int? category, DshClient? client}) async {
    if (_busy) return;
    bool current() => _owns(scope);
    setState(() {
      _busy = true;
      _status = null;
    });
    try {
      final store = KnowledgeStore(scope);
      var target = category;
      final int count;
      final List<KnowledgeInput> files;
      if (source == _ImportSource.folder) {
        final folder = await pickKnowledgeFolder();
        if (!current() || folder == null) return;
        final saved = await store.importFolder(category, folder, current: current);
        target = saved.category;
        count = saved.count;
        files = folder.files.map((entry) => entry.file).toList();
      } else {
        final List<KnowledgeInput>? input;
        switch (source) {
          case _ImportSource.messages:
          case _ImportSource.desktopFiles:
            if (client == null) return;
            target ??= await store.wechatCategory();
            if (!current()) return;
            input = await receiveWechat(client, current: current, files: source == _ImportSource.desktopFiles);
            if (input == null && current()) {
              setState(
                () => _status = _t('暂无发给这台手机的批次，请先在电脑插件准备。', 'Prepare a batch for this phone in the desktop plugin.'),
              );
            }
          case _ImportSource.legacy:
            target ??= await store.wechatCategory();
            input = (await WeChatKnowledgeStore(scope).legacyMessages()).map(wechatKnowledgeInput).toList();
          case _ImportSource.file:
          case _ImportSource.savedWechat:
            if (source == _ImportSource.savedWechat) target ??= await store.wechatCategory();
            if (!current()) return;
            input = await pickKnowledgeFiles(
              kind: source == _ImportSource.savedWechat ? 'wechat-file' : 'phone-file',
              single: source == _ImportSource.file,
            );
          case _ImportSource.folder:
            throw StateError('Folder already handled');
        }
        if (input == null || !current()) return;
        files = input;
        if (target == null) {
          final saved = await store.importAtRoot(input, current: current);
          target = saved.category;
          count = saved.count;
        } else {
          count = await store.add(target, input, current: current);
        }
      }
      if (!current()) return;
      final withoutText = files.where((item) => item.sections.isEmpty).length;
      final feedback = source == _ImportSource.folder
          ? _t('已导入目录，新增 $count 个文件。', 'Folder imported. Added $count files.')
          : _t('已新增 $count 份资料。', 'Added $count sources.');
      setState(
        () => _status = withoutText == 0
            ? feedback
            : '$feedback ${_t('$withoutText 个文件未提取到正文。', '$withoutText files have no extracted text.')}',
      );
      _reload(category: target, parent: category);
    } catch (_) {
      if (current()) {
        setState(
          () => _status = source == _ImportSource.folder
              ? _t(
                  '无法导入文件夹。请检查访问权限，或选择不超过 100 个文件、共 32 MiB 的文件夹。',
                  'Could not import the folder. Check access or choose up to 100 files totaling 32 MiB.',
                )
              : _t('导入失败，请检查连接或文件后重试。', 'Import failed. Check the connection or files and retry.'),
        );
      }
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _wechatImport(String scope) async {
    final action = await showModalBottomSheet<String>(
      context: context,
      builder: (sheet) => SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(context.l10n.knowledgeWechatHelp),
              ListTile(
                leading: const Icon(Icons.content_paste),
                title: Text(context.l10n.knowledgePasteWechat),
                onTap: () => Navigator.pop(sheet, 'paste'),
              ),
              ListTile(
                leading: const Icon(Icons.upload_file),
                title: Text(context.l10n.knowledgeChooseWechatFile),
                onTap: () => Navigator.pop(sheet, 'file'),
              ),
            ],
          ),
        ),
      ),
    );
    if (!_owns(scope)) return;
    if (action == 'file') {
      await _import(scope, _ImportSource.savedWechat, category: _category);
    } else if (action == 'paste') {
      final clipboard = await Clipboard.getData(Clipboard.kTextPlain);
      if (!mounted || !_owns(scope)) return;
      if (clipboard?.text?.trim().isNotEmpty != true) {
        setState(() => _status = context.l10n.knowledgeClipboardEmpty);
        return;
      }
      final draft = await KnowledgeShareDraft.read(
        IncomingShare(subject: context.l10n.knowledgeWechatHistory, text: clipboard!.text),
      );
      if (!mounted || !_owns(scope)) return;
      await Navigator.of(context).push<KnowledgeImportResult>(
        MaterialPageRoute(
          builder: (_) => KnowledgeImportPage(scope: scope, draft: draft, chat: false, category: _category),
        ),
      );
    }
  }

  Future<void> _delete(String scope, KnowledgeDocument file) async {
    if (!_deleting.add(file.id)) return;
    setState(() {});
    try {
      await _deleteKnowledgeDocument(context, ref, scope, file);
    } finally {
      if (mounted) setState(() => _deleting.remove(file.id));
    }
  }

  Future<void> _configure(String scope) async {
    final container = ProviderScope.containerOf(context, listen: false);
    final secret = ref.read(secretStoreProvider);
    final key = knowledgeSettingsKey(scope);
    final settings = await customKnowledgeSettings(container, scope);
    if (!mounted || ref.read(knowledgeScopeProvider) != scope) return;
    final saved = await showDialog<({SagSettings? custom})>(context: context, builder: (_) => _JevDialog(settings));
    if (saved == null || !mounted || ref.read(knowledgeScopeProvider) != scope) return;
    try {
      final custom = saved.custom;
      if (custom == null) {
        await secret.delete(key);
      } else {
        await secret.write(key, custom.encode());
      }
      if (_owns(scope)) setState(() => _status = _t('已保存 SAG2 检索服务。', 'SAG2 retrieval service saved.'));
    } catch (_) {
      if (_owns(scope)) setState(() => _status = _t('无法保存检索服务。', 'Could not save the retrieval service.'));
    }
  }

  Widget _syncPanel(String scope, KnowledgeTree tree, List<RelayHost> hosts, DshClient? client) {
    final paths = _categoryPaths(context, _foldersByParent(tree.folders)).toList();
    final destination = _syncTarget ?? tree.folders.firstWhere((folder) => folder.wechat).id;
    return ExpansionTile(
      leading: const Icon(Icons.sync),
      title: Text(_t('微信同步', 'WeChat sync')),
      childrenPadding: const EdgeInsets.fromLTRB(16, 0, 16, 12),
      children: [
        DropdownButtonFormField<int>(
          initialValue: destination,
          isExpanded: true,
          decoration: InputDecoration(labelText: _t('存放目录', 'Destination folder')),
          items: [
            for (final item in paths)
              DropdownMenuItem(
                value: item.folder.id,
                child: Text(item.path, overflow: TextOverflow.ellipsis),
              ),
          ],
          onChanged: _busy ? null : (value) => setState(() => _syncTarget = value),
        ),
        if (hosts.isEmpty)
          ListTile(
            contentPadding: EdgeInsets.zero,
            title: Text(_t('先在「连接电脑」里配对电脑。', 'Pair a computer in Connect a computer first.')),
          ),
        if (hosts.isNotEmpty)
          DropdownButtonFormField<String>(
            key: ValueKey(hosts.any((host) => host.id == _desktop) ? _desktop : null),
            initialValue: hosts.any((host) => host.id == _desktop) ? _desktop : null,
            isExpanded: true,
            decoration: InputDecoration(labelText: _t('已配对电脑', 'Paired computer')),
            items: [
              for (final host in hosts)
                DropdownMenuItem(
                  value: host.id,
                  child: Text(host.name, overflow: TextOverflow.ellipsis),
                ),
            ],
            onChanged: _busy ? null : (value) => setState(() => _desktop = value),
          ),
        Wrap(
          spacing: 8,
          children: [
            TextButton(
              onPressed: _busy || client == null
                  ? null
                  : () => _import(scope, _ImportSource.messages, category: destination, client: client),
              child: Text(_t('导入微信消息', 'Import WeChat messages')),
            ),
            TextButton(
              onPressed: _busy || client == null
                  ? null
                  : () => _import(scope, _ImportSource.desktopFiles, category: destination, client: client),
              child: Text(_t('导入电脑微信文件', 'Import desktop WeChat files')),
            ),
            TextButton(
              onPressed: _busy ? null : () => _import(scope, _ImportSource.legacy, category: destination),
              child: Text(_t('导入旧同步记录', 'Import previous sync records')),
            ),
          ],
        ),
      ],
    );
  }

  List<Widget> _folderMenu(String scope, int category) => [
    PopupMenuButton<_FolderMenu>(
      tooltip: _t('目录操作', 'Folder actions'),
      enabled: !_busy,
      onSelected: (action) {
        switch (action) {
          case _FolderMenu.create:
            unawaited(_create(scope, parent: category));
          case _FolderMenu.file:
            unawaited(_import(scope, _ImportSource.file, category: category));
          case _FolderMenu.folder:
            unawaited(_import(scope, _ImportSource.folder, category: category));
        }
      },
      itemBuilder: (_) => [
        PopupMenuItem(value: _FolderMenu.create, child: Text(_t('新建子目录', 'New subfolder'))),
        PopupMenuItem(value: _FolderMenu.file, child: Text(_t('导入单个文件', 'Import one file'))),
        PopupMenuItem(value: _FolderMenu.folder, child: Text(_t('导入文件夹', 'Import folder'))),
      ],
    ),
  ];

  @override
  Widget build(BuildContext context) {
    final scope = ref.watch(knowledgeScopeProvider) == _owner ? _owner : null;
    final hosts = ref.watch(relayAccountProvider.select((value) => value.value?.hosts ?? const <RelayHost>[]));
    final host = hosts.where((host) => host.id == _desktop).firstOrNull;
    final client = host == null
        ? null
        : ref.watch(remoteConnectionProvider(HostRef.relay(host.id))).asData?.value?.client;
    return Scaffold(
      appBar: AppBar(
        title: Text(knowledgeTitle(context)),
        actions: [
          if (scope != null && ref.watch(weChatCloudEnabledProvider))
            IconButton(
              icon: const Icon(Icons.cloud_outlined),
              tooltip: context.l10n.knowledgeCloudTitle,
              onPressed: () =>
                  Navigator.of(context).push<void>(MaterialPageRoute(builder: (_) => WeChatCloudPage(scope: scope))),
            ),
          if (scope != null)
            IconButton(
              icon: const Icon(Icons.create_new_folder_outlined),
              tooltip: _t('新建目录', 'New folder'),
              onPressed: _busy ? null : () => unawaited(_create(scope)),
            ),
          if (scope != null)
            IconButton(
              icon: const Icon(Icons.tune),
              tooltip: _t('SAG2 检索设置', 'SAG2 settings'),
              onPressed: () => unawaited(_configure(scope)),
            ),
        ],
      ),
      body: scope == null
          ? Center(child: Text(_t('请先登录', 'Sign in to continue')))
          : SafeArea(
              child: FutureBuilder(
                future: ref.watch(knowledgeTreeProvider(scope).future),
                builder: (context, snapshot) {
                  final tree = snapshot.data;
                  if (tree == null) {
                    return snapshot.hasError
                        ? Center(
                            child: TextButton(
                              onPressed: () => _reload(),
                              child: Text(_t('目录读取失败，重试', 'Could not load folders. Retry')),
                            ),
                          )
                        : const DoPageLoading();
                  }
                  final parents = _foldersByParent(tree.folders);
                  if (!_initialRevealed) {
                    _initialRevealed = true;
                    final byId = {for (final folder in tree.folders) folder.id: folder};
                    var folder = byId[widget.initialCategory];
                    while (folder != null) {
                      _expanded.add(folder.id);
                      folder = byId[folder.parent];
                    }
                  }
                  final selected = tree.folders.where((folder) => folder.id == _category).firstOrNull;
                  final files = <int, List<KnowledgeDocument>>{};
                  for (final file in tree.files) {
                    (files[file.category] ??= []).add(file);
                  }
                  final rows = <({int depth, KnowledgeCategory? folder, KnowledgeDocument? file})>[];
                  void walk(int? parent, int depth) {
                    for (final folder in parents[parent] ?? const <KnowledgeCategory>[]) {
                      rows.add((depth: depth, folder: folder, file: null));
                      if (!_expanded.contains(folder.id)) continue;
                      walk(folder.id, depth + 1);
                      for (final file in files[folder.id] ?? const <KnowledgeDocument>[]) {
                        rows.add((depth: depth + 1, folder: null, file: file));
                      }
                    }
                  }

                  walk(null, 0);
                  return CustomScrollView(
                    slivers: [
                      SliverToBoxAdapter(
                        child: Padding(
                          padding: const EdgeInsetsDirectional.fromSTEB(16, 6, 16, 8),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Wrap(
                                spacing: 8,
                                children: [
                                  OutlinedButton.icon(
                                    icon: const Icon(Icons.upload_file),
                                    label: Text(_t('导入单个文件', 'Import one file')),
                                    onPressed: _busy
                                        ? null
                                        : () => _import(scope, _ImportSource.file, category: _category),
                                  ),
                                  OutlinedButton.icon(
                                    icon: const Icon(Icons.drive_folder_upload_outlined),
                                    label: Text(_t('导入文件夹', 'Import folder')),
                                    onPressed: _busy
                                        ? null
                                        : () => _import(scope, _ImportSource.folder, category: _category),
                                  ),
                                  TextButton(
                                    onPressed: _busy ? null : () => _wechatImport(scope),
                                    child: Text(context.l10n.knowledgeWechatImport),
                                  ),
                                ],
                              ),
                              if (selected != null)
                                Text(
                                  _t(
                                    '手机文件导入到 ${_folderName(context, selected)}',
                                    'Phone files go to ${_folderName(context, selected)}',
                                  ),
                                  style: Theme.of(context).textTheme.bodySmall,
                                ),
                              if (_status case final status?)
                                Padding(
                                  padding: const EdgeInsets.only(top: 8),
                                  child: Semantics(liveRegion: true, child: Text(status)),
                                ),
                              if (_busy || snapshot.connectionState == ConnectionState.waiting)
                                const LinearProgressIndicator(),
                              if (snapshot.hasError)
                                TextButton(
                                  onPressed: () => _reload(),
                                  child: Text(_t('目录刷新失败，重试', 'Could not refresh folders. Retry')),
                                ),
                            ],
                          ),
                        ),
                      ),
                      SliverToBoxAdapter(child: _syncPanel(scope, tree, hosts, client)),
                      const SliverToBoxAdapter(child: Divider(height: 1)),
                      SliverList.builder(
                        itemCount: rows.length,
                        itemBuilder: (context, index) {
                          final row = rows[index];
                          final padding = EdgeInsetsDirectional.only(
                            start: 12 + 16.0 * row.depth.clamp(0, 10),
                            end: 16,
                          );
                          if (row.folder case final folder?) {
                            final expanded = _expanded.contains(folder.id);
                            return ListTile(
                              key: ValueKey('knowledge-folder-${folder.id}'),
                              contentPadding: padding,
                              selected: _category == folder.id,
                              leading: Icon(expanded ? Icons.folder_open : Icons.folder_outlined),
                              title: Text(_folderName(context, folder), maxLines: 1, overflow: TextOverflow.ellipsis),
                              subtitle: expanded && folder.count == 0 && !(parents[folder.id]?.isNotEmpty ?? false)
                                  ? Text(_t('空目录', 'Empty folder'))
                                  : null,
                              trailing: Row(
                                mainAxisSize: MainAxisSize.min,
                                children: [
                                  IconButton(
                                    icon: Icon(expanded ? Icons.expand_less : Icons.expand_more),
                                    tooltip: expanded ? _t('收起目录', 'Collapse folder') : _t('展开目录', 'Expand folder'),
                                    onPressed: _busy
                                        ? null
                                        : () => setState(() {
                                            if (!_expanded.remove(folder.id)) _expanded.add(folder.id);
                                          }),
                                  ),
                                  ..._folderMenu(scope, folder.id),
                                ],
                              ),
                              onTap: _busy
                                  ? null
                                  : () => setState(() {
                                      _category = _category == folder.id ? null : folder.id;
                                      _expanded.add(folder.id);
                                    }),
                            );
                          }
                          final file = row.file!;
                          return ListTile(
                            key: ValueKey('knowledge-file-${file.id}'),
                            contentPadding: padding,
                            leading: Icon(
                              file.kind == 'wechat-message' ? Icons.chat_bubble_outline : Icons.description_outlined,
                            ),
                            title: Text(file.title, maxLines: 1, overflow: TextOverflow.ellipsis),
                            subtitle: file.kind == 'wechat-message' ? Text(file.origin) : null,
                            trailing: PopupMenuButton<String>(
                              tooltip: context.l10n.knowledgeFileActions,
                              enabled: !_deleting.contains(file.id),
                              onSelected: (_) => unawaited(_delete(scope, file)),
                              itemBuilder: (_) => [
                                PopupMenuItem(value: 'delete', child: Text(context.l10n.knowledgeDelete)),
                              ],
                            ),
                            onTap: () => Navigator.of(context).push<void>(
                              MaterialPageRoute(
                                builder: (_) => KnowledgeSourcePage(scope: scope, document: file.id),
                              ),
                            ),
                          );
                        },
                      ),
                    ],
                  );
                },
              ),
            ),
    );
  }
}

class _JevDialog extends StatefulWidget {
  const _JevDialog(this.settings);
  final SagSettings? settings;
  @override
  State<_JevDialog> createState() => _JevDialogState();
}

class _JevDialogState extends State<_JevDialog> {
  late final _url = TextEditingController(text: widget.settings?.endpoint ?? SagSettings.defaultEndpoint);
  late final _model = TextEditingController(text: widget.settings?.model ?? SagSettings.defaultModel);
  late final _key = TextEditingController(text: widget.settings?.key ?? '');
  late bool _relay = widget.settings == null;
  bool _invalid = false;
  @override
  void dispose() {
    _url.dispose();
    _model.dispose();
    _key.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    String t(String zh, String en) => knowledgeLabel(context, zh, en);
    return AlertDialog(
      title: Text(t('SAG2 检索服务', 'SAG2 retrieval service')),
      content: SingleChildScrollView(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            SwitchListTile(
              contentPadding: EdgeInsets.zero,
              title: Text(context.l10n.studioKnowledgeUseRelay),
              value: _relay,
              onChanged: (value) => setState(() {
                _relay = value;
                _invalid = false;
              }),
            ),
            if (_relay)
              Text(context.l10n.studioKnowledgeRelayHelp)
            else ...[
              Text(
                t(
                  '索引保存在手机上。深度检索会把问题和候选原文发送给此 JEV 服务。',
                  'The index stays on your phone. Deep search sends the question and candidate excerpts to this JEV service.',
                ),
              ),
              TextField(
                controller: _url,
                decoration: const InputDecoration(labelText: 'JEV URL'),
                keyboardType: TextInputType.url,
              ),
              TextField(
                controller: _model,
                decoration: InputDecoration(labelText: t('检索模型', 'Decision model')),
              ),
              TextField(
                controller: _key,
                obscureText: true,
                decoration: const InputDecoration(labelText: 'API Key'),
              ),
              if (_invalid) Text(t('请输入有效的 HTTPS 地址、模型和密钥。', 'Enter a valid HTTPS URL, model and key.')),
            ],
          ],
        ),
      ),
      actions: [
        TextButton(onPressed: () => Navigator.pop(context), child: Text(t('取消', 'Cancel'))),
        FilledButton(
          onPressed: () {
            if (_relay) {
              Navigator.pop(context, (custom: null as SagSettings?));
              return;
            }
            final settings = SagSettings.decode(
              SagSettings(_url.text.trim(), _model.text.trim(), _key.text.trim()).encode(),
            );
            if (settings == null) {
              setState(() => _invalid = true);
              return;
            }
            Navigator.pop(context, (custom: settings));
          },
          child: Text(t('保存', 'Save')),
        ),
      ],
    );
  }
}

class KnowledgeSourcePage extends ConsumerStatefulWidget {
  const KnowledgeSourcePage({super.key, required this.scope, required this.document, this.highlight});
  final String scope;
  final int document;
  final int? highlight;
  @override
  ConsumerState<KnowledgeSourcePage> createState() => _KnowledgeSourcePageState();
}

class _KnowledgeSourcePageState extends ConsumerState<KnowledgeSourcePage> {
  late final _store = KnowledgeStore(widget.scope);
  late final _passages = _store.passages(widget.document);
  bool _opening = false;
  bool _deleting = false;

  Future<void> _delete() async {
    if (_deleting) return;
    setState(() => _deleting = true);
    try {
      final file = await _store.document(widget.document);
      if (!mounted || ref.read(knowledgeScopeProvider) != widget.scope || file == null) return;
      if (await _deleteKnowledgeDocument(context, ref, widget.scope, file) && mounted) Navigator.pop(context);
    } catch (_) {
      if (mounted && ref.read(knowledgeScopeProvider) == widget.scope) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(context.l10n.knowledgeDeleteFailed)));
      }
    } finally {
      if (mounted) setState(() => _deleting = false);
    }
  }

  Future<void> _open(String name) async {
    if (_opening) return;
    setState(() => _opening = true);
    try {
      final bytes = await _store.original(widget.document);
      if (bytes == null || !mounted || ref.read(knowledgeScopeProvider) != widget.scope) return;
      final cache = await (await getTemporaryDirectory()).createTemp('knowledge-original-');
      final safeName = name.split(RegExp(r'[/\\]')).last.replaceAll(RegExp(r'[\u0000-\u001f]'), '_');
      final file = await File(
        '${cache.path}/${safeName.isEmpty || safeName == '.' || safeName == '..' ? 'document' : safeName}',
      ).writeAsBytes(bytes);
      if (!mounted || ref.read(knowledgeScopeProvider) != widget.scope) return;
      await const MethodChannel('dsh/files')
          .invokeMethod<void>('open', {'path': file.path, 'name': safeName, 'chooser': true});
    } catch (_) {
      if (mounted) {
        ScaffoldMessenger.of(context)
            .showSnackBar(SnackBar(content: Text(knowledgeLabel(context, '无法打开原文件', 'Could not open original file'))));
      }
    } finally {
      if (mounted) setState(() => _opening = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final allowed = ref.watch(knowledgeScopeProvider) == widget.scope;
    return Scaffold(
      appBar: AppBar(
        title: Text(knowledgeLabel(context, '来源原文', 'Original source')),
        actions: [
          if (allowed)
            IconButton(
              tooltip: context.l10n.knowledgeDelete,
              icon: const Icon(Icons.delete_outline),
              onPressed: _deleting ? null : _delete,
            ),
        ],
      ),
      body: !allowed
          ? const SizedBox.shrink()
          : FutureBuilder(
              future: _passages,
              builder: (context, snapshot) {
                if (snapshot.hasError) {
                  return Center(child: Text(knowledgeLabel(context, '无法读取来源', 'Could not read source')));
                }
                if (!snapshot.hasData) return const DoPageLoading();
                final passages = snapshot.data!;
                if (passages.isEmpty) {
                  return Center(child: Text(knowledgeLabel(context, '来源已删除', 'Source unavailable')));
                }
                final first = passages.first;
                final highlighted = passages.where((hit) => hit.id == widget.highlight).firstOrNull;
                return ListView(
                  padding: const EdgeInsets.all(16),
                  children: [
                    Text(first.title, style: Theme.of(context).textTheme.titleLarge),
                    Text(first.origin),
                    if (first.origin == first.title)
                      Align(
                        alignment: Alignment.centerLeft,
                        child: TextButton.icon(
                          onPressed: _opening ? null : () => _open(first.title),
                          icon: const Icon(Icons.open_in_new),
                          label: Text(knowledgeLabel(context, '打开原文件', 'Open original file')),
                        ),
                      ),
                    for (final hit in [?highlighted, ...passages.where((hit) => hit.id != widget.highlight)])
                      if (hit.text.isNotEmpty)
                        Card(
                          color: hit.id == widget.highlight ? Theme.of(context).colorScheme.secondaryContainer : null,
                          child: Padding(
                            padding: const EdgeInsets.all(12),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                if (hit.location.isNotEmpty)
                                  Text(hit.location, style: Theme.of(context).textTheme.labelMedium),
                                SelectableText(hit.text),
                              ],
                            ),
                          ),
                        ),
                  ],
                );
              },
            ),
    );
  }
}

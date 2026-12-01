part of 'knowledge_page.dart';

Future<KnowledgeSources?> pickKnowledgeSources(BuildContext context, String scope, KnowledgeSources? selected) =>
    Navigator.of(context).push<KnowledgeSources>(
      MaterialPageRoute(
        builder: (_) => _KnowledgeSourcePicker(scope: scope, initial: selected?.scope == scope ? selected : null),
      ),
    );

typedef _SourceRow = ({
  KnowledgeCategory? folder,
  KnowledgeDocument? file,
  String title,
  String path,
  int depth,
  bool expandable,
});

class _KnowledgeSourcePicker extends ConsumerStatefulWidget {
  const _KnowledgeSourcePicker({required this.scope, required this.initial});

  final String scope;
  final KnowledgeSources? initial;

  @override
  ConsumerState<_KnowledgeSourcePicker> createState() => _KnowledgeSourcePickerState();
}

class _KnowledgeSourcePickerState extends ConsumerState<_KnowledgeSourcePicker> {
  late KnowledgeSelection? _local = widget.initial?.local;
  late WeChatCloudSelection? _wechat = widget.initial?.wechat;
  final _expanded = <int>{};
  int? _browsingFolder;
  bool _restored = false;

  void _revealInitial(KnowledgeTree tree, Map<int, KnowledgeCategory> folders) {
    if (_restored) return;
    _restored = true;
    final selected = _local;
    final owner = selected?.document == null
        ? selected?.category
        : tree.files.where((file) => file.id == selected?.document).firstOrNull?.category;
    var folder = folders[owner];
    while (folder != null && _expanded.add(folder.id)) {
      folder = folders[folder.parent];
    }
  }

  List<_SourceRow> _rows(BuildContext context, KnowledgeTree tree) {
    final folders = _foldersByParent(tree.folders);
    final files = <int, List<KnowledgeDocument>>{};
    for (final file in tree.files) {
      (files[file.category] ??= []).add(file);
    }
    final root = context.l10n.knowledgeSelectRoot;
    final rows = <_SourceRow>[(folder: null, file: null, title: root, path: root, depth: 0, expandable: false)];

    void append(int? parent, int depth, String prefix) {
      for (final folder in folders[parent] ?? const <KnowledgeCategory>[]) {
        final title = _folderName(context, folder);
        final path = '$prefix$title';
        final expandable = folders.containsKey(folder.id) || files.containsKey(folder.id);
        rows.add((folder: folder, file: null, title: title, path: path, depth: depth, expandable: expandable));
        if (expandable && _expanded.contains(folder.id)) append(folder.id, depth + 1, '$path / ');
      }
      for (final file in files[parent] ?? const <KnowledgeDocument>[]) {
        rows.add((
          folder: null,
          file: file,
          title: file.title,
          path: '$prefix${file.title}',
          depth: depth,
          expandable: false,
        ));
      }
    }

    append(null, 1, '');
    return rows;
  }

  int _activeRow(
    List<_SourceRow> rows,
    KnowledgeSelection? selection,
    Map<int, KnowledgeCategory> folders,
    List<KnowledgeDocument> files,
  ) {
    var folder = selection?.category ?? (selection == null ? _browsingFolder : null);
    if (selection?.document case final document?) {
      final index = rows.indexWhere((row) => row.file?.id == document);
      if (index >= 0) return index;
      folder = files.where((file) => file.id == document).firstOrNull?.category;
    }
    while (folder != null) {
      final index = rows.indexWhere((row) => row.folder?.id == folder);
      if (index >= 0) return index;
      folder = folders[folder]?.parent;
    }
    return 0;
  }

  Widget _row(BuildContext context, _SourceRow row, KnowledgeSelection? selection, bool active) {
    final folder = row.folder?.id;
    final file = row.file;
    final selected = selection != null && selection.category == folder && selection.document == file?.id;
    final expanded = _expanded.contains(folder);
    final canSelect = file?.hasText != false;
    final l = context.l10n;
    final theme = Theme.of(context);
    void choose() => setState(() {
      _local = selected ? null : (scope: widget.scope, category: folder, document: file?.id, name: row.path);
      if (selected) _browsingFolder = null;
    });

    return Semantics(
      key: ValueKey(file != null ? 'source-file-${file.id}' : 'source-folder-${folder ?? 'root'}'),
      expanded: row.expandable ? expanded : null,
      selected: selected,
      child: ListTile(
        shape: AppShape.card,
        contentPadding: EdgeInsetsDirectional.only(start: _RailGeometry.xForDepth(row.depth) + 14, end: 6),
        minTileHeight: 48,
        minVerticalPadding: 4,
        enabled: canSelect,
        title: Text(
          row.title,
          maxLines: 1,
          overflow: TextOverflow.ellipsis,
          style: theme.textTheme.bodyLarge?.copyWith(
            color: active ? theme.colorScheme.onSurface : DshColors.of(context).textTertiary,
            fontWeight: active ? FontWeight.w500 : FontWeight.w400,
          ),
        ),
        subtitle: canSelect ? null : Text(l.knowledgeNoSearchableText, maxLines: 1, overflow: TextOverflow.ellipsis),
        trailing: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            if (row.expandable)
              AnimatedRotation(
                turns: expanded ? .25 : 0,
                duration: AppMotion.of(context, AppMotion.quick),
                curve: AppMotion.std,
                child: const Icon(AppIcons.disclosure, size: 16),
              ),
            Checkbox(
              semanticLabel: folder != null ? '${row.title} · ${l.knowledgeSelectFolder}' : row.title,
              value: selected,
              onChanged: canSelect ? (_) => choose() : null,
            ),
          ],
        ),
        onTap: row.expandable
            ? () => setState(() {
                if (!_expanded.remove(folder)) _expanded.add(folder!);
                _browsingFolder = folder;
              })
            : canSelect
            ? choose
            : null,
      ),
    );
  }

  List<Widget> _cloudRows(BuildContext context, AsyncValue<WeChatCloudCatalog?> catalog, bool available) {
    final l = context.l10n;
    final cloud = catalog.asData?.value;
    final scope = widget.scope;
    return [
      const Divider(),
      ListTile(
        title: Text(l.knowledgeCloudTitle),
        trailing: IconButton(
          tooltip: l.knowledgeCloudManage,
          icon: const Icon(Icons.settings_outlined),
          onPressed: () =>
              Navigator.of(context).push<void>(MaterialPageRoute(builder: (_) => WeChatCloudPage(scope: scope))),
        ),
      ),
      if (catalog.isLoading)
        const LinearProgressIndicator()
      else if (catalog.hasError)
        ListTile(
          title: Text(weChatCloudError(l, catalog.error!)),
          trailing: IconButton(
            tooltip: l.commonRetry,
            icon: const Icon(Icons.refresh),
            onPressed: () => ref.invalidate(weChatCloudCatalogProvider(scope)),
          ),
        )
      else if (cloud == null)
        ListTile(subtitle: Text(l.knowledgeCloudKeyHelp))
      else if (cloud.libraries.isEmpty)
        ListTile(subtitle: Text(l.knowledgeCloudNoLibraries))
      else ...[
        ListTile(subtitle: Text(l.knowledgeCloudQueryHelp)),
        for (final library in cloud.libraries)
          CheckboxListTile(
            title: Text(library.name),
            value: available && _wechat?.library.id == library.id,
            onChanged: (checked) =>
                setState(() => _wechat = checked == true ? (library: library, keyId: cloud.keyId) : null),
          ),
      ],
    ];
  }

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    final scope = widget.scope;
    final current = ref.watch(knowledgeScopeProvider) == scope;
    final localResult = current ? ref.watch(knowledgeTreeProvider(scope)) : null;
    final tree = localResult?.asData?.value;
    final folders = {for (final folder in tree?.folders ?? const <KnowledgeCategory>[]) folder.id: folder};
    if (tree != null) _revealInitial(tree, folders);
    final local = _local;
    final chosenLocal =
        local != null &&
            tree != null &&
            (local.document != null
                ? tree.files.any((file) => file.id == local.document && file.hasText)
                : local.category == null || folders.containsKey(local.category))
        ? local
        : null;
    final cloudEnabled = ref.watch(weChatCloudEnabledProvider);
    final catalog = current && cloudEnabled ? ref.watch(weChatCloudCatalogProvider(scope)) : null;
    final cloud = catalog?.asData?.value;
    final available =
        cloud != null &&
        cloud.keyId == _wechat?.keyId &&
        cloud.libraries.any((library) => library.id == _wechat?.library.id);
    final chosenCloud = available ? _wechat : null;
    final ready = (local == null || tree != null) && (!cloudEnabled || _wechat == null || catalog?.asData != null);
    final canApply = current && ready && (chosenLocal != null || chosenCloud != null || widget.initial != null);
    final names = knowledgeSourcesName((scope: scope, local: chosenLocal, wechat: chosenCloud));
    final rows = tree == null ? const <_SourceRow>[] : _rows(context, tree);
    final theme = Theme.of(context);

    return Stack(
      fit: StackFit.expand,
      children: [
        AppPage(
          title: l.knowledgeSelectSources,
          slivers: [
            if (!current)
              SliverToBoxAdapter(child: ListTile(title: Text(l.knowledgeAccountChanged)))
            else ...[
              if (cloudEnabled) SliverToBoxAdapter(child: ListTile(title: Text(l.knowledgeLocalScope))),
              if (localResult!.isLoading)
                const SliverToBoxAdapter(
                  child: Padding(padding: EdgeInsets.all(24), child: DoPageLoading()),
                )
              else if (localResult.hasError)
                SliverToBoxAdapter(
                  child: ListTile(
                    title: Text(l.studioKnowledgeReadFailed),
                    trailing: IconButton(
                      tooltip: l.commonRetry,
                      icon: const Icon(Icons.refresh),
                      onPressed: () => ref.invalidate(knowledgeTreeProvider(scope)),
                    ),
                  ),
                ),
              if (rows.isNotEmpty)
                SliverPadding(
                  padding: const EdgeInsets.symmetric(horizontal: 16),
                  sliver: _SourceRailList(
                    rows: rows,
                    active: _activeRow(rows, chosenLocal, folders, tree!.files),
                    rowBuilder: (context, index, active) => _row(context, rows[index], chosenLocal, active),
                  ),
                ),
              if (catalog != null) SliverList.list(children: _cloudRows(context, catalog, available)),
            ],
            const SliverToBoxAdapter(child: SizedBox(height: FormBottomBar.height + 32)),
          ],
        ),
        Positioned(
          left: 0,
          right: 0,
          bottom: 0,
          child: FormBottomBar(
            child: Align(
              alignment: Alignment.bottomCenter,
              heightFactor: 1,
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: AppPage.contentWidth),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    if (names.isNotEmpty)
                      Padding(
                        padding: const EdgeInsets.only(bottom: 8),
                        child: Tooltip(
                          message: names,
                          child: Text(
                            names,
                            style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.onSurfaceVariant),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                          ),
                        ),
                      ),
                    FilledButton(
                      onPressed: canApply
                          ? () => Navigator.of(context).pop((scope: scope, local: chosenLocal, wechat: chosenCloud))
                          : null,
                      child: Text(
                        ready && names.isEmpty && widget.initial != null ? l.commonClear : l.knowledgeSelectionApply,
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
      ],
    );
  }
}

part of 'model_sheet.dart';

/// Family labels are presentation only. Requests always use the catalog's
/// original provider and model IDs, including when two routes serve one model.
String _modelFamily(ModelInfo model, ProviderGroup group) {
  final tokens = '${model.id} ${model.name}'.toLowerCase().split(RegExp(r'[^a-z0-9]+'));
  for (final token in tokens) {
    if (token.startsWith('deepseek')) return 'DeepSeek';
    if (token.startsWith('qwen') || token == 'qwq') return 'Qwen';
    if (token == 'gpt' || token == 'openai' || token == 'codex') return 'OpenAI';
    if (token == 'claude' || token == 'anthropic') return 'Anthropic';
    if (token == 'glm' || token == 'chatglm') return 'GLM';
    if (token == 'kimi' || token == 'moonshotai') return 'Kimi';
    if (token == 'doubao' || token == 'seedance') return 'Doubao';
    if (token == 'gemini' || token == 'gemma') return 'Google';
  }
  return group.name;
}

String _studioModelName(ModelInfo model) {
  if (model.name.isNotEmpty && model.name != model.id) return model.name;
  // Format a bare identifier for display. Keep vendor-defined display names,
  // namespaces, version numbers and the original routing key intact.
  const spelling = {'deepseek': 'DeepSeek', 'gpt': 'GPT', 'qwen': 'Qwen', 'glm': 'GLM', 'ai': 'AI'};
  return model.id
      .split(RegExp(r'[-_ ]+'))
      .where((word) => word.isNotEmpty)
      .map((word) => spelling[word.toLowerCase()] ?? '${word[0].toUpperCase()}${word.substring(1)}')
      .join(' ');
}

const _brandMarks = {'DeepSeek': 'deepseek', 'Qwen': 'qwen', 'OpenAI': 'openai', 'Anthropic': 'anthropic'};

(String, String) _kindCopy(L10n l, StudioModelKind kind) => switch (kind) {
  StudioModelKind.chat => (l.studioKindChat, l.studioAboutChat),
  StudioModelKind.image => (l.studioKindImage, l.studioAboutImage),
  StudioModelKind.video => (l.studioKindVideo, l.studioAboutVideo),
  StudioModelKind.asr => (l.studioKindAsr, l.studioAboutAsr),
  StudioModelKind.realtime => (l.studioKindRealtime, l.studioAboutRealtime),
  StudioModelKind.speech => (l.studioKindSpeech, l.studioAboutSpeech),
  StudioModelKind.embedding => (l.studioKindEmbedding, l.studioAboutEmbedding),
  StudioModelKind.rerank => (l.studioKindRerank, l.studioAboutRerank),
  StudioModelKind.ocr => (l.studioKindOcr, l.studioAboutOcr),
  StudioModelKind.other => (l.studioKindOther, l.studioAboutOther),
};

class _StudioModelPicker extends StatefulWidget {
  const _StudioModelPicker({
    required this.groups,
    this.groupControl,
    required this.metadata,
    required this.relayIds,
    required this.includeCatalog,
    required this.selected,
    required this.selection,
    required this.device,
    required this.title,
    required this.warning,
    required this.onModel,
    required this.onEffort,
    required this.onSave,
  });
  final List<ProviderGroup> groups;
  final Widget? groupControl;
  final Map<String, StudioCatalogEntry> metadata;
  final Set<String> relayIds;
  final bool includeCatalog;
  final ModelInfo? selected;
  final ModelSelection? selection;
  final String device, title;
  final String? warning;
  final ValueChanged<ModelInfo>? onModel;
  final ValueChanged<String>? onEffort;
  final VoidCallback? onSave;
  @override
  State<_StudioModelPicker> createState() => _StudioModelPickerState();
}

class _StudioModelPickerState extends State<_StudioModelPicker> {
  String? _filter;
  String _query = '';
  final _scroll = ScrollController();
  final _controlsKey = GlobalKey();
  final _search = TextEditingController();
  final _searchFocus = FocusNode();
  void _filterChanged(VoidCallback update) {
    setState(update);
    if (_scroll.hasClients) _scroll.jumpTo(0);
  }

  @override
  void dispose() {
    _searchFocus.dispose();
    _search.dispose();
    _scroll.dispose();
    super.dispose();
  }

  Future<void> _manageModels() async {
    // Returning from the management page must not focus the search caret
    // and scroll the list back to reveal it.
    _searchFocus.canRequestFocus = false;
    try {
      await Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => const ProvidersPage()));
    } finally {
      if (mounted) _searchFocus.canRequestFocus = true;
    }
  }

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    final colors = Theme.of(context).colorScheme;
    final dark = Theme.of(context).brightness == Brightness.dark;
    final relayModels = {
      for (final group in widget.groups)
        if (widget.relayIds.contains(group.id))
          for (final model in group.models) model.id,
    };
    final entries =
        [
          for (final group in widget.groups)
            for (final model in group.models) (model: model, group: group, live: true),
          if (widget.includeCatalog)
            for (final item in widget.metadata.entries)
              if (!relayModels.contains(item.key))
                (
                  model: ModelInfo(provider: studioRelayRoute, id: item.key, name: item.key),
                  group: const ProviderGroup(studioRelayRoute, 'AIKNA', []),
                  live: false,
                ),
        ].map((row) {
          final relay = widget.relayIds.contains(row.group.id);
          final info = relay ? widget.metadata[row.model.id] : null;
          final kind =
              info?.kind ??
              StudioCatalogEntry.fromRelay(row.model.id, const {
                'supported_endpoint_types': ['openai'],
              }).kind;
          final (type, fallback) = _kindCopy(l, kind);
          final description =
              [
                info?.description,
                row.model.description,
              ].whereType<String>().map((v) => v.trim()).where((v) => v.isNotEmpty).firstOrNull ??
              fallback;
          return (
            model: row.model,
            group: row.group,
            name: _studioModelName(row.model),
            family: _modelFamily(row.model, row.group),
            type: type,
            description: description,
            selectable: row.live && kind == StudioModelKind.chat,
          );
        }).toList();
    final families = {for (final e in entries) e.type};
    final filter = families.contains(_filter) ? _filter : null;
    final visible = entries
        .where(
          (e) =>
              (filter == null || filter == e.type) &&
              '${e.name} ${e.model.id} ${e.type} ${e.family} ${e.description} ${e.group.name}'.toLowerCase().contains(
                _query,
              ),
        )
        .toList();
    final picked = entries
        .where((e) => e.selectable && e.model.id == widget.selection?.model && e.group.id == widget.selection?.provider)
        .firstOrNull;
    final efforts = widget.selected?.efforts ?? const <ReasoningEffort>[];
    final height = MediaQuery.sizeOf(context).height;
    final keyboard = MediaQuery.viewInsetsOf(context).bottom;
    final cap = math.min(height * (height < 500 ? 0.90 : 0.78), 650.0) - 48;
    Widget tab(String text, bool selected, VoidCallback? onTap) => Semantics(
      selected: selected,
      child: TextButton(
        style: TextButton.styleFrom(
          foregroundColor: colors.onSurface,
          backgroundColor: selected ? (dark ? colors.secondaryContainer : const Color(0xffece4d4)) : Colors.transparent,
          minimumSize: const Size(42, 36),
          padding: const EdgeInsets.symmetric(horizontal: 9),
          visualDensity: VisualDensity.compact,
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(9)),
        ),
        onPressed: onTap,
        child: Text(text, style: TextStyle(fontWeight: selected ? FontWeight.w700 : FontWeight.w500)),
      ),
    );

    final controls = Column(
      key: _controlsKey,
      crossAxisAlignment: CrossAxisAlignment.stretch,
      mainAxisSize: MainAxisSize.min,
      children: [
        Text(
          '${widget.device} · ${l.engineProviderModels(entries.length)}',
          style: TextStyle(color: colors.onSurfaceVariant, fontSize: 13),
        ),
        if (widget.groupControl case final control?) Align(alignment: AlignmentDirectional.centerStart, child: control),
        if (widget.warning case final message?) Text(message),
        const SizedBox(height: 8),
        TextField(
          controller: _search,
          focusNode: _searchFocus,
          decoration: InputDecoration(
            isDense: true,
            hintText: l.engineProviderSearchModels,
            contentPadding: const EdgeInsets.symmetric(horizontal: 11, vertical: 10),
            enabledBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(10),
              borderSide: BorderSide(color: colors.outlineVariant),
            ),
          ),
          onChanged: (q) => _filterChanged(() => _query = q.trim().toLowerCase()),
        ),
        SingleChildScrollView(
          scrollDirection: Axis.horizontal,
          child: Row(
            children: [
              tab(l.stateDrawerAll, filter == null, () => _filterChanged(() => _filter = null)),
              for (final family in families)
                tab(family, filter == family, () => _filterChanged(() => _filter = family)),
            ],
          ),
        ),
      ],
    );
    final depth = SingleChildScrollView(
      scrollDirection: Axis.horizontal,
      child: Row(
        children: [
          Text(l.viewModelEffort, style: const TextStyle(fontSize: 13)),
          for (final e in efforts)
            tab(
              effortLabel(e.id, e.name),
              e.id == (widget.selection?.reasoningEffort ?? widget.selected?.defaultEffort ?? efforts.first.id),
              widget.onEffort == null ? null : () => widget.onEffort!(e.id),
            ),
        ],
      ),
    );
    Widget card(int index) {
      final e = visible[index];
      final selected = e.model.id == widget.selection?.model && e.model.provider == widget.selection?.provider;
      final tag = '${e.type} · ${e.group.name}';
      return Semantics(
        selected: selected,
        button: true,
        child: Material(
          animationDuration: AppMotion.of(context, AppMotion.quick),
          color: selected
              ? (dark ? colors.secondaryContainer : const Color(0xfff1e6c7))
              : (dark ? colors.surfaceContainer : const Color(0xfffffdf7)),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(12),
            side: BorderSide(
              color: selected ? (dark ? colors.primary : const Color(0xffaa9460)) : colors.outlineVariant,
            ),
          ),
          clipBehavior: Clip.antiAlias,
          child: InkWell(
            onTap: widget.onModel == null || !e.selectable ? null : () => widget.onModel!(e.model),
            child: ConstrainedBox(
              constraints: const BoxConstraints(minHeight: 82),
              child: Padding(
                padding: const EdgeInsets.all(11),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Row(
                      children: [
                        if (_brandMarks[e.family] case final mark?)
                          Image.asset('assets/do/model-$mark.png', width: 17, height: 17, excludeFromSemantics: true)
                        else
                          Icon(Icons.hub_outlined, size: 17, color: colors.onSurfaceVariant),
                        const SizedBox(width: 5),
                        Expanded(
                          child: Text(tag, style: TextStyle(color: colors.onSurfaceVariant, fontSize: 11)),
                        ),
                        if (selected)
                          DecoratedBox(
                            decoration: BoxDecoration(color: colors.onSurface, shape: BoxShape.circle),
                            child: Icon(Icons.check, size: 16, color: colors.surface),
                          ),
                      ],
                    ),
                    const SizedBox(height: 9),
                    Text(e.name, style: const TextStyle(fontSize: 14, height: 1.3, fontWeight: FontWeight.w700)),
                    const SizedBox(height: 5),
                    Text(e.description, style: TextStyle(fontSize: 12, height: 1.35, color: colors.onSurfaceVariant)),
                    if (!e.selectable)
                      Text(l.studioBrowseModel, style: TextStyle(fontSize: 11, color: colors.onSurfaceVariant)),
                  ],
                ),
              ),
            ),
          ),
        ),
      );
    }

    return Padding(
      padding: EdgeInsets.only(bottom: keyboard),
      child: SafeArea(
        top: false,
        child: ConstrainedBox(
          constraints: BoxConstraints(maxHeight: cap),
          child: Padding(
            padding: const EdgeInsets.fromLTRB(18, 0, 18, 8),
            child: LayoutBuilder(
              builder: (context, box) {
                final compact = box.maxHeight < 380 * MediaQuery.textScalerOf(context).scale(1);
                return Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Row(
                      children: [
                        Expanded(
                          child: Text(widget.title, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 21)),
                        ),
                        IconButton(
                          tooltip: l.commonClose,
                          onPressed: () => Navigator.pop(context),
                          icon: const Icon(Icons.close, size: 20),
                        ),
                      ],
                    ),
                    if (!compact) controls,
                    Flexible(
                      key: PageStorageKey(_scroll),
                      child: CustomScrollView(
                        controller: _scroll,
                        shrinkWrap: true,
                        slivers: [
                          if (compact) SliverToBoxAdapter(child: controls),
                          if (visible.isEmpty)
                            SliverToBoxAdapter(
                              child: Padding(
                                padding: const EdgeInsets.symmetric(vertical: 16),
                                child: Text(l.searchNoResults),
                              ),
                            ),
                          SliverList.builder(
                            itemCount: (visible.length + 1) ~/ 2,
                            itemBuilder: (context, row) {
                              final i = row * 2;
                              return Padding(
                                padding: const EdgeInsets.only(bottom: 8),
                                child: IntrinsicHeight(
                                  child: Row(
                                    crossAxisAlignment: CrossAxisAlignment.stretch,
                                    children: [
                                      Expanded(child: card(i)),
                                      const SizedBox(width: 8),
                                      Expanded(child: i + 1 < visible.length ? card(i + 1) : const SizedBox()),
                                    ],
                                  ),
                                ),
                              );
                            },
                          ),
                          if (compact && efforts.isNotEmpty) SliverToBoxAdapter(child: depth),
                        ],
                      ),
                    ),
                    if (!compact && efforts.isNotEmpty) depth,
                    Row(
                      spacing: 8,
                      children: [
                        TextButton(onPressed: _manageModels, child: Text(l.nearbyManageModels)),
                        Expanded(
                          child: AnimatedSwitcher(
                            duration: AppMotion.of(context, AppMotion.quick),
                            child: picked == null
                                ? const SizedBox.shrink()
                                : Text(
                                    l.viewModelLabel(picked.name),
                                    key: ValueKey((picked.group.id, picked.model.id)),
                                    textAlign: TextAlign.center,
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                    style: TextStyle(fontSize: 12, color: colors.onSurfaceVariant),
                                  ),
                          ),
                        ),
                        FilledButton(
                          style: FilledButton.styleFrom(
                            backgroundColor: colors.onSurface,
                            foregroundColor: colors.surface,
                            minimumSize: const Size(56, 38),
                            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(9)),
                          ),
                          onPressed: picked != null ? widget.onSave : null,
                          child: Text(l.commonSave),
                        ),
                      ],
                    ),
                  ],
                );
              },
            ),
          ),
        ),
      ),
    );
  }
}

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../l10n/l10n.dart';
import '../ui/common/do_page_loading.dart';
import 'knowledge_share.dart';
import 'knowledge_state.dart';
import 'knowledge_store.dart';

class KnowledgeImportResult {
  const KnowledgeImportResult({this.chat = false, this.category});
  final bool chat;
  final int? category;
}

class KnowledgeImportPage extends ConsumerStatefulWidget {
  const KnowledgeImportPage({super.key, required this.scope, required this.draft, this.chat = true, this.category});
  final String scope;
  final KnowledgeShareDraft draft;
  final bool chat;
  final int? category;

  @override
  ConsumerState<KnowledgeImportPage> createState() => _KnowledgeImportPageState();
}

class _KnowledgeImportPageState extends ConsumerState<KnowledgeImportPage> {
  late final _selected = {for (var i = 0; i < widget.draft.items.length; i++) i};
  final _inputs = <int, Future<KnowledgeInput>>{};
  int? _category;
  bool _busy = false, _saved = false, _retired = false;
  String? _error;

  bool get _current => mounted && !_retired && ref.read(knowledgeScopeProvider) == widget.scope;

  @override
  void initState() {
    super.initState();
    _category = widget.category;
    ref.listenManual(knowledgeScopeProvider, (_, next) {
      if (next != widget.scope && !_retired) setState(() => _retired = true);
    });
  }

  Future<KnowledgeInput> _input(int index) => _inputs.putIfAbsent(index, widget.draft.items[index].input);

  Future<void> _save(int destination) async {
    if (_busy || _saved || !_current) return;
    if (_selected.isEmpty) {
      setState(() => _error = context.l10n.knowledgeImportEmpty);
      return;
    }
    setState(() {
      _busy = true;
      _error = null;
    });
    try {
      final inputs = [for (final index in _selected) await _input(index)];
      if (!_current) return;
      await KnowledgeStore(widget.scope).add(destination, inputs, current: () => _current);
      if (!_current) return;
      ref.invalidate(knowledgeTreeProvider(widget.scope));
      setState(() => _saved = true);
    } catch (_) {
      // Invalid input can be retried or deselected without losing the rest.
      _inputs.removeWhere((index, _) => _selected.contains(index));
      if (_current) setState(() => _error = context.l10n.knowledgeImportFailed);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _preview(int index) async {
    await showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      builder: (sheet) => Consumer(
        builder: (context, ref, _) {
          if (_retired || ref.watch(knowledgeScopeProvider) != widget.scope) {
            return SafeArea(
              child: Padding(padding: const EdgeInsets.all(20), child: Text(context.l10n.knowledgeAccountChanged)),
            );
          }
          return SafeArea(
            child: FractionallySizedBox(
              heightFactor: .75,
              child: Padding(
                padding: const EdgeInsets.all(20),
                child: FutureBuilder<KnowledgeInput>(
                  future: _input(index),
                  builder: (context, snapshot) {
                    if (snapshot.hasError) return Center(child: Text(context.l10n.knowledgePreviewFailed));
                    final input = snapshot.data;
                    if (input == null) return const DoPageLoading();
                    return ListView(
                      children: [
                        Text(input.title, style: Theme.of(context).textTheme.titleLarge),
                        const SizedBox(height: 16),
                        if (input.sections.isEmpty) Text(context.l10n.knowledgeNoExtractedText),
                        for (final section in input.sections) ...[
                          if (section.location.isNotEmpty)
                            Text(section.location, style: Theme.of(context).textTheme.labelMedium),
                          SelectableText(section.text),
                          const SizedBox(height: 12),
                        ],
                      ],
                    );
                  },
                ),
              ),
            ),
          );
        },
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    final allowed = !_retired && ref.watch(knowledgeScopeProvider) == widget.scope;
    final tree = ref.watch(knowledgeTreeProvider(widget.scope));
    return PopScope(
      canPop: !_busy,
      child: Scaffold(
        appBar: AppBar(title: Text(l.knowledgeImportTitle)),
        body: !allowed
            ? Center(child: Text(l.knowledgeAccountChanged))
            : tree.when(
                skipLoadingOnRefresh: true,
                loading: () => const DoPageLoading(),
                error: (_, _) => Center(
                  child: TextButton(
                    onPressed: () => ref.invalidate(knowledgeTreeProvider(widget.scope)),
                    child: Text(l.commonRetry),
                  ),
                ),
                data: (tree) {
                  final byId = {for (final folder in tree.folders) folder.id: folder};
                  String path(KnowledgeCategory folder) {
                    final names = [folder.wechat ? l.knowledgeWechatHistory : folder.name];
                    var parent = byId[folder.parent];
                    while (parent != null) {
                      names.insert(0, parent.wechat ? l.knowledgeWechatHistory : parent.name);
                      parent = byId[parent.parent];
                    }
                    return names.join(' / ');
                  }

                  final folders = [...tree.folders]..sort((a, b) => path(a).compareTo(path(b)));
                  final destination = byId.containsKey(_category)
                      ? _category!
                      : tree.folders.firstWhere((folder) => folder.wechat).id;
                  return ListView(
                    padding: const EdgeInsets.all(16),
                    children: [
                      Text(l.knowledgeImportHint),
                      const SizedBox(height: 16),
                      DropdownButtonFormField<int>(
                        key: ValueKey(destination),
                        initialValue: destination,
                        isExpanded: true,
                        decoration: InputDecoration(labelText: l.knowledgeDestination),
                        items: [
                          for (final folder in folders)
                            DropdownMenuItem(
                              value: folder.id,
                              child: Text(path(folder), overflow: TextOverflow.ellipsis),
                            ),
                        ],
                        onChanged: _busy || _saved ? null : (value) => setState(() => _category = value),
                      ),
                      const SizedBox(height: 12),
                      if (widget.draft.unreadable.isNotEmpty || widget.draft.source.skipped.isNotEmpty)
                        Padding(padding: const EdgeInsets.only(bottom: 12), child: Text(l.knowledgeImportUnreadable)),
                      for (final (index, item) in widget.draft.items.indexed)
                        CheckboxListTile(
                          contentPadding: EdgeInsets.zero,
                          value: _selected.contains(index),
                          onChanged: _busy || _saved
                              ? null
                              : (value) => setState(() {
                                  if (value == true) {
                                    _selected.add(index);
                                  } else {
                                    _selected.remove(index);
                                  }
                                }),
                          title: Text(item.title, maxLines: 2, overflow: TextOverflow.ellipsis),
                          subtitle: item.text == null
                              ? null
                              : Text(item.text!, maxLines: 5, overflow: TextOverflow.ellipsis),
                          secondary: IconButton(
                            tooltip: l.knowledgePreview,
                            icon: const Icon(Icons.visibility_outlined),
                            onPressed: _busy ? null : () => _preview(index),
                          ),
                        ),
                      if (_error case final error?)
                        Text(error, style: TextStyle(color: Theme.of(context).colorScheme.error)),
                      if (_saved) Text(l.knowledgeImportSaved),
                      const SizedBox(height: 16),
                      FilledButton.icon(
                        onPressed: _busy
                            ? null
                            : _saved
                            ? () => Navigator.pop(context, KnowledgeImportResult(category: destination))
                            : () => _save(destination),
                        icon: _busy
                            ? const SizedBox(width: 18, height: 18, child: CircularProgressIndicator(strokeWidth: 2))
                            : Icon(_saved ? Icons.check : Icons.library_add_outlined),
                        label: Text(_saved ? l.knowledgeViewLibrary : l.knowledgeImportAction),
                      ),
                      if (widget.chat && !_saved)
                        TextButton(
                          onPressed: _busy
                              ? null
                              : () => Navigator.pop(context, const KnowledgeImportResult(chat: true)),
                          child: Text(l.knowledgeUseInChat),
                        ),
                    ],
                  );
                },
              ),
      ),
    );
  }
}

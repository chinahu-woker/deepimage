import 'dart:async';
import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../common/do_page_loading.dart';
import '../../state/connection_state.dart';
import '../../state/hosts_state.dart';
import 'wechat_knowledge_store.dart';

String _label(BuildContext context, String chinese, String english) =>
    Localizations.localeOf(context).languageCode == 'zh' ? chinese : english;

String weChatKnowledgeTitle(BuildContext context) =>
    _label(context, '微信知识库', 'WeChat knowledge base');

final _wechatScope = Provider<String?>((ref) {
  final studio = ref.watch(studioAccountScopeProvider);
  if (studio != null) return studio;
  final user = ref.watch(relayAccountProvider).value?.user;
  return user == null
      ? null
      : jsonEncode([
          ref.watch(relayServerProvider) ?? defaultRelayServer,
          user.accountIdentity ?? user.id,
        ]);
});

class WeChatKnowledgePage extends ConsumerStatefulWidget {
  const WeChatKnowledgePage({super.key});

  @override
  ConsumerState<WeChatKnowledgePage> createState() =>
      _WeChatKnowledgePageState();
}

class _WeChatKnowledgePageState extends ConsumerState<WeChatKnowledgePage> {
  final _search = TextEditingController();
  Future<List<WeChatKnowledgeMessage>>? _results;
  late final String? _scope;
  late final WeChatKnowledgeStore? _store;
  bool _busy = false;
  bool _failed = false;
  String? _feedback;

  @override
  void initState() {
    super.initState();
    _scope = ref.read(_wechatScope);
    _store = _scope == null ? null : WeChatKnowledgeStore(_scope);
    _results = _store?.search('');
  }

  @override
  void dispose() {
    _search.dispose();
    super.dispose();
  }

  String _t(String chinese, String english) =>
      _label(context, chinese, english);

  void _refresh() {
    final results = _store?.search(_search.text);
    setState(() {
      _results = results;
    });
  }

  Future<void> _import() async {
    final host = ref.read(activeHostProvider);
    final client = host.kind == HostKind.relay
        ? ref.read(activeConnectionProvider).value?.client
        : null;
    if (_busy || client == null || _store == null) return;
    bool current() =>
        mounted &&
        ref.read(_wechatScope) == _scope &&
        ref.read(activeHostProvider) == host;
    setState(() {
      _busy = true;
      _feedback = null;
      _failed = false;
    });
    try {
      final messages = <WeChatKnowledgeMessage>[];
      String? batchId;
      int? expectedCount;
      var truncated = false;
      var textBytes = 0;
      while (current()) {
        final value = await client.rpc.call('deepOperationWeChat/read', {
          'batchId': ?batchId,
          'offset': messages.length,
        });
        if (!current()) return;
        if (value case {'version': 1, 'batchId': null} when batchId == null) {
          setState(
            () => _feedback = _t(
              '暂无同步批次。请在电脑插件中为这台手机准备同步。',
              'No batch for this phone. Prepare one in the desktop plugin.',
            ),
          );
          return;
        }
        if (value
            case {
              'version': 1,
              'batchId': final String id,
              'offset': final int offset,
              'total': final int total,
              'rows': final List<Object?> rows,
              'truncated': final bool partial,
            }
            when (batchId == null || batchId == id) &&
                offset == messages.length &&
                total >= 0 &&
                total <= 5000 &&
                (expectedCount == null || expectedCount == total) &&
                rows.length <= 100 &&
                offset + rows.length <= total &&
                (rows.isNotEmpty || offset == total)) {
          batchId = id;
          expectedCount = total;
          truncated = partial;
          for (final row in rows) {
            final message = WeChatKnowledgeMessage.decode(row);
            textBytes += utf8.encode(message.text).length;
            if (textBytes > 12 * 1024 * 1024) {
              throw const FormatException('WeChat batch too large.');
            }
            messages.add(message);
          }
          if (messages.length == total) break;
        } else {
          throw const FormatException('Invalid WeChat sync batch.');
        }
      }
      if (!current()) return;
      final count = await _store.importMessages(messages, isCurrent: current);
      if (!current()) return;
      final summary = _t('导入 $count 条新消息。', 'Imported $count new messages.');
      setState(
        () => _feedback = truncated
            ? '$summary ${_t('部分会话仅包含最近 500 条。', 'Some chats were limited to their latest 500 messages.')}'
            : summary,
      );
      _refresh();
    } catch (_) {
      if (current()) {
        setState(() {
          _failed = true;
          _feedback = _t(
            '导入失败。请检查电脑插件版本和微信同步状态后重试。',
            'Import failed. Check the desktop plugin version and sync status, then try again.',
          );
        });
      }
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _clear() async {
    if (_busy || _store == null) return;
    final accepted = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: Text(_t('清空微信知识库？', 'Clear WeChat knowledge base?')),
        content: Text(
          _t(
            '将删除这台手机上已导入的微信记录。',
            'This deletes the WeChat records imported to this phone.',
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: Text(_t('取消', 'Cancel')),
          ),
          TextButton(
            onPressed: () => Navigator.pop(context, true),
            child: Text(_t('清空', 'Clear')),
          ),
        ],
      ),
    );
    if (accepted != true || !mounted || ref.read(_wechatScope) != _scope) {
      return;
    }
    setState(() {
      _busy = true;
      _feedback = null;
      _failed = false;
    });
    try {
      await _store.clear();
      if (mounted) _refresh();
    } catch (_) {
      if (mounted) {
        setState(() {
          _failed = true;
          _feedback = _t('清空失败，请重试。', 'Could not clear records. Try again.');
        });
      }
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  String _source(WeChatKnowledgeMessage message) {
    final time = DateTime.fromMillisecondsSinceEpoch(message.time * 1000)
        .toLocal();
    final localizations = MaterialLocalizations.of(context);
    return [
      message.chat,
      if (message.sender.isNotEmpty) message.sender,
      '${localizations.formatCompactDate(time)} ${localizations.formatTimeOfDay(TimeOfDay.fromDateTime(time))}',
    ].join(' · ');
  }

  @override
  Widget build(BuildContext context) {
    final signedIn = ref.watch(_wechatScope) == _scope && _scope != null;
    final connected =
        ref.watch(activeHostProvider).kind == HostKind.relay &&
        ref.watch(activeConnectionProvider).value?.client != null;
    return Scaffold(
      appBar: AppBar(
        title: Text(weChatKnowledgeTitle(context)),
        actions: [
          if (signedIn)
            IconButton(
              icon: const Icon(Icons.delete_sweep_outlined),
              tooltip: _t('清空微信知识库', 'Clear WeChat knowledge base'),
              onPressed: _busy ? null : _clear,
            ),
        ],
      ),
      body: SafeArea(
        child: !signedIn
            ? Center(child: Text(_t('请先登录。', 'Sign in to continue.')))
            : Column(
                children: [
                  Padding(
                    padding: const EdgeInsets.all(16),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        FilledButton.icon(
                          onPressed: connected && !_busy ? _import : null,
                          icon: const Icon(Icons.download),
                          label: Text(
                            _busy
                                ? _t('处理中…', 'Working…')
                                : _t('从电脑导入', 'Import from computer'),
                          ),
                        ),
                        if (!connected)
                          Text(
                            _t(
                              '连接已配对的电脑后可导入。',
                              'Connect a paired computer to import.',
                            ),
                          ),
                        if (_feedback case final feedback?)
                          Semantics(
                            liveRegion: true,
                            child: Text(
                              feedback,
                              style: _failed
                                  ? TextStyle(
                                      color: Theme.of(context)
                                          .colorScheme
                                          .error,
                                    )
                                  : null,
                            ),
                          ),
                        const SizedBox(height: 12),
                        TextField(
                          controller: _search,
                          onChanged: (_) => _refresh(),
                          decoration: InputDecoration(
                            prefixIcon: const Icon(Icons.search),
                            labelText: _t('搜索本机记录', 'Search local records'),
                          ),
                        ),
                      ],
                    ),
                  ),
                  Expanded(
                    child: FutureBuilder(
                      future: _results,
                      builder: (context, snapshot) {
                        if (snapshot.hasError &&
                            snapshot.connectionState !=
                                ConnectionState.waiting) {
                          return Center(
                            child: TextButton(
                              onPressed: _refresh,
                              child: Text(
                                _t('读取失败，重试', 'Could not load. Retry'),
                              ),
                            ),
                          );
                        }
                        if (snapshot.connectionState ==
                                ConnectionState.waiting ||
                            !snapshot.hasData) {
                          return const DoPageLoading();
                        }
                        final messages = snapshot.data!;
                        if (messages.isEmpty) {
                          return Center(
                            child: Text(
                              _search.text.trim().isEmpty
                                  ? _t(
                                      '暂无已导入的微信记录。',
                                      'No imported WeChat records yet.',
                                    )
                                  : _t('没有匹配的记录。', 'No matching records.'),
                            ),
                          );
                        }
                        return ListView.builder(
                          itemCount: messages.length,
                          itemBuilder: (context, index) {
                            final message = messages[index];
                            return ListTile(
                              title: Text(
                                message.text,
                                maxLines: 3,
                                overflow: TextOverflow.ellipsis,
                              ),
                              subtitle: Text(_source(message)),
                              onTap: () => unawaited(
                                showDialog<void>(
                                  context: context,
                                  builder: (context) => AlertDialog(
                                    title: Text(_source(message)),
                                    content: SingleChildScrollView(
                                      child: SelectableText(message.text),
                                    ),
                                    actions: [
                                      TextButton(
                                        onPressed: () => Navigator.pop(context),
                                        child: Text(_t('关闭', 'Close')),
                                      ),
                                    ],
                                  ),
                                ),
                              ),
                            );
                          },
                        );
                      },
                    ),
                  ),
                ],
              ),
      ),
    );
  }
}

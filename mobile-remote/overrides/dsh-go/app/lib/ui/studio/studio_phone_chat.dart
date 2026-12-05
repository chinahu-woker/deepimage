import '../common/brief_notice.dart';
import 'dart:async';
import 'dart:convert';

import 'package:dsh_remote/dsh_remote.dart' show RemoteApiException, RemoteConnectException;
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:http/http.dart' as http;

import '../common/do_motion.dart';
import '../../knowledge/knowledge_page.dart';
import '../../knowledge/knowledge_state.dart';
import '../../knowledge/knowledge_store.dart' show knowledgeCitationScheme;
import '../chat/render/markdown_body.dart';
import '../chat/widgets/attachments.dart';
import '../chat/widgets/plus_panel.dart';
import '../../companion/companion_agent_phone_tools.dart';
import '../../companion/companion_memory_id.dart';
import '../../l10n/l10n.dart';
import '../../remote/relay/dsh_remote_backend.dart';
import '../../remote/secret_store.dart';
import '../../state/android_features.dart';
import '../../state/hosts_state.dart';
import '../../state/phone_state.dart';
import '../phone/phone_control_screen.dart';
import '../remote/relay_login_sheet.dart';
import '../chat/empty_state.dart';
import '../theme/theme.dart';
import 'studio_model.dart';

class StudioPhoneChat extends ConsumerStatefulWidget {
  const StudioPhoneChat({super.key, required this.accountId, this.active = true});

  final String accountId;
  final bool active;

  @override
  ConsumerState<StudioPhoneChat> createState() => _StudioPhoneChatState();
}

class _StudioPhoneChatState extends ConsumerState<StudioPhoneChat> {
  final _draft = TextEditingController();
  final _draftFocus = FocusNode();
  final _history = <Map<String, String>>[];
  final _scroll = ScrollController();
  Completer<void>? _turn;
  String? _pendingPrompt;
  bool _animatePending = false;
  CompanionAgentPhoneTools? _phoneTools;
  bool _useTools = false;
  bool _checkingTools = false;
  bool _usingDirectApi = false;
  bool _searchingKnowledge = false;
  bool _editingApi = false;
  bool _needsSignIn = false;
  String? _error;
  KnowledgeSources? _knowledge;

  bool get _busy => _turn != null;
  String get _settingsKey => 'studio.model.${widget.accountId}';

  Future<void> _editApi() async {
    if (_busy || _editingApi) return;
    setState(() => _editingApi = true);
    try {
      final store = ref.read(secretStoreProvider);
      final settings = StudioModelSettings.decode(await store.read(_settingsKey));
      if (!mounted) return;
      final saved = await showDialog<bool>(
        context: context,
        builder: (_) => _ModelSettingsDialog(store: store, storageKey: _settingsKey, initial: settings),
      );
      if (mounted && saved == true) {
        setState(() {
          _error = null;
          _needsSignIn = false;
        });
      }
    } catch (_) {
      if (mounted) setState(() => _error = context.l10n.commonSaveFailedRetry);
    } finally {
      if (mounted) setState(() => _editingApi = false);
    }
  }

  Future<void> _setUseTools(bool value) async {
    if (_busy || _checkingTools || _editingApi) return;
    if (!value) {
      setState(() => _useTools = false);
      return;
    }
    setState(() => _checkingTools = true);
    try {
      final channel = ref.read(phoneChannelProvider);
      var status = await channel.status();
      if (!mounted || _busy) return;
      if (!status.enabled) {
        await Navigator.of(context).push<void>(MaterialPageRoute(builder: (_) => const PhoneControlScreen()));
        if (!mounted) return;
        status = await channel.status();
      }
      if (mounted && !_busy) setState(() => _useTools = status.ready && status.enabled);
    } finally {
      if (mounted) setState(() => _checkingTools = false);
    }
  }

  void _stop({bool disposing = false}) {
    final turn = _turn;
    if (turn == null || turn.isCompleted) return;
    turn.complete();
    if (!disposing && mounted) setState(() => _pendingPrompt = null);
    _phoneTools?.stop();
  }

  Future<void> _send() async {
    final draft = _draft.value;
    final prompt = draft.text.trim();
    if (_busy || _editingApi || _checkingTools || prompt.isEmpty) return;
    final messages = [
      ..._history,
      {'role': 'user', 'content': prompt},
    ];
    if (messages.length > 31 || utf8.encode(jsonEncode(messages)).length > 15000) {
      setState(() => _error = context.l10n.studioLimit);
      return;
    }
    final useTools = _useTools;
    final turn = Completer<void>();
    var delivered = false;
    bool current() => mounted && identical(_turn, turn) && !turn.isCompleted;
    setState(() {
      _turn = turn;
      _draft.clear();
      _pendingPrompt = prompt;
      _animatePending = true;
      _error = null;
      _needsSignIn = false;
    });
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (current() && _scroll.hasClients) _scroll.jumpTo(_scroll.position.maxScrollExtent);
    });
    http.Client? client;
    StreamSubscription<PhoneStatus>? statusSubscription;
    var toolDispatched = false;
    try {
      final settings = StudioModelSettings.decode(await ref.read(secretStoreProvider).read(_settingsKey));
      if (!mounted || !current()) return;
      final selection = _knowledge;
      if (selection != null && ref.read(knowledgeScopeProvider) == selection.scope) {
        final container = ProviderScope.containerOf(context, listen: false);
        try {
          setState(() => _searchingKnowledge = true);
          final evidence = await retrieveKnowledgeSources(
            container,
            selection,
            prompt,
            () => current() && ref.read(knowledgeScopeProvider) == selection.scope,
            cancelled: turn.future,
          );
          if (!mounted || !current() || ref.read(knowledgeScopeProvider) != selection.scope) return;
          if (evidence.failed) {
            ScaffoldMessenger.of(context).showTopNotice(context.l10n.knowledgeSourcePartial);
          }
          for (var count = evidence.length; count >= 0; count--) {
            messages.last['content'] = evidence.context(prompt, maxHits: count);
            if (settings != null || utf8.encode(jsonEncode({'messages': messages})).length <= 15000) break;
            if (count <= evidence.minimumHits) {
              if (evidence.minimumHits == 2) {
                messages.last['content'] = evidence.context(prompt, maxHits: 2, excerptLimit: 240);
                if (utf8.encode(jsonEncode({'messages': messages})).length <= 15000) break;
              }
              setState(() => _error = context.l10n.studioLimit);
              return;
            }
          }
        } catch (_) {
          if (current()) setState(() => _error = context.l10n.studioKnowledgeReadFailed);
          return;
        } finally {
          if (mounted) setState(() => _searchingKnowledge = false);
        }
      }
      if (!current()) return;
      final String reply;
      if (settings == null) {
        if (useTools) {
          setState(() => _error = context.l10n.studioApiKeyNeeded);
          return;
        }
        final backend = ref.read(relayBackendProvider) as DshRemoteRelayBackend;
        reply = await backend.account.cloudChat(messages);
      } else {
        client = ref.read(studioModelClientProvider)();
        setState(() => _usingDirectApi = true);
        if (useTools) {
          final channel = ref.read(phoneChannelProvider);
          final status = await channel.status();
          if (!current()) return;
          if (!status.ready || !status.enabled) {
            setState(() {
              _useTools = false;
              _error = context.l10n.studioPhoneToolsDisabled;
            });
            return;
          }
          final id = companionMemoryId();
          final tools = _phoneTools = CompanionAgentPhoneTools.forUserTurn(
            source: {'id': id, 'role': 'user', 'source_rev': 1, 'text': prompt},
            turnId: id,
            window: 'studio',
            isCurrent: current,
          );
          statusSubscription = channel.statusChanges.listen((status) {
            if (!current()) return;
            final stopped = [
              status.task,
              ...status.tasks,
            ].any((task) => task.sessionId == tools.sessionId && task.stopped);
            if (stopped || status.ready && !status.enabled) _stop();
          }, onError: (_) {});
          await tools.prepare();
          if (!current()) return;
          if (tools.bindings.isEmpty) {
            setState(() => _error = context.l10n.studioPhoneToolsDisabled);
            return;
          }
        }
        final tools = _phoneTools;
        reply = await studioModelReply(
          client: client,
          settings: settings,
          messages: messages,
          stop: turn,
          tools: [
            if (tools != null)
              for (final binding in tools.bindings)
                if (!const {'phone_clipboard', 'phone_android_shell'}.contains(binding.definition.name))
                  binding.definition,
          ],
          execute: tools == null
              ? null
              : (call) {
                  toolDispatched = true;
                  return tools.execute(call);
                },
        );
      }
      if (!current()) return;
      final followReply = !_scroll.hasClients || _scroll.position.extentAfter < 48;
      setState(() {
        _pendingPrompt = null;
        _history.addAll([
          {'role': 'user', 'content': prompt},
          {'role': 'assistant', 'content': reply},
        ]);
        delivered = true;
        _knowledge = null;
      });
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (mounted && followReply && _scroll.hasClients) _scroll.jumpTo(_scroll.position.maxScrollExtent);
      });
    } on RemoteApiException catch (e) {
      if (!current()) return;
      setState(() {
        _needsSignIn = e.code == 'CLOUD_SIGNIN_REQUIRED';
        _error = switch (e.code) {
          'CLOUD_SIGNIN_REQUIRED' => context.l10n.studioVerify,
          'CLOUD_ACCOUNT_LIMIT' || 'CLOUD_KEY_UNAVAILABLE' => context.l10n.studioNoQuota,
          'METHOD_NOT_FOUND' || 'CLOUD_UNAVAILABLE' => context.l10n.studioApiKeyNeeded,
          _ => context.l10n.studioCloudError,
        };
      });
    } on RemoteConnectException catch (e) {
      if (current() && e.code == 'ACCOUNT_AUTH_REQUIRED') {
        await ref.read(relayAccountProvider.notifier).recheck();
      }
      if (current()) setState(() => _error = context.l10n.studioCloudError);
    } catch (e) {
      if (!mounted || !current()) return;
      final l10n = context.l10n;
      setState(() {
        _error = switch (e) {
          _ when toolDispatched => l10n.studioPhoneToolUnconfirmed,
          StudioModelException(status: 401 || 402 || 403) => l10n.studioApiKeyRejected,
          StudioModelException(status: 404) => l10n.studioApiModelUnavailable,
          _ => l10n.studioCloudError,
        };
      });
    } finally {
      if (mounted && !delivered) {
        setState(() {
          _pendingPrompt = null;
          if (_draft.text.isEmpty) _draft.value = draft;
        });
      }
      client?.close();
      unawaited(statusSubscription?.cancel().catchError((Object _) {}));
      final tools = _phoneTools;
      await tools?.close(stopped: turn.isCompleted);
      _phoneTools = null;
      if (mounted) {
        setState(() {
          _turn = null;
          _pendingPrompt = null;
          _usingDirectApi = false;
          if (useTools) _useTools = false;
          if (turn.isCompleted) _error = context.l10n.commonStopped;
        });
      }
    }
  }

  Future<void> _openSources(String scope) async {
    bool current() => mounted && widget.active && !_busy && ref.read(knowledgeScopeProvider) == scope;
    final choice = await showPlusPanel(context, chatActions: false, knowledge: true);
    if (!mounted || !current() || choice is! KnowledgeChoice) return;
    final selection = await pickKnowledgeSources(context, scope, _knowledge);
    if (current() && selection != null) {
      setState(() => _knowledge = selection.local == null && selection.wechat == null ? null : selection);
    }
  }

  @override
  void didUpdateWidget(covariant StudioPhoneChat oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (!widget.active && oldWidget.active && _useTools) _stop();
  }

  @override
  void dispose() {
    _stop(disposing: true);
    _draftFocus.dispose();
    _draft.dispose();
    _scroll.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    final phoneToolsAvailable = ref.watch(androidSystemFeaturesProvider);
    final knowledgeScope = ref.watch(knowledgeScopeProvider);
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 8, 16, 12),
      child: Column(
        children: [
          Expanded(
            child: _history.isEmpty && _pendingPrompt == null && DshThemeStyle.of(context).isStudio
                ? SingleChildScrollView(
                    child: ChatEmptyState(
                      connected: true,
                      onSuggestion: (item) {
                        item.appendTo(_draft);
                        _draftFocus.requestFocus();
                      },
                    ),
                  )
                : ListView.builder(
                    controller: _scroll,
                    itemCount: _history.length + (_pendingPrompt == null ? 0 : 2),
                    itemBuilder: (context, i) {
                      if (i == _history.length + 1) {
                        return const Align(
                          alignment: Alignment.centerLeft,
                          child: Padding(padding: EdgeInsets.all(12), child: DoLoadingMark()),
                        );
                      }
                      final pending = i == _history.length;
                      final message = pending ? {'role': 'user', 'content': _pendingPrompt!} : _history[i];
                      final animate = pending && _animatePending;
                      if (animate) _animatePending = false;
                      return Align(
                        alignment: message['role'] == 'user' ? Alignment.centerRight : Alignment.centerLeft,
                        child: DoSentEntrance(
                          animate: animate,
                          child: Card(
                            child: Padding(
                              padding: const EdgeInsets.all(12),
                              child:
                                  message['role'] == 'assistant' &&
                                      message['content']!.contains('$knowledgeCitationScheme://')
                                  ? MarkdownBody(text: message['content']!)
                                  : SelectableText(message['content']!),
                            ),
                          ),
                        ),
                      );
                    },
                  ),
          ),
          Row(
            children: [
              Expanded(
                child: Align(
                  alignment: AlignmentDirectional.centerStart,
                  child: phoneToolsAvailable
                      ? FilterChip(
                          label: Text(l.studioUsePhoneTools),
                          selected: _useTools,
                          onSelected: _busy || _editingApi || _checkingTools ? null : _setUseTools,
                        )
                      : null,
                ),
              ),
              IconButton(
                tooltip: l.studioModelApi,
                onPressed: _busy || _editingApi || _checkingTools ? null : _editApi,
                icon: const Icon(Icons.key_outlined),
              ),
              if (_history.isNotEmpty)
                IconButton(
                  tooltip: l.studioNew,
                  icon: const Icon(Icons.edit_outlined),
                  onPressed: _busy
                      ? null
                      : () => setState(() {
                          _history.clear();
                          _draft.clear();
                          _error = null;
                          _useTools = false;
                        }),
                ),
            ],
          ),

          if (_needsSignIn)
            TextButton(
              onPressed: _busy
                  ? null
                  : () async {
                      final authorized = await showSelfHostedLogin(context, cloudAuthorization: true);
                      if (mounted && authorized == true) {
                        setState(() {
                          _needsSignIn = false;
                          _error = null;
                        });
                      }
                    },
              child: Text(l.commonSignIn),
            ),
          if (_error case final error?) Text(error, style: TextStyle(color: Theme.of(context).colorScheme.error)),
          if (knowledgeScope != null && _knowledge?.scope == knowledgeScope)
            Align(
              alignment: AlignmentDirectional.centerStart,
              child: InputChip(
                label: Text(
                  _searchingKnowledge ? l.chatMentionSearching : knowledgeSourcesName(_knowledge!),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
                onDeleted: _busy ? null : () => setState(() => _knowledge = null),
              ),
            ),
          Row(
            children: [
              if (knowledgeScope != null) ...[
                AttachButton(onPressed: _busy ? null : () => unawaited(_openSources(knowledgeScope))),
                const SizedBox(width: 8),
              ],
              Expanded(
                child: TextField(
                  controller: _draft,
                  focusNode: _draftFocus,
                  enabled: !_busy,
                  minLines: 1,
                  maxLines: 4,
                  decoration: InputDecoration(hintText: l.studioMessage),
                ),
              ),
              if (_busy && (_usingDirectApi || _searchingKnowledge))
                IconButton(tooltip: l.commonStop, onPressed: _stop, icon: const Icon(Icons.stop))
              else
                IconButton(
                  tooltip: l.studioSend,
                  onPressed: _busy || _editingApi ? null : _send,
                  icon: const Icon(Icons.send),
                ),
            ],
          ),
        ],
      ),
    );
  }
}

class _ModelSettingsDialog extends StatefulWidget {
  const _ModelSettingsDialog({required this.store, required this.storageKey, this.initial});

  final SecretStore store;
  final String storageKey;
  final StudioModelSettings? initial;

  @override
  State<_ModelSettingsDialog> createState() => _ModelSettingsDialogState();
}

class _ModelSettingsDialogState extends State<_ModelSettingsDialog> {
  final _apiKey = TextEditingController();
  late final _model = TextEditingController(text: widget.initial?.model ?? studioDefaultModel);
  bool _saving = false;
  String? _error;

  Future<void> _save({bool clear = false}) async {
    final key = _apiKey.text.trim().isEmpty ? widget.initial?.key ?? '' : _apiKey.text.trim();
    final model = _model.text.trim();
    if (!clear && (!StudioModelSettings.validKey(key) || model.isEmpty || model.length > 128)) {
      setState(() => _error = context.l10n.studioApiKeyInvalid);
      return;
    }
    setState(() => _saving = true);
    try {
      if (clear) {
        await widget.store.delete(widget.storageKey);
      } else {
        await widget.store.write(widget.storageKey, StudioModelSettings(key: key, model: model).encode());
      }
      if (mounted) Navigator.of(context).pop(true);
    } catch (_) {
      if (mounted) {
        setState(() {
          _saving = false;
          _error = context.l10n.commonSaveFailedRetry;
        });
      }
    }
  }

  @override
  void dispose() {
    _apiKey.dispose();
    _model.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    return AlertDialog(
      title: Text(l.studioModelApi),
      scrollable: true,
      content: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.stretch,
        spacing: 12,
        children: [
          Text(Uri.parse(studioModelUrl).host),
          TextField(
            controller: _apiKey,
            obscureText: true,
            autocorrect: false,
            enableSuggestions: false,
            enabled: !_saving,
            decoration: const InputDecoration(labelText: 'API Key'),
          ),
          TextField(
            controller: _model,
            enabled: !_saving,
            decoration: InputDecoration(labelText: l.studioModelName),
          ),
          if (_error case final error?) Text(error, style: TextStyle(color: Theme.of(context).colorScheme.error)),
        ],
      ),
      actions: [
        if (widget.initial != null)
          TextButton(onPressed: _saving ? null : () => _save(clear: true), child: Text(l.studioClearApiKey)),
        TextButton(onPressed: _saving ? null : () => Navigator.of(context).pop(), child: Text(l.commonCancel)),
        FilledButton(onPressed: _saving ? null : _save, child: Text(l.commonSave)),
      ],
    );
  }
}

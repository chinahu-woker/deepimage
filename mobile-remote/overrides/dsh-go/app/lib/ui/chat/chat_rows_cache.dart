import 'package:dsh_client/dsh_client.dart';
import 'package:flutter/foundation.dart';

import '../../state/artifacts.dart';
import '../../state/chat_state.dart';
import 'chat_rows.dart';
import 'tool_view.dart' show ToolCardPlacement, hasToolCard;

/// Keeps historical row objects and their key index while a draft streams
/// (reply text, thinking, a tool call's arguments). Structural changes still
/// go through [deriveRows], including a draft commit, tool update, history
/// page, turn completion, or changed pending cards.
class ChatRowsCache {
  ChatRowsCache({this.foldActivity = false});
  final bool foldActivity;
  ChatState? _state;
  bool _foldTurns = false;
  bool _compactTools = false;
  bool _collapseActivity = false;
  List<TurnArtifacts> _artifacts = const [];
  List<ChatRow> _rows = const [];
  Map<String, int> _index = const {};

  Map<String, int> get index => _index;

  /// The last [update] changed nothing but the streaming draft's row: every
  /// other row object is the one it was, and so is everything they show.
  bool get onlyDraftChanged => _onlyDraftChanged;
  bool _onlyDraftChanged = false;

  List<ChatRow> update(
    ChatState state, {
    required bool foldTurns,
    List<TurnArtifacts> artifacts = const [],
    bool compactTools = false,
    bool collapseActivity = false,
  }) {
    final previous = _state;
    _onlyDraftChanged = false;
    List<ChatRow>? reused;
    if (previous != null &&
        foldTurns == _foldTurns &&
        compactTools == _compactTools &&
        collapseActivity == _collapseActivity &&
        listEquals(artifacts, _artifacts) &&
        state.running == previous.running &&
        listEquals(state.approvals, previous.approvals) &&
        listEquals(state.questions, previous.questions) &&
        listEquals(state.pending, previous.pending) &&
        setEquals(state.autoAnswered, previous.autoAnswered) &&
        listEquals(state.commands, previous.commands) &&
        listEquals(state.turns, previous.turns)) {
      reused = _reuseTail(previous.items, state.items, running: state.running);
    }
    _state = state;
    _foldTurns = foldTurns;
    _compactTools = compactTools;
    _collapseActivity = collapseActivity;
    _artifacts = artifacts;
    if (reused != null) {
      _rows = reused;
    } else {
      _rows = deriveRows(
        items: state.items,
        approvals: state.approvals,
        questions: state.questions,
        pending: state.pending,
        running: state.running,
        autoAnswered: state.autoAnswered,
        commands: state.commands,
        turns: state.turns,
        foldTurns: foldTurns,
        artifacts: artifacts,
        compactTools: compactTools,
        foldActivity: foldActivity && !compactTools,
        collapseActivity: collapseActivity,
      );
      _index = {for (var i = 0; i < _rows.length; i++) _rows[i].key: i};
    }
    return _rows;
  }

  List<ChatRow>? _reuseTail(List<ChatItem> previous, List<ChatItem> items, {required bool running}) {
    if (identical(previous, items)) {
      // A cached live projection is the same unchanged draft the value check
      // below used to find. Keep its historical widgets across status updates.
      _onlyDraftChanged = running && items.isNotEmpty && _isDraft(items.last);
      return _rows;
    }
    if (previous.length != items.length) return null;
    // The transcript reuses durable ChatItems across deltas and makes the
    // streaming draft's items (no seq yet, at the end) anew when they change.
    // Only skip history the transcript guarantees is the same snapshot.
    var start = ChatTranscript.sharedHistoryLength(previous, items);
    while (start < items.length && identical(previous[start], items[start])) {
      start++;
    }
    if (start == items.length) return _rows;
    if (!running) return null;
    var rows = _rows;
    for (var i = start; i < items.length; i++) {
      final before = previous[i];
      final after = items[i];
      if (!_isDraft(before) || !_isDraft(after) || before.key != after.key) return null;
      // Made anew but the same: the row keeps the item it has.
      if (_sameDraft(before, after)) continue;
      final next = _replaceDraft(rows, before, after);
      if (next == null) return null;
      rows = next;
    }
    _onlyDraftChanged = true;
    return rows;
  }

  /// A streaming reply or a tool call whose arguments are still coming.
  static bool _isDraft(ChatItem item) => switch (item) {
    AssistantChatItem(:final seq, :final streaming) => seq == null && streaming,
    ToolChatItem(:final seq, :final status) =>
      seq == null &&
          (status == ToolStatus.streaming || status == ToolStatus.running) &&
          item.resultParts.isEmpty &&
          item.meta == null &&
          item.pendingApproval == null,
    _ => false,
  };

  /// What a draft is made of ([ChatTranscript] gives drafts nothing else).
  static bool _sameDraft(ChatItem a, ChatItem b) => switch ((a, b)) {
    (final AssistantChatItem a, final AssistantChatItem b) =>
      a.id == b.id && a.key == b.key && a.text == b.text && a.reasoning == b.reasoning && a.streaming == b.streaming,
    (final ToolChatItem a, final ToolChatItem b) =>
      a.callId == b.callId && a.name == b.name && a.arguments == b.arguments && a.status == b.status,
    _ => false,
  };

  /// [rows] with the row showing draft [before] showing [after] instead, or
  /// null when that row is not a plain draft row. Running drafts are not
  /// folded, given a copy action or a card (a draft call has no result yet),
  /// and the number of calls in a run is unchanged: nothing else moves.
  List<ChatRow>? _replaceDraft(List<ChatRow> rows, ChatItem before, ChatItem after) {
    if (_collapseActivity && after is ToolChatItem && hasToolCard(after)) return null;
    if (_collapseActivity && before is AssistantChatItem && after is AssistantChatItem) {
      final splitBefore = before.reasoning.trim().isNotEmpty && before.text.trim().isNotEmpty;
      final splitAfter = after.reasoning.trim().isNotEmpty && after.text.trim().isNotEmpty;
      if (splitBefore != splitAfter) return null;
      if (splitBefore) {
        if (before.reasoning != after.reasoning) return null;
        before = splitAssistantReasoning(before).$2;
        after = splitAssistantReasoning(after).$2;
      }
    }
    final at = _index[before.key];
    if (at != null) {
      switch ((rows[at], after)) {
        case (final AssistantRow row, final AssistantChatItem after)
            when !row.showActions && row.footnote == null && _sameDraft(row.item, before):
          return [...rows]..[at] = AssistantRow(after);
        case (final ToolCallRow row, final ToolChatItem after)
            when row.card == ToolCardPlacement.inline && _sameDraft(row.item, before):
          return [...rows]..[at] = ToolCallRow(after);
        default:
          return null;
      }
    }
    // Streaming reasoning or a tool call inside a disclosure at the tail.
    for (var i = rows.length - 1; i >= 0; i--) {
      if (rows[i] case final ActivityRunRow run when _collapseActivity) {
        final j = run.steps.indexWhere((step) => step.key == before.key);
        if (j < 0) continue;
        final step = run.steps[j];
        final replacement = switch ((step, after)) {
          (final AssistantRow row, final AssistantChatItem item)
              when !row.showActions &&
                  row.footnote == null &&
                  item.text.trim().isEmpty &&
                  item.reasoning.trim().isNotEmpty &&
                  _sameDraft(row.item, before) =>
            AssistantRow(item),
          (final ToolCallRow row, final ToolChatItem item)
              when row.card == ToolCardPlacement.inline && _sameDraft(row.item, before) =>
            ToolCallRow(item),
          _ => null,
        };
        if (replacement == null) return null;
        final steps = [...run.steps]..[j] = replacement;
        return [...rows]..[i] = ActivityRunRow(List.unmodifiable(steps), anchor: run.anchor);
      }
      if (rows[i] case final ToolGroupRow group when after is ToolChatItem) {
        final j = group.tools.indexWhere((tool) => tool.key == before.key);
        // Another group (an earlier run of calls) may hold the draft.
        if (j < 0) continue;
        if (!_sameDraft(group.tools[j], before)) return null;
        final tools = [...group.tools]..[j] = after;
        return [...rows]..[i] = ToolGroupRow(tools, live: group.live);
      }
    }
    return null;
  }
}

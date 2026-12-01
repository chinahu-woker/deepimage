import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../knowledge/knowledge_page.dart';
import '../../l10n/l10n.dart';
import '../../launch/launch_state.dart';
import '../../launch/startup_trace.dart';
import '../remote/login_entrance.dart';
import '../../state/app_info.dart';
import '../../state/connection_state.dart';
import '../../state/hosts_state.dart';
import '../../state/studio_account_state.dart';
import '../../state/studio_engine_startup.dart';
import '../common/empty_view.dart';
import '../fx/waves/distortion_wave.dart';
import '../remote/deepoperation_login_sheet.dart';
import '../remote/remote_screen.dart';
import '../shell/home_shell.dart';
import '../update/update_launch_check.dart';
import '../shell/page_frame.dart';
import '../theme/app_icons.dart';
import 'studio_phone_chat.dart';
import 'studio_newapi.dart';
import 'studio_workspace.dart';

/// Both modes use the same signed-in relay account. Only computer mode
/// opens a Harness connection.
class StudioPage extends ConsumerStatefulWidget {
  const StudioPage({super.key, this.remoteHome});

  final Widget? remoteHome;

  @override
  ConsumerState<StudioPage> createState() => _StudioPageState();
}

class _StudioPageState extends ConsumerState<StudioPage> {
  late final StreamSubscription<void> _sessionKicks;
  AppLifecycleListener? _lifecycle;

  @override
  void initState() {
    super.initState();
    if (studioDirectAccountEnabled) {
      void setForeground(bool visible) => ref.read(studioAccountProvider.notifier).setForeground(visible);
      final state = WidgetsBinding.instance.lifecycleState;
      if (state == AppLifecycleState.hidden || state == AppLifecycleState.paused) setForeground(false);
      _lifecycle = AppLifecycleListener(onHide: () => setForeground(false), onResume: () => setForeground(true));
    }
    _sessionKicks = ref.read(networkKicksProvider).listen((_) {
      if (!mounted) return;
      if (studioDirectAccountEnabled) {
        final account = ref.read(studioAccountProvider);
        if (account.hasError && !account.hasValue) {
          ref.invalidate(studioAccountProvider);
        } else {
          unawaited(ref.read(studioAccountProvider.notifier).syncModels(automatic: true));
        }
        return;
      }
      final account = ref.read(relayAccountProvider);
      if (AppInfo.studioLocalRuntime && account.hasError && !account.hasValue) {
        ref.invalidate(relayAccountProvider);
      } else {
        unawaited(ref.read(relayAccountProvider.notifier).refresh());
      }
    });
  }

  @override
  void dispose() {
    _lifecycle?.dispose();
    unawaited(_sessionKicks.cancel());
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    if (AppInfo.studioLocalRuntime) ref.watch(studioEngineStartupProvider.select((_) => null));
    // Release the system cover as soon as Flutter can draw the startup stage.
    // Account restoration continues behind the handwritten mark.
    WidgetsBinding.instance.addPostFrameCallback((_) {
      final launch = LaunchController.active.value;
      if (launch == null) {
        StartupTrace.mark('studio first frame');
        StartupTrace.finished();
      } else {
        launch.ready(waitsForEngine: false);
      }
    });
    final page = studioDirectAccountEnabled ? _directPage(context) : _relayPage(context);
    return Stack(
      fit: StackFit.expand,
      children: [
        StudioStartup(page: page, revealLogin: page is DeepOperationLoginPage && !page.sessionExpired),
        if (AppInfo.deepOperationRelay) const UpdateLaunchCheck(),
      ],
    );
  }

  Widget? _relayPage(BuildContext context) {
    final account = ref.watch(relayAccountProvider);
    ref.listen(relayAccountProvider, (previous, next) {
      if (previous?.value?.signedIn != true || next.value?.signedIn != false) return;
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (!mounted || ref.read(relayAccountProvider).value?.signedIn != false) return;
        if (AppInfo.studioLocalRuntime) ref.read(activeHostProvider.notifier).showStudioComputer(false);
        Navigator.of(context, rootNavigator: true).popUntil((route) => route.isFirst);
      });
    });
    final user = account.value?.user;
    if (user != null) {
      if (AppInfo.studioLocalRuntime) {
        return StudioWorkspace(key: ValueKey(ref.watch(studioAccountScopeProvider)), remoteHome: widget.remoteHome);
      }
      return _SignedInStudio(
        key: ValueKey(user.id),
        accountId: user.accountIdentity ?? user.id,
        remoteHome: widget.remoteHome,
      );
    }
    if (account.isLoading && !account.hasValue) {
      return null;
    }
    if (AppInfo.studioLocalRuntime && account.hasError && !account.hasValue) {
      return Scaffold(
        body: SafeArea(
          child: Center(
            child: EmptyView(
              icon: AppIcons.account,
              title: context.l10n.studioSessionReadFailed,
              actionLabel: context.l10n.commonRetry,
              onAction: () => ref.invalidate(relayAccountProvider),
            ),
          ),
        ),
      );
    }
    return DeepOperationLoginPage(sessionExpired: account.value?.sessionExpired ?? false);
  }

  Widget? _directPage(BuildContext context) {
    final account = ref.watch(studioAccountProvider);
    ref.listen(studioAccountProvider.select((value) => value.value?.identity), (previous, next) {
      if (next == null && previous != null) {
        WidgetsBinding.instance.addPostFrameCallback((_) {
          if (!mounted || ref.read(studioAccountProvider).value != null) return;
          ref.read(activeHostProvider.notifier).showStudioComputer(false);
          Navigator.of(context, rootNavigator: true).popUntil((route) => route.isFirst);
        });
      }
    });
    if (account.value case final user?) {
      return StudioWorkspace(key: ValueKey(user.identity), remoteHome: widget.remoteHome);
    }
    if (account.isLoading && !account.hasValue) {
      return null;
    }
    if (account.hasError && !account.hasValue) {
      return Scaffold(
        body: SafeArea(
          child: Center(
            child: EmptyView(
              icon: AppIcons.account,
              title: context.l10n.studioSessionReadFailed,
              actionLabel: context.l10n.commonRetry,
              onAction: () => ref.invalidate(studioAccountProvider),
            ),
          ),
        ),
      );
    }
    return DeepOperationLoginPage(sessionExpired: ref.read(studioAccountProvider.notifier).expired);
  }
}

class _SignedInStudio extends ConsumerStatefulWidget {
  const _SignedInStudio({super.key, required this.accountId, this.remoteHome});

  final String accountId;

  final Widget? remoteHome;

  @override
  ConsumerState<_SignedInStudio> createState() => _SignedInStudioState();
}

class _SignedInStudioState extends ConsumerState<_SignedInStudio> {
  final _stageKey = GlobalKey();
  Rect? _source;
  bool _showComputer = false;
  bool _keepComputer = false;

  @override
  void initState() {
    super.initState();
    ref.read(activeHostProvider);
  }

  void _switchMode(BuildContext button, {required bool fromComputer}) {
    if (_showComputer != fromComputer) return;
    final stageBox = _stageKey.currentContext!.findRenderObject()! as RenderBox;
    final buttonBox = button.findRenderObject()! as RenderBox;
    final source = buttonBox.localToGlobal(Offset.zero, ancestor: stageBox) & buttonBox.size;
    FocusManager.instance.primaryFocus?.unfocus();
    HapticFeedback.selectionClick();
    setState(() {
      _source = source;
      _showComputer = !fromComputer;
      _keepComputer = true;
    });
  }

  Widget _modeButton({required bool computer, required IconData icon, required String tooltip, bool grouped = false}) =>
      Builder(
        builder: (context) => GlassIconButton(
          icon: icon,
          tooltip: tooltip,
          grouped: grouped,
          onPressed: () => _switchMode(context, fromComputer: computer),
        ),
      );

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    return Scaffold(
      body: DistortionWave(
        key: _stageKey,
        isRevealed: _showComputer,
        source: _source,
        style: studioModeWave,
        onFinish: () {
          if (!_showComputer) setState(() => _keepComputer = false);
        },
        content: Scaffold(
          appBar: AppBar(
            title: Text(l10n.studioChat),
            actions: [
              IconButton(
                icon: const Icon(Icons.library_books_outlined),
                tooltip: knowledgeTitle(context),
                onPressed: () => openKnowledge(context),
              ),
              Padding(
                padding: const EdgeInsetsDirectional.only(end: 12),
                child: _modeButton(
                  computer: false,
                  icon: AppIcons.chat,
                  tooltip: l10n.studioSwitchMode(l10n.deepOperationConnectComputer),
                ),
              ),
            ],
          ),
          body: SafeArea(
            child: StudioPhoneChat(accountId: widget.accountId, active: !_showComputer),
          ),
        ),
        revealed: _keepComputer
            ? _ComputerPane(
                home: widget.remoteHome,
                headerAction: _modeButton(
                  computer: true,
                  icon: AppIcons.computer,
                  tooltip: l10n.studioSwitchMode(l10n.studioChat),
                  grouped: true,
                ),
                headerBack: _modeButton(computer: true, icon: AppIcons.back, tooltip: l10n.commonBack),
              )
            : const SizedBox.expand(),
      ),
    );
  }
}

class _ComputerPane extends ConsumerWidget {
  const _ComputerPane({this.home, required this.headerAction, required this.headerBack});

  final Widget? home;
  final Widget headerAction;
  final Widget headerBack;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final host = ref.watch(activeHostProvider);
    if (host.kind == HostKind.relay) {
      ref.watch(remoteConnectionProvider(host).select((_) => null));
      final needsAttention = ref.watch(
        hostLinkStatusProvider(host)
            .select((value) => value.value?.phase == HostLinkPhase.failed && value.value?.error?.retryable == false),
      );
      if (!needsAttention) return home ?? HomeShell(headerAction: headerAction);
    }
    return RemoteScreen(headerAction: headerAction, headerBack: headerBack);
  }
}

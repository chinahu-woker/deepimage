import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../common/do_page_loading.dart';
import '../../knowledge/knowledge_page.dart';
import '../../l10n/l10n.dart';
import '../../state/connection_state.dart';
import '../../state/studio_engine_startup.dart';
import '../../state/hosts_state.dart';
import '../../state/studio_account_state.dart';
import '../../state/managed_search_state.dart';
import '../../state/sessions_state.dart';
import '../../ui_config/ui_skill.dart';
import '../fx/waves/distortion_wave.dart';
import '../remote/remote_screen.dart';
import '../remote/deepoperation_login_sheet.dart';
import '../shell/home_shell.dart';
import '../shell/page_frame.dart';
import '../theme/app_icons.dart';
import '../theme/motion.dart';
import '../theme/theme_style.dart';
import 'studio_device_action.dart';
import 'studio_newapi.dart';
import 'studio_relay_config.dart';

// Resolve the saved local conversation alongside access checks before the
// first shell can paint a new-chat home for a returning conversation.
final _initialSessionProvider = FutureProvider.autoDispose<void>((ref) {
  ref.watch(studioAccountScopeProvider);
  return ref.watch(currentSessionProvider.notifier).studioRestore;
});

final studioModeWave = DistortionWaveStyle.center.copyWith(
  anticipation: 0.02,
  travel: 0.46,
  linger: 0.02,
  rimFade: 0.18,
  hairlineLinger: 0.02,
  hairlineFade: 0.18,
  particleCount: 8,
  particleLife: 0.20,
  returnSpeed: 1.18,
);

/// Phone and paired computer share one HomeShell. Only its host changes.
class StudioWorkspace extends ConsumerStatefulWidget {
  const StudioWorkspace({super.key, this.remoteHome});

  final Widget? remoteHome;

  @override
  ConsumerState<StudioWorkspace> createState() => _StudioWorkspaceState();
}

class _StudioWorkspaceState extends ConsumerState<StudioWorkspace> with SingleTickerProviderStateMixin {
  late final _entrance = AnimationController(vsync: this, duration: AppMotion.standard);
  Offset _startOffset = const Offset(0, 8);
  bool _started = false;
  bool _openedWorkspace = false;
  int _switchGeneration = 0;
  bool _computer = false;
  bool _checkingComputer = false;
  Future<bool>? _computerAuthorization;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!mounted) return;
      if (studioDirectAccountEnabled) {
        // Restore the paired account and device list while the phone chat is
        // already visible, so opening the computer needn't start that work.
        ref.read(relayAccountProvider);
        unawaited(ref.read(studioAccountProvider.notifier).syncModels(automatic: true));
      }
    });
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (AppMotion.navigationReduced(context)) {
      _entrance.value = 1;
    } else if (!_started) {
      _entrance.forward();
    }
    _started = true;
  }

  Offset get _offset => _startOffset * (1 - AppMotion.enter.transform(_entrance.value));

  void _showMode(bool computer) {
    if (_computer == computer) return;
    final direction = Directionality.of(context) == TextDirection.rtl ? -1 : 1;
    // A second tap takes over at the current position; only one chat stays live.
    final start = _entrance.isAnimating ? _offset : Offset((computer ? 16.0 : -16.0) * direction, 0);
    setState(() {
      _computer = computer;
      _startOffset = start;
    });
    if (AppMotion.navigationReduced(context)) {
      _entrance.value = 1;
    } else {
      _entrance.forward(from: 0);
    }
  }

  Future<void> _switchMode({required bool fromComputer}) async {
    if (_computer != fromComputer) return;
    final generation = ++_switchGeneration;
    if (_checkingComputer) {
      setState(() => _checkingComputer = false);
      return;
    }
    FocusManager.instance.primaryFocus?.unfocus();
    unawaited(HapticFeedback.selectionClick());
    final hosts = ref.read(activeHostProvider.notifier);
    final container = ProviderScope.containerOf(context, listen: false);
    final checkAccount = !fromComputer && studioDirectAccountEnabled;
    Future<bool>? authorization;
    if (checkAccount) {
      setState(() => _checkingComputer = true);
      authorization = _computerAuthorization ??= ensureStudioComputerAccount(container).whenComplete(() {
        _computerAuthorization = null;
      });
    }
    await hosts.ready;
    if (!mounted || generation != _switchGeneration) return;
    Set<String>? allowedHosts;
    if (authorization != null) {
      final ready = await authorization;
      if (!mounted || generation != _switchGeneration) return;
      final account = container.read(relayAccountProvider).value;
      final owner = container.read(studioAccountProvider).value?.identity;
      allowedHosts =
          ready && owner != null && account != null && !account.sessionExpired && account.user?.accountIdentity == owner
          ? account.hosts.map((host) => host.id).toSet()
          : {};

      setState(() => _checkingComputer = false);
    }
    hosts.showStudioComputer(!fromComputer, allowedHosts: allowedHosts);
    _showMode(!fromComputer);
  }

  @override
  void dispose() {
    _entrance.dispose();
    super.dispose();
  }

  Widget _modeButton({required bool fromComputer, bool back = false}) => Builder(
    builder: (context) {
      final l = context.l10n;
      final icon = back
          ? AppIcons.back
          : fromComputer
          ? AppIcons.computer
          : Icons.smartphone_outlined;
      final tooltip = back
          ? l.commonBack
          : l.studioSwitchMode(fromComputer ? l.studioChat : l.deepOperationConnectComputer);
      void switchMode() => unawaited(_switchMode(fromComputer: fromComputer));
      if (!back && DshThemeStyle.of(context).isStudio) {
        final scheme = Theme.of(context).colorScheme;
        return IconButton(
          tooltip: tooltip,
          onPressed: switchMode,
          style: IconButton.styleFrom(
            fixedSize: const Size(40, 44),
            minimumSize: const Size(40, 44),
            tapTargetSize: MaterialTapTargetSize.shrinkWrap,
          ),
          icon: DecoratedBox(
            decoration: BoxDecoration(
              color: scheme.brightness == Brightness.dark
                  ? scheme.surfaceContainerHigh
                  : fromComputer
                  ? const Color(0xFFE5E9DB)
                  : const Color(0xFFEEE8DA),
              border: Border.all(
                color: scheme.brightness == Brightness.dark
                    ? scheme.outlineVariant
                    : fromComputer
                    ? const Color(0xFFCBD2BB)
                    : const Color(0xFFDCD4C3),
              ),
              borderRadius: BorderRadius.circular(13),
            ),
            child: SizedBox.square(dimension: 40, child: Icon(icon, size: 19)),
          ),
          padding: EdgeInsets.zero,
        );
      }
      return GlassIconButton(icon: icon, tooltip: tooltip, grouped: !back, onPressed: switchMode);
    },
  );

  @override
  Widget build(BuildContext context) {
    // The same runtime setup and bundled skills used by dsh-Go's onboarding.
    final access = ref.watch(studioWorkspaceAccessProvider);
    final restoringSession = ref.watch(_initialSessionProvider).isLoading;
    ref.watch(studioEngineStartupProvider);
    ref.listen(studioEngineModelSetupProvider, (_, _) {});
    ref.listen(managedSearchSetupProvider, (_, _) {});
    ref.listen(uiSkillAutoInstallProvider, (_, _) {});
    ref.listen(activeHostProvider, (previous, next) {
      if (previous == next) return;
      if (_checkingComputer) {
        _switchGeneration++;
        setState(() => _checkingComputer = false);
      }
      final computer = next.kind == HostKind.relay;
      if (computer != _computer) {
        _showMode(computer);
      }
    });
    final host = ref.watch(activeHostProvider);
    final waitingForWorkspace = !access.hasError && (restoringSession || access.isLoading);
    if (!_computer && waitingForWorkspace && !_openedWorkspace) return const DoFullScreenLoading();
    if (!waitingForWorkspace && access.value == true) _openedWorkspace = true;
    final switchButton = _modeButton(fromComputer: _computer);
    final knowledgeButton = DshThemeStyle.of(context).isStudio
        ? IconButton(
            icon: const Icon(Icons.library_books_outlined, size: 19),
            tooltip: knowledgeTitle(context),
            onPressed: () => openKnowledge(context),
          )
        : GlassIconButton(
            icon: Icons.library_books_outlined,
            tooltip: knowledgeTitle(context),
            onPressed: () => openKnowledge(context),
          );
    final Widget page;
    if (_computer) {
      var needsPairing = host.kind != HostKind.relay;
      if (!needsPairing) {
        ref.watch(remoteConnectionProvider(host).select((_) => null));
        needsPairing = ref.watch(
          hostLinkStatusProvider(host).select((value) {
            final status = value.value;
            return status?.phase == HostLinkPhase.failed && status?.error?.retryable == false;
          }),
        );
      }
      page = needsPairing
          ? RemoteScreen(headerAction: switchButton, headerBack: _modeButton(fromComputer: true, back: true))
          : widget.remoteHome ?? HomeShell(headerAction: switchButton);
    } else if (!waitingForWorkspace && (access.hasError || access.value != true)) {
      final l = context.l10n;
      page = Scaffold(
        appBar: AppBar(title: Text(l.studioChat), actions: [knowledgeButton, switchButton]),
        body: Center(
          child: Padding(
            padding: const EdgeInsets.all(24),
            child: access.hasError
                ? Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      if (access.error is PlatformException &&
                          (access.error as PlatformException).code == 'workspace_restart_required')
                        Text(l.studioWorkspaceRestartRequired, textAlign: TextAlign.center),
                      TextButton(
                        onPressed: () => ref.invalidate(studioWorkspaceAccessProvider),
                        child: Text(l.commonRetry),
                      ),
                    ],
                  )
                : Text(l.studioWorkspaceOwner, textAlign: TextAlign.center),
          ),
        ),
      );
    } else {
      page = HomeShell(
        headerAction: DshThemeStyle.of(context).isStudio
            ? switchButton
            : Row(mainAxisSize: MainAxisSize.min, children: [knowledgeButton, switchButton]),
      );
    }
    return DoLoadingGate(
      loading: !_computer && waitingForWorkspace,
      child: Scaffold(
        body: Stack(
          fit: StackFit.expand,
          children: [
            AnimatedBuilder(
              animation: _entrance,
              child: StudioDeviceAction(
                onSwitch: (_) => _switchMode(fromComputer: _computer),
                child: RepaintBoundary(child: page),
              ),
              builder: (_, child) => Transform.translate(offset: _offset, child: child),
            ),
            if (_checkingComputer) ...[
              Center(
                child: Material(
                  color: Theme.of(context).colorScheme.surface,
                  elevation: 2,
                  borderRadius: BorderRadius.circular(16),
                  child: Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        const SizedBox.square(dimension: 18, child: CircularProgressIndicator(strokeWidth: 2)),
                        const SizedBox(width: 12),
                        Text(context.l10n.deepOperationConnectComputer),
                        IconButton(
                          tooltip: context.l10n.commonCancel,
                          icon: const Icon(Icons.close, size: 18),
                          onPressed: () => _switchMode(fromComputer: false),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }
}

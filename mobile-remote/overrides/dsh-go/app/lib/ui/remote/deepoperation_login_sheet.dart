import 'dart:async';

import 'package:dsh_remote/dsh_remote.dart' show RemoteApiException, RemoteConnectException;
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:url_launcher/url_launcher.dart';

import '../common/do_page_loading.dart';
import '../../l10n/l10n.dart';
import '../../remote/relay/dsh_remote_backend.dart';
import '../../state/app_info.dart';
import '../../state/hosts_state.dart';
import '../../state/studio_account_state.dart';
import '../../state/connection_state.dart';
import 'login_entrance.dart';
import '../common/app_sheet.dart';
import '../common/sheet_title_bar.dart';

import '../theme/theme.dart';
import '../studio/studio_newapi.dart';
import '../studio/studio_model.dart';
import '../studio/studio_relay_config.dart';

/// Reuses the account form when a session or cloud grant needs renewal.
Future<bool?> showDeepOperationLogin(BuildContext context, {bool cloudAuthorization = false}) async {
  final container = ProviderScope.containerOf(context, listen: false);
  if (studioDirectAccountEnabled && container.read(studioAccountProvider).value != null) {
    final ok = cloudAuthorization
        ? await container.read(studioAccountProvider.notifier).syncModels()
        : await ensureStudioComputerAccount(container);
    if (ok && cloudAuthorization && context.mounted && container.read(studioRelayReadyProvider) == false) {
      container.invalidate(studioEngineModelSetupProvider);
    }
    final phase = cloudAuthorization && context.mounted ? container.read(studioModelSyncProvider).phase : null;
    if (!ok &&
        context.mounted &&
        phase != StudioModelSyncPhase.serverUnavailable &&
        phase != StudioModelSyncPhase.syncing) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(
            cloudAuthorization ? context.l10n.studioSyncModelsFailed : context.l10n.deepOperationPairNetwork,
          ),
        ),
      );
    }
    return ok;
  }
  if (AppInfo.studioLocalRuntime) {
    final navigator = Navigator.of(context, rootNavigator: true);
    if (cloudAuthorization) navigator.popUntil((route) => route is PageRoute);
    return navigator.push<bool>(
      MaterialPageRoute(
        fullscreenDialog: true,
        builder: (page) => DeepOperationLoginPage(
          cloudAuthorization: cloudAuthorization,
          onSuccess: () {
            if (ModalRoute.of(page)?.isCurrent == true) navigator.pop(true);
          },
        ),
      ),
    );
  }
  return showAppSheet<bool>(
    context,
    dismissal: SheetDismissal.button,
    isScrollControlled: true,
    builder: (sheet) => Padding(
      padding: EdgeInsets.only(bottom: MediaQuery.viewInsetsOf(sheet).bottom),
      child: SafeArea(
        top: false,
        child: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              SheetTitleBar(sheet.l10n.commonSignIn),
              Padding(
                padding: const EdgeInsets.fromLTRB(SheetTitleBar.inset, 0, SheetTitleBar.inset, 16),
                child: DeepOperationLoginForm(
                  cloudAuthorization: cloudAuthorization,
                  onSuccess: () => Navigator.of(sheet).pop(true),
                ),
              ),
            ],
          ),
        ),
      ),
    ),
  );
}

/// Computer pairing still uses the Relay transport. The phone's model session
/// opens before this step and never waits for its result.
Future<bool> ensureStudioComputerAccount(ProviderContainer container) async {
  final owner = container.read(studioAccountProvider).value?.identity;
  if (owner == null) return false;
  try {
    final controller = container.read(studioAccountProvider.notifier);
    final revision = controller.sessionRevision;
    final backend = container.read(relayBackendProvider);
    if (backend is! DshRemoteRelayBackend || backend.account.serverUrl.origin != Uri.parse(defaultRelayServer).origin) {
      return false;
    }
    bool current() =>
        controller.sessionRevision == revision &&
        container.read(studioAccountProvider).value?.identity == owner &&
        identical(backend, container.read(relayBackendProvider));
    final cached = container.read(relayAccountProvider).value;
    if (cached?.sessionExpired == false && cached?.user?.accountIdentity == owner && current()) return true;
    final known = (await container.read(relayAccountProvider.future)).user;
    if (!current()) return false;
    if (known?.accountIdentity == owner) return true;
    final access = await controller.accessToken();
    if (!current()) return false;
    final grant = await backend.account.api.exchangeNewApiAccess(access);
    if (!current() || grant.account != owner) return false;
    await backend.account.authorizeCurrentAccountToken(grant.token, grant.account, current: current);
    if (!current()) return false;
    container.invalidate(relayAccountProvider);
    final linked = (await container.read(relayAccountProvider.future)).user;
    return current() && linked?.accountIdentity == owner;
  } catch (_) {
    return false;
  }
}

class DeepOperationLoginPage extends StatelessWidget {
  const DeepOperationLoginPage({
    super.key,
    this.cloudAuthorization = false,
    this.sessionExpired = false,
    this.onSuccess,
  });

  final bool cloudAuthorization;
  final bool sessionExpired;
  final VoidCallback? onSuccess;

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final clock = StudioStartup.loginClockOf(context);
    final keyboardOpen = MediaQuery.viewInsetsOf(context).bottom > 0;
    return Scaffold(
      appBar: onSuccess == null
          ? null
          : AppBar(title: Text(cloudAuthorization ? l10n.studioAuthorizeModel : l10n.commonSignIn)),
      body: Stack(
        fit: StackFit.expand,
        children: [
          if (clock != kAlwaysCompleteAnimation)
            AnimatedBuilder(
              animation: clock,
              child: const FrostedLoadingSurface(blurBackdrop: false, child: SizedBox.expand()),
              builder: (_, child) => clock.value < .72
                  ? Opacity(opacity: 1 - const Interval(.59, .72).transform(clock.value), child: child)
                  : const SizedBox.shrink(),
            ),
          IgnorePointer(
            child: LoginReveal(
              clock,
              background: true,
              child: AppBackdrop(
                child: Opacity(
                  opacity: Theme.of(context).brightness == Brightness.dark ? .45 : 1,
                  child: Image.asset('assets/do/edges.png', fit: BoxFit.fill, excludeFromSemantics: true),
                ),
              ),
            ),
          ),
          SafeArea(
            child: LayoutBuilder(
              builder: (context, constraints) => SingleChildScrollView(
                padding: const EdgeInsets.symmetric(horizontal: 36, vertical: 24),
                child: ConstrainedBox(
                  constraints: BoxConstraints(
                    minHeight: (constraints.maxHeight - 48).clamp(0, double.infinity).toDouble(),
                  ),
                  child: Align(
                    alignment: const Alignment(0, -.53),
                    child: ConstrainedBox(
                      constraints: const BoxConstraints(maxWidth: 342),
                      child: Column(
                        mainAxisSize: MainAxisSize.min,
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        children: [
                          LoginMarkEntrance(clock),
                          LoginReveal(
                            clock,
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.stretch,
                              children: [
                                FractionallySizedBox(
                                  widthFactor: .82,
                                  child: FittedBox(
                                    fit: BoxFit.fitWidth,
                                    child: Text(
                                      'DeepOperation',
                                      maxLines: 1,
                                      style: Theme.of(context).textTheme.displaySmall?.copyWith(
                                        fontSize: 48,
                                        height: 1,
                                        fontWeight: FontWeight.w800,
                                        letterSpacing: -2.2,
                                      ),
                                    ),
                                  ),
                                ),
                                const SizedBox(height: 6),
                                TickerMode(enabled: !keyboardOpen, child: const _LoginSlogans()),
                                SizedBox(height: constraints.maxHeight < 500 ? 20 : 46),
                                if (sessionExpired) ...[
                                  Text(l10n.remoteErrRelaySignInExpired, textAlign: TextAlign.center),
                                  const SizedBox(height: 16),
                                ],
                                DeepOperationLoginForm(cloudAuthorization: cloudAuthorization, onSuccess: onSuccess),
                              ],
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _LoginSlogans extends StatefulWidget {
  const _LoginSlogans();

  @override
  State<_LoginSlogans> createState() => _LoginSlogansState();
}

class _LoginSlogansState extends State<_LoginSlogans> {
  Timer? _timer;
  int _turn = 0;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    final reduced = AppMotion.reduced(context);
    if (reduced || !TickerMode.valuesOf(context).enabled) {
      _timer?.cancel();
      _timer = null;
      if (reduced) _turn = 0;
    } else {
      _timer ??= Timer.periodic(const Duration(seconds: 4), (_) => setState(() => _turn++));
    }
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final lines = [
      l10n.studioLoginDo,
      l10n.studioLoginBridge,
      l10n.studioLoginFreshIdea,
      l10n.studioLoginPosted,
      l10n.studioLoginCamera,
    ];
    final current = _turn % lines.length;
    final theme = Theme.of(context);
    final style = theme.textTheme.bodyMedium?.copyWith(color: theme.colorScheme.onSurfaceVariant, height: 1.5);
    final active = TickerMode.valuesOf(context).enabled;
    final duration = AppMotion.of(context, AppMotion.slow);
    // All lines take part in layout so a longer translation never shifts the form.
    return ClipRect(
      child: Stack(
        alignment: Alignment.center,
        children: [
          for (final (i, line) in lines.indexed)
            ExcludeSemantics(
              excluding: i != current,
              child: TweenAnimationBuilder<double>(
                tween: Tween(begin: i == current ? 1 : 0, end: i == current ? 1 : 0),
                curve: Curves.easeInOutCubic,
                duration: duration,
                builder: (_, t, child) {
                  final opacity = active ? t : (i == current ? 1.0 : 0.0);
                  return Opacity(
                    opacity: opacity,
                    child: Transform.translate(
                      offset: Offset(0, (1 - opacity) * (i == current ? 9 : -9)),
                      child: child,
                    ),
                  );
                },
                child: Text(line, textAlign: TextAlign.center, style: style),
              ),
            ),
        ],
      ),
    );
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }
}

class DeepOperationLoginForm extends ConsumerStatefulWidget {
  const DeepOperationLoginForm({super.key, this.onSuccess, this.cloudAuthorization = false});

  final VoidCallback? onSuccess;
  final bool cloudAuthorization;

  @override
  ConsumerState<DeepOperationLoginForm> createState() => _DeepOperationLoginFormState();
}

class _DeepOperationLoginFormState extends ConsumerState<DeepOperationLoginForm> {
  final _email = TextEditingController();
  final _password = TextEditingController();
  final _code = TextEditingController();
  String? _challenge;
  String? _challengeServer;
  bool _busy = false;
  bool _manageSessions = false;
  bool _showPassword = false;
  bool _privacyAccepted = false;
  String? _error;
  ({String username, DateTime until})? _loginCooldown;

  @override
  void dispose() {
    _email.dispose();
    _password.dispose();
    _code.dispose();
    super.dispose();
  }

  Future<void> _login() async {
    if (_busy) return;
    if (!_privacyAccepted) {
      setState(() => _error = context.l10n.studioPrivacyRequired);
      return;
    }
    final username = _email.text.trim().toLowerCase();
    final cooldown = _loginCooldown;
    if (cooldown != null && cooldown.username == username && cooldown.until.isAfter(DateTime.now())) {
      setState(() => _error = context.l10n.remoteErrTooManyRequests);
      return;
    }
    FocusManager.instance.primaryFocus?.unfocus();
    if (_email.text.trim().isEmpty || (_challenge == null ? _password.text.isEmpty : _code.text.trim().isEmpty)) {
      setState(() => _error = context.l10n.remoteRelayLoginRequired);
      return;
    }
    setState(() {
      _busy = true;
      _error = null;
      _manageSessions = false;
    });
    var registering = false;
    try {
      if (studioDirectAccountEnabled) {
        if (await _loginDirect() && mounted) widget.onSuccess?.call();
        return;
      }
      if (_challenge == null) {
        await ref.read(relayServerProvider.notifier).selectNewApiServer(defaultRelayServer);
      } else if (_challengeServer != defaultRelayServer) {
        throw StateError('Server changed during verification.');
      }
      final backend = ref.read(relayBackendProvider);
      if (backend is! DshRemoteRelayBackend) throw StateError('New API backend unavailable.');
      {
        final api = backend.account.api;
        final result = AppInfo.studioLocalRuntime
            ? _challenge == null
                  ? await api.newApiStudioLogin(_email.text, _password.text)
                  : await api.newApiStudioVerify(_challenge!, _code.text.trim())
            : _challenge == null
            ? await api.newApiLogin(_email.text, _password.text, forCloud: true)
            : await api.newApiVerify(_challenge!, _code.text.trim(), forCloud: true);
        if (!_current(backend)) return;
        final challenge = result['challengeId'];
        if (result['requireVerification'] == true && challenge is String) {
          _requireVerification(challenge);
          return;
        }
        if ((result['token'], result['account']) case (final String token, final String account)) {
          registering = true;
          if (widget.cloudAuthorization) {
            if (AppInfo.studioLocalRuntime) {
              await _verifyAccount(backend, account);
              if (result['studioModel'] == null) throw _modelUnavailable;
            } else {
              await api.authorizeCloud(token, await backend.account.accessToken());
            }
          } else {
            await backend.account.authorizeAccountToken(token, account);
          }
          if (AppInfo.studioLocalRuntime && _current(backend)) {
            final raw = result['studioModel'];
            if (raw case {'key': final String key, 'model': final String model}
                when StudioModelSettings.validKey(key) && model.trim().isNotEmpty && model.length <= 128) {
              await _saveModel(backend, account, StudioModelSettings(key: key, model: model));
            } else if (widget.cloudAuthorization) {
              throw _modelUnavailable;
            }
          }
        } else {
          throw StateError('Invalid login response.');
        }
      }
      if (!_current(backend)) return;
      _password.clear();
      _code.clear();
      if (!widget.cloudAuthorization) {
        ref.invalidate(relayAccountProvider);
        final host = ref.read(activeHostProvider);
        if (host.kind == HostKind.relay) ref.invalidate(hostLinkProvider(host));
      }
      if (mounted) widget.onSuccess?.call();
    } on HostLinkError catch (e) {
      if (mounted) setState(() => _error = e.message);
    } on RemoteApiException catch (e) {
      debugPrint('[deepoperation-login] login ${_safeCode(e.code)} http=${e.status}');
      if (!mounted) return;
      final l10n = context.l10n;
      if (e.code == 'NEWAPI_AUTH_FAILED') _password.clear();
      final rateLimited = e.status == 429 || e.code == 'RATE_LIMITED';
      if (!rateLimited) _code.clear();
      setState(() {
        if (rateLimited) {
          _loginCooldown = (username: username, until: e.retryAt ?? DateTime.now().add(const Duration(minutes: 1)));
        }
        _manageSessions = studioDirectAccountEnabled && e.code == 'AUTH_SESSION_LIMIT';
        _error = studioDirectAccountEnabled && studioServerUnavailable(e)
            ? l10n.studioModelServerFault
            : switch (e.code) {
                'AUTH_SESSION_LIMIT' => l10n.studioLoginSessionLimit,
                'NEWAPI_SIGN_IN_CONFLICT' => l10n.studioLoginConflict,
                'ACCOUNT_MISMATCH' => l10n.studioSameAccount,
                'CLOUD_KEY_UNAVAILABLE' => l10n.studioNoQuota,
                'STUDIO_MODEL_UNAVAILABLE' => l10n.studioModelAuthorizationUnavailable,
                'NEWAPI_AUTH_FAILED' =>
                  _challenge == null ? l10n.deepOperationLoginRejected : l10n.deepOperationVerificationRejected,
                'NEWAPI_CHALLENGE_EXPIRED' => l10n.remoteErrSignInTimeout,
                'RATE_LIMITED' => l10n.remoteErrTooManyRequests,
                'CONNECTION_FAILED' => l10n.deepOperationPairNetwork,
                'INVALID_MESSAGE' || 'METHOD_NOT_FOUND' => l10n.deepOperationCheckRelay,
                'NEWAPI_INVALID_RESPONSE' ||
                'NEWAPI_SESSION_ACCESS_MISSING' ||
                'NEWAPI_SESSION_OWNER_MISSING' ||
                'NEWAPI_SESSION_COOKIE_MISSING' => l10n.studioLoginSessionInvalid,
                'NEWAPI_UNAVAILABLE' || 'STORAGE_UNAVAILABLE' || 'INTERNAL_ERROR' => l10n.deepOperationLoginUnavailable,
                _ => l10n.remoteErrSignIn,
              };
        if (!rateLimited) _challenge = null;
      });
    } on RemoteConnectException catch (e) {
      if (!mounted) return;
      final message = DshRemoteRelayBackend.describe(e.failure).message;
      setState(() {
        _challenge = null;
        _error = '${context.l10n.deepOperationDeviceRegistration}: $message';
      });
      debugPrint('[deepoperation-login] registration ${_safeCode(e.code)}');
    } catch (e) {
      if (!mounted) return;
      debugPrint('[deepoperation-login] stage=${registering ? "registration" : "login"} type=${e.runtimeType}');
      setState(() {
        _challenge = null;
        _error = context.l10n.remoteErrSignIn;
      });
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  bool _current(DshRemoteRelayBackend backend) => mounted && identical(backend, ref.read(relayBackendProvider));

  Future<void> _openPrivacyPolicy() async {
    var opened = false;
    try {
      opened = await ref.read(urlOpenerProvider)(Uri.parse('https://deepoperation.aikna.cn/privacy'));
    } catch (_) {
      opened = false;
    }
    if (!opened && mounted) setState(() => _error = context.l10n.studioPrivacyOpenFailed);
  }

  void _requireVerification(String challenge) {
    setState(() {
      _challenge = challenge;
      _challengeServer = defaultRelayServer;
    });
    _password.clear();
  }

  Future<bool> _loginDirect() async {
    final api = ref.read(studioNewApiClientProvider)();
    try {
      final challenge = _challenge;
      final StudioNewApiSession session;
      if (challenge == null) {
        final result = await api.login(_email.text, _password.text);
        if (!mounted) return false;
        if (result.challenge case final next?) {
          _requireVerification(next);
          return false;
        }
        session = result.session!;
      } else {
        session = await api.verify(challenge, _code.text.trim());
      }
      if (!mounted) return false;
      _password.clear();
      _code.clear();
      await ref.read(studioAccountProvider.notifier).signIn(session);
      return true;
    } finally {
      api.close();
    }
  }

  static const _modelUnavailable = RemoteApiException('STUDIO_MODEL_UNAVAILABLE', 'NewAPI model authorization failed.');

  Future<void> _verifyAccount(DshRemoteRelayBackend backend, String account) async {
    if ((await backend.account.currentUser())?.account != account) {
      throw const RemoteApiException('ACCOUNT_MISMATCH', 'ACCOUNT_MISMATCH');
    }
  }

  Future<void> _saveModel(DshRemoteRelayBackend backend, String account, StudioModelSettings grant) async {
    try {
      await ref.read(secretStoreProvider).write(studioLoginModelKey(account), grant.encode());
    } catch (_) {
      if (widget.cloudAuthorization) throw _modelUnavailable;
    }
    if (_current(backend)) {
      final scope = ref.read(studioAccountScopeProvider);
      if (scope != null) ref.invalidate(studioAccountModelProvider(scope));
    }
  }

  static String _safeCode(String code) =>
      const {
        'NEWAPI_AUTH_FAILED',
        'AUTH_SESSION_LIMIT',
        'NEWAPI_SIGN_IN_CONFLICT',
        'NEWAPI_INVALID_RESPONSE',
        'NEWAPI_SESSION_ACCESS_MISSING',
        'NEWAPI_SESSION_OWNER_MISSING',
        'NEWAPI_SESSION_COOKIE_MISSING',
        'STUDIO_MODEL_UNAVAILABLE',
        'NEWAPI_UNAVAILABLE',
        'INTERNAL_ERROR',
        'STORAGE_UNAVAILABLE',
        'AUTH_INVALID',
        'INVALID_MESSAGE',
        'NEWAPI_CHALLENGE_EXPIRED',
        'NEWAPI_VERIFICATION_UNSUPPORTED',
        'DEVICE_REVOKED',
        'RATE_LIMITED',
        'CONNECTION_FAILED',
        'METHOD_NOT_FOUND',
        'INVALID_ARGUMENT',
      }.contains(code)
      ? code
      : 'OTHER';

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final theme = Theme.of(context);
    final colors = DshColors.of(context);

    return AutofillGroup(
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.stretch,
        spacing: 12,
        children: [
          Semantics(
            header: true,
            child: Text(
              _challenge == null ? l10n.studioLoginTitle : l10n.studioVerifyTitle,
              style: theme.textTheme.headlineMedium?.copyWith(fontWeight: FontWeight.w800),
            ),
          ),
          Text(l10n.deepOperationUsername, style: theme.textTheme.labelLarge),
          TextField(
            controller: _email,
            enabled: !_busy && _challenge == null,
            keyboardType: TextInputType.text,
            autocorrect: false,
            textInputAction: TextInputAction.next,
            autofillHints: const [AutofillHints.username],
            decoration: InputDecoration(hintText: l10n.studioUsernameHint),
          ),
          Text(
            _challenge == null ? l10n.remotePassword : l10n.deepOperationVerificationCode,
            style: theme.textTheme.labelLarge,
          ),
          if (_challenge == null)
            TextField(
              controller: _password,
              enabled: !_busy,
              obscureText: !_showPassword,
              autocorrect: false,
              enableSuggestions: false,
              autofillHints: const [AutofillHints.password],
              onSubmitted: (_) => _login(),
              decoration: InputDecoration(
                hintText: l10n.studioPasswordHint,
                suffixIcon: IconButton(
                  tooltip: _showPassword ? l10n.studioLoginHidePassword : l10n.studioLoginShowPassword,
                  icon: Icon(_showPassword ? Icons.visibility_off_outlined : Icons.visibility_outlined),
                  onPressed: () => setState(() => _showPassword = !_showPassword),
                ),
              ),
            )
          else
            TextField(
              controller: _code,
              enabled: !_busy,
              keyboardType: TextInputType.number,
              maxLength: 6,
              autofocus: true,
              onSubmitted: (_) => _login(),
              decoration: InputDecoration(hintText: l10n.deepOperationVerificationCode),
            ),
          if (_error case final error?) Text(error, style: theme.textTheme.bodySmall?.copyWith(color: colors.danger)),
          FilledButton(
            style: FilledButton.styleFrom(
              minimumSize: const Size.fromHeight(48),
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
            ),
            onPressed: _busy || !_privacyAccepted ? null : _login,
            child: _busy
                ? const SizedBox.square(dimension: 18, child: CircularProgressIndicator(strokeWidth: 2))
                : Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [Text(l10n.commonSignIn), const Icon(Icons.arrow_forward, size: 18)],
                  ),
          ),
          Row(
            crossAxisAlignment: CrossAxisAlignment.center,
            children: [
              Checkbox(
                value: _privacyAccepted,
                onChanged: _busy
                    ? null
                    : (value) => setState(() {
                        _privacyAccepted = value ?? false;
                        if (_error == l10n.studioPrivacyRequired) _error = null;
                      }),
              ),
              Expanded(
                child: Wrap(
                  crossAxisAlignment: WrapCrossAlignment.center,
                  children: [
                    Text(l10n.studioPrivacyAgree, style: theme.textTheme.bodyMedium),
                    TextButton(
                      onPressed: _openPrivacyPolicy,
                      style: TextButton.styleFrom(padding: EdgeInsets.zero, minimumSize: const Size(0, 44)),
                      child: Text(l10n.studioPrivacyPolicy),
                    ),
                  ],
                ),
              ),
            ],
          ),
          if (_manageSessions)
            TextButton(
              onPressed: () async {
                final opened = await launchUrl(
                  studioNewApiOrigin.resolve('/security'),
                  mode: LaunchMode.externalApplication,
                ).catchError((_) => false);
                if (!opened && context.mounted) {
                  ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(l10n.studioLoginSessionLimit)));
                }
              },
              child: Text(l10n.studioManageLoginSessions),
            ),
          if (_challenge != null)
            TextButton(
              onPressed: _busy
                  ? null
                  : () => setState(() {
                      _challenge = null;
                      _code.clear();
                      _error = null;
                    }),
              child: Text(l10n.commonBack),
            ),
        ],
      ),
    );
  }
}

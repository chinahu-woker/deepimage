import 'dart:async';

import 'package:dsh_remote/dsh_remote.dart';
import 'package:flutter/foundation.dart' show defaultTargetPlatform, kIsWeb;
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mobile_scanner/mobile_scanner.dart';

import '../common/do_page_loading.dart';
import '../../l10n/l10n.dart';
import '../../remote/relay/dsh_remote_backend.dart';
import '../../state/hosts_state.dart';
import '../../state/connection_state.dart';
import '../theme/theme.dart';
import 'deepoperation_login_sheet.dart';

class DeepOperationPairPage extends ConsumerStatefulWidget {
  const DeepOperationPairPage({super.key, this.leading, this.onManage});
  final Widget? leading;
  final VoidCallback? onManage;

  @override
  ConsumerState<DeepOperationPairPage> createState() => _DeepOperationPairPageState();
}

class _DeepOperationPairPageState extends ConsumerState<DeepOperationPairPage> {
  final _code = TextEditingController();
  Timer? _timer;
  bool _busy = false;
  bool _waiting = false;
  bool _needsLogin = false;
  bool _showInput = false;
  String? _error;

  @override
  void dispose() {
    _timer?.cancel();
    _code.dispose();
    super.dispose();
  }

  Future<void> _claim() async {
    if (_busy || _code.text.trim().isEmpty) return;
    setState(() {
      _busy = true;
      _error = null;
      _needsLogin = false;
    });
    try {
      final backend = ref.read(relayBackendProvider);
      if (backend is! DshRemoteRelayBackend) throw StateError('Remote backend unavailable.');
      final result = await backend.account.pairFromCode(_code.text);
      if (!mounted) return;
      if (result['approved'] == true) {
        _timer?.cancel();
        final host = result['host'];
        if (host is! Map || host['deviceId'] is! String) {
          throw const FormatException('Invalid pairing target');
        }
        final navigator = Navigator.of(context);
        ref.invalidate(relayAccountProvider);
        // pairFromCode verified the returned identity against the scanned code and pinned it.
        final paired = HostRef.relay(host['deviceId'] as String, name: host['name'] as String?);
        if (ref.read(activeHostProvider) == paired) ref.invalidate(hostLinkProvider(paired));
        ref.read(activeHostProvider.notifier).select(paired);
        navigator.popUntil((route) => route.isFirst);
      } else {
        // Each claim is checked against the server clock.
        setState(() => _waiting = true);
        _timer ??= Timer.periodic(const Duration(seconds: 2), (_) => unawaited(_claim()));
      }
    } catch (error) {
      _timer?.cancel();
      _timer = null;
      if (mounted) {
        final l10n = context.l10n;
        final code = error is RemoteConnectException ? error.code : null;
        final needsLogin = const {
          'ACCOUNT_AUTH_REQUIRED',
          'AUTH_INVALID',
          'TOKEN_EXPIRED',
          'DEVICE_REVOKED',
        }.contains(code);
        if (needsLogin) unawaited(ref.read(relayAccountProvider.notifier).recheck());
        setState(() {
          _waiting = false;
          _needsLogin = needsLogin;
          _error = switch (code) {
            'PAIRING_SERVER_MISMATCH' => l10n.deepOperationPairServerMismatch,
            'ACCOUNT_AUTH_REQUIRED' ||
            'AUTH_INVALID' ||
            'TOKEN_EXPIRED' ||
            'DEVICE_REVOKED' => l10n.deepOperationPairSignIn,
            'CONNECTION_FAILED' => l10n.deepOperationPairNetwork,
            'PEER_IDENTITY_MISMATCH' => l10n.remoteErrIdentityKeyChanged,
            _ => l10n.deepOperationPairFailed,
          };
        });
      }
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _scan() async {
    final value = await Navigator.of(context).push<String>(MaterialPageRoute(builder: (_) => const _ScanPage()));
    if (!mounted || value == null) return;
    setState(() => _showInput = true);
    _code.text = value;
    await _claim();
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    return Scaffold(
      appBar: AppBar(
        leading: widget.leading,
        actions: [
          if (widget.onManage != null)
            IconButton(
              icon: const Icon(Icons.devices_outlined),
              tooltip: l10n.studioDevices,
              onPressed: widget.onManage,
            ),
        ],
        centerTitle: true,
        title: Text(l10n.deepOperationConnectComputer),
      ),
      body: AppBackdrop(
        child: SafeArea(
          child: ListView(
            padding: const EdgeInsets.all(20),
            children: [
              Center(
                child: ConstrainedBox(
                  constraints: const BoxConstraints(maxWidth: 480),
                  child: Image.asset('assets/do/pairing.png', excludeFromSemantics: true),
                ),
              ),
              const SizedBox(height: 24),
              Text(l10n.deepOperationPairPhone, style: Theme.of(context).textTheme.headlineMedium),
              const SizedBox(height: 8),
              Text(l10n.deepOperationPairHelp),
              const SizedBox(height: 20),
              if (!_waiting) ...[
                Card(
                  child: ListTile(
                    leading: const Icon(Icons.qr_code_scanner),
                    trailing: const Icon(Icons.arrow_outward, size: 16),
                    title: Text(l10n.deepOperationScan),
                    onTap: _busy ? null : _scan,
                  ),
                ),
                Card(
                  child: ListTile(
                    leading: const Icon(Icons.link),
                    trailing: const Icon(Icons.arrow_outward, size: 16),
                    title: Text(l10n.studioPastePair),
                    onTap: _busy ? null : () => setState(() => _showInput = true),
                  ),
                ),
                if (_showInput) ...[
                  const SizedBox(height: 12),
                  TextField(
                    controller: _code,
                    autofocus: true,
                    enabled: !_busy,
                    autocorrect: false,
                    enableSuggestions: false,
                    decoration: InputDecoration(labelText: l10n.deepOperationPairCode),
                    minLines: 2,
                    maxLines: 4,
                  ),
                  const SizedBox(height: 12),
                  FilledButton(onPressed: _busy ? null : _claim, child: Text(l10n.deepOperationPairRequest)),
                ],
              ] else
                ListTile(leading: const Icon(Icons.schedule), title: Text(l10n.deepOperationPairWaiting)),
              if (_waiting)
                TextButton(
                  onPressed: _busy
                      ? null
                      : () {
                          _timer?.cancel();
                          _timer = null;
                          setState(() => _waiting = false);
                        },
                  child: Text(l10n.commonCancel),
                ),
              if (_busy) const LinearProgressIndicator(),
              if (_needsLogin)
                TextButton(
                  onPressed: () async {
                    if (await showDeepOperationLogin(context) == true && mounted) await _claim();
                  },
                  child: Text(l10n.remoteSignInAgain),
                ),
              if (_error != null)
                Padding(
                  padding: const EdgeInsets.only(top: 16),
                  child: Text(_error!, style: TextStyle(color: Theme.of(context).colorScheme.error)),
                ),
            ],
          ),
        ),
      ),
    );
  }
}

class _ScanPage extends StatefulWidget {
  const _ScanPage();
  @override
  State<_ScanPage> createState() => _ScanPageState();
}

class _ScanPageState extends State<_ScanPage> {
  final _scanner = MobileScannerController(formats: const [BarcodeFormat.qrCode]);
  late final Future<void> _initialization;
  bool _handled = false;

  @override
  void initState() {
    super.initState();
    // Android deliberately disables ML Kit's eager startup provider.
    _initialization = !kIsWeb && defaultTargetPlatform == TargetPlatform.android
        ? const MethodChannel('dsh/app').invokeMethod<void>('initializePairingScanner')
        : Future<void>.value();
  }

  @override
  void dispose() {
    unawaited(_scanner.dispose());
    super.dispose();
  }

  void _detect(BarcodeCapture capture) {
    if (!mounted || _handled) return;
    for (final barcode in capture.barcodes) {
      final value = barcode.rawValue;
      if (value != null && value.startsWith('deepoperation://pair?')) {
        _handled = true;
        Navigator.of(context).pop(value);
        return;
      }
    }
  }

  Widget _scannerUnavailable(BuildContext context) => Center(
    child: Padding(
      padding: const EdgeInsets.all(24),
      child: Text(context.l10n.remotePairScannerFailed, textAlign: TextAlign.center),
    ),
  );

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: Text(context.l10n.deepOperationScan)),
    body: FutureBuilder<void>(
      future: _initialization,
      builder: (context, snapshot) {
        if (snapshot.hasError) return _scannerUnavailable(context);
        if (snapshot.connectionState != ConnectionState.done) {
          return const DoPageLoading();
        }
        return MobileScanner(
          controller: _scanner,
          onDetect: _detect,
          errorBuilder: (context, _) => _scannerUnavailable(context),
        );
      },
    ),
  );
}

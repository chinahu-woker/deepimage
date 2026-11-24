import 'dart:async';

import 'package:dsh_remote/dsh_remote.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mobile_scanner/mobile_scanner.dart';

import '../../l10n/l10n.dart';
import '../../remote/relay/dsh_remote_backend.dart';
import '../../state/hosts_state.dart';

class DeepOperationPairPage extends ConsumerStatefulWidget {
  const DeepOperationPairPage({super.key});

  @override
  ConsumerState<DeepOperationPairPage> createState() => _DeepOperationPairPageState();
}

class _DeepOperationPairPageState extends ConsumerState<DeepOperationPairPage> {
  final _code = TextEditingController();
  Timer? _timer;
  bool _busy = false;
  bool _waiting = false;
  String? _error;

  @override
  void dispose() {
    _timer?.cancel();
    _code.dispose();
    super.dispose();
  }

  Future<void> _claim() async {
    if (_busy || _code.text.trim().isEmpty) return;
    setState(() { _busy = true; _error = null; });
    try {
      final backend = ref.read(relayBackendProvider);
      if (backend is! DshRemoteRelayBackend) throw StateError('Remote backend unavailable.');
      final result = await backend.account.pairFromCode(_code.text);
      if (!mounted) return;
      if (result['approved'] == true) {
        _timer?.cancel();
        ref.invalidate(relayAccountProvider);
        Navigator.of(context).pop();
      } else {
        // Each claim is checked against the server clock.
        setState(() => _waiting = true);
        _timer ??= Timer.periodic(const Duration(seconds: 2), (_) => unawaited(_claim()));
      }
    } catch (error) {
      _timer?.cancel(); _timer = null;
      if (mounted) {
        final l10n = context.l10n;
        final code = error is RemoteConnectException ? error.code : null;
        setState(() {
          _waiting = false;
          _error = switch (code) {
            'PAIRING_SERVER_MISMATCH' => l10n.deepOperationPairServerMismatch,
            'ACCOUNT_AUTH_REQUIRED' || 'AUTH_INVALID' || 'TOKEN_EXPIRED' || 'DEVICE_REVOKED' =>
              l10n.deepOperationPairSignIn,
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
    _code.text = value;
    await _claim();
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    return Scaffold(
      appBar: AppBar(title: Text(l10n.deepOperationPairPhone)),
      body: SafeArea(child: ListView(padding: const EdgeInsets.all(24), children: [
        Text(l10n.deepOperationPairHelp),
        const SizedBox(height: 24),
        FilledButton.icon(onPressed: _busy || _waiting ? null : _scan, icon: const Icon(Icons.qr_code_scanner), label: Text(l10n.deepOperationScan)),
        const SizedBox(height: 24),
        TextField(controller: _code, enabled: !_busy && !_waiting, autocorrect: false, enableSuggestions: false,
          decoration: InputDecoration(labelText: l10n.deepOperationPairCode), minLines: 2, maxLines: 4),
        const SizedBox(height: 16),
        OutlinedButton(onPressed: _busy || _waiting ? null : _claim, child: Text(l10n.deepOperationPairRequest)),
        if (_waiting) Padding(padding: const EdgeInsets.only(top: 24), child: Text(l10n.deepOperationPairWaiting)),
        if (_busy) const LinearProgressIndicator(),
        if (_error != null) Padding(padding: const EdgeInsets.only(top: 16), child: Text(_error!, style: TextStyle(color: Theme.of(context).colorScheme.error))),
      ])),
    );
  }
}

class _ScanPage extends StatefulWidget {
  const _ScanPage();
  @override
  State<_ScanPage> createState() => _ScanPageState();
}

class _ScanPageState extends State<_ScanPage> {
  bool _handled = false;
  final _scanner = MobileScannerController(formats: const [BarcodeFormat.qrCode]);

  @override
  void dispose() { unawaited(_scanner.dispose()); super.dispose(); }

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: Text(context.l10n.deepOperationScan)),
    body: MobileScanner(controller: _scanner, onDetect: (capture) {
      if (_handled) return;
      for (final barcode in capture.barcodes) {
        final value = barcode.rawValue;
        if (value != null && value.startsWith('deepoperation://pair?')) {
          _handled = true;
          Navigator.of(context).pop(value);
          break;
        }
      }
    }),
  );
}

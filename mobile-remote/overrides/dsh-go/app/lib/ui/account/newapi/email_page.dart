import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../newapi/account.dart';
import '../../../newapi/labels.dart';
import '../../../newapi/resources.dart';
import '../../../state/newapi_console_state.dart';
import '../../settings/settings_widgets.dart';
import '../../shell/page_frame.dart';
import 'console_widgets.dart';
import 'security_verification.dart';

class NewApiEmailPage extends ConsumerStatefulWidget {
  const NewApiEmailPage({super.key, required this.owner});
  final String owner;
  @override
  ConsumerState<NewApiEmailPage> createState() => _NewApiEmailPageState();
}

class _NewApiEmailPageState extends ConsumerState<NewApiEmailPage> {
  Map<String, Object?>? flow;
  Future<void> begin() async {
    final result = await consoleForm(
      context,
      owner: widget.owner,
      title: newApiLabel('bindEmail'),
      fields: const [NewApiField('email', required: true)],
      submit: (values) {
        final email = '${values['email']}'.trim();
        return consoleRequest(
          context,
          ref,
          widget.owner,
          '/api/oauth/email/bind/start',
          method: 'POST',
          body: {'email': email},
          operation: (scope: 'account.binding.bind', context: {'provider': 'email', 'email': email}),
        );
      },
    );
    if (mounted && result?.completed == true) setState(() => flow = newApiObject(result!.data));
  }

  Future<void> finish() async {
    final current = flow!;
    final result = await consoleForm(
      context,
      owner: widget.owner,
      title: newApiLabel('confirmEmail'),
      target: '${current['email']}',
      fields: [
        const NewApiField('new_code', required: true),
        if (current['old_email_required'] == true) const NewApiField('old_code', required: true),
      ],
      submit: (values) => consoleRequest(
        context,
        ref,
        widget.owner,
        '/api/oauth/email/bind',
        method: 'POST',
        body: {...values, 'flow_token': current['flow_token']},
      ),
      afterSave: () async {
        final _ = await ref.refresh(newApiIdentityProvider(widget.owner).future);
      },
    );
    if (mounted && result?.completed == true) Navigator.pop(context);
  }

  Future<void> resend() async {
    final result = await consoleForm(
      context,
      owner: widget.owner,
      title: newApiLabel('resendEmail'),
      target: '${flow!['email']}',
      submit: (_) => consoleRequest(
        context,
        ref,
        widget.owner,
        '/api/oauth/email/bind/resend',
        method: 'POST',
        body: {'flow_token': flow!['flow_token']},
      ),
    );
    if (mounted && result?.completed == true) setState(() => flow = {...flow!, ...newApiObject(result?.data)});
  }

  @override
  Widget build(BuildContext context) => !consoleOwner(ref, widget.owner)
      ? consoleOwnerChanged(context)
      : AppPage.list(
          title: newApiLabel('bindEmail'),
          children: [
            SettingsSection(
              children: [
                if (flow == null)
                  SettingsTile(
                    title: newApiLabel('bindEmail'),
                    subtitle: newApiLabel('bindEmailInstructions'),
                    onTap: begin,
                  )
                else ...[
                  SettingsTile(title: '${flow!['email']}', subtitle: newApiLabel('emailCodesSent')),
                  if (flow!['old_email_required'] == true)
                    SettingsTile(title: newApiLabel('oldEmailRequired'), subtitle: '${flow!['current_email'] ?? ''}'),
                  if (flow!['notification_warning'] == true) SettingsTile(title: newApiLabel('emailDeliveryWarning')),
                  SettingsTile(title: newApiLabel('confirmEmail'), onTap: finish),
                  SettingsTile(title: newApiLabel('resendEmail'), onTap: resend),
                ],
              ],
            ),
          ],
        );
}

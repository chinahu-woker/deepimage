import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:gpt_markdown/gpt_markdown.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../../newapi/account.dart';
import '../../../newapi/labels.dart';
import '../../../state/newapi_console_state.dart';
import '../../common/do_page_loading.dart';
import '../../settings/settings_widgets.dart';
import '../../shell/page_frame.dart';

class NewApiAnnouncementsPage extends ConsumerWidget {
  const NewApiAnnouncementsPage({super.key, this.openId});
  final String? openId;
  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final status = ref.watch(newApiPublicStatusProvider);
    final rows = NewApiAnnouncement.fromStatus(status.value);
    final opened = rows.where((v) => v.id == openId).firstOrNull;
    return AppPage.list(
      title: newApiLabel('announcements'),
      actions: [
        IconButton(
          tooltip: newApiLabel('refresh'),
          icon: const Icon(Icons.refresh),
          onPressed: () => ref.invalidate(newApiPublicStatusProvider),
        ),
      ],
      children: [
        if (status.isLoading && status.value == null) const DoPageLoading(),
        if (status.hasError)
          SettingsSection(
            children: [
              SettingsTile(title: newApiLabel('network'), onTap: () => ref.invalidate(newApiPublicStatusProvider)),
            ],
          ),
        if (rows.isEmpty && !status.isLoading && !status.hasError)
          SettingsSection(children: [SettingsTile(title: newApiLabel('noticeEmpty'))]),
        for (final row in [?opened, ...rows.where((r) => r.id != opened?.id)]) _Announcement(row),
      ],
    );
  }
}

class _Announcement extends StatelessWidget {
  const _Announcement(this.notice);
  final NewApiAnnouncement notice;
  @override
  Widget build(BuildContext context) => SettingsSection(
    title: notice.title.isEmpty ? newApiLabel(notice.type) : notice.title,
    footer: notice.published.isEmpty ? null : Text(notice.published),
    children: [
      Padding(
        padding: const EdgeInsets.all(16),
        child: GptMarkdown(
          notice.content,
          onLinkTap: (url, label) async {
            final uri = Uri.tryParse(url);
            if (uri != null && const {'https', 'http'}.contains(uri.scheme) && uri.userInfo.isEmpty) {
              await launchUrl(uri, mode: LaunchMode.externalApplication);
            }
          },
        ),
      ),
    ],
  );
}

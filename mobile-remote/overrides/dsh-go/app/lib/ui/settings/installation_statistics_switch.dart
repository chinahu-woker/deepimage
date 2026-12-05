import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../usage/installation_statistics.dart';

class InstallationStatisticsSwitch extends ConsumerWidget {
  const InstallationStatisticsSwitch({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final consent = ref.watch(installationConsent);
    final english = Localizations.localeOf(context).languageCode == 'en';
    return SwitchListTile.adaptive(
      value: consent.value ?? false,
      title: Text(english ? 'Share installation statistics' : '参与安装统计'),
      subtitle: Text(
        consent.hasError
            ? (english
                  ? 'Could not save this setting. Try again.'
                  : '统计设置未保存，请重试。')
            : (english
                  ? 'Send a random installation ID, platform and version to the relay. Your network IP estimates your region.'
                  : '向中转服务发送随机安装标识、平台和版本，按网络 IP 估算省份。'),
      ),
      onChanged: consent.isLoading
          ? null
          : (on) => unawaited(
              ref.read(installationConsent.notifier).setEnabled(on),
            ),
    );
  }
}

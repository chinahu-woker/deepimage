// Small pieces shared by the feature pages (plugins, automation, phone
// control, conversation details), plus the shared empty / press / entrance
// components they all use.

import 'package:flutter/material.dart';

import '../common/do_page_loading.dart';


export '../common/empty_view.dart';
export '../common/fade_in.dart';
export '../common/pressable.dart';

/// Shared page loading state, with an optional connection or operation label.
class QuietSpinner extends StatelessWidget {
  const QuietSpinner({super.key, this.label, this.padding = const EdgeInsets.symmetric(vertical: 56)});

  final String? label;
  final EdgeInsetsGeometry padding;

  @override
  Widget build(BuildContext context) => DoPageLoading(label: label, padding: padding);
}

import 'dart:convert';
import 'dart:typed_data';

import 'package:dsh_app/state/compose_inbox.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  test('a UTF-8 chat export opened by iOS becomes editable unsent text', () async {
    final request = await ComposeRequest.fromFile(
      '/incoming/chat.txt',
      read: (_) async => Uint8List.fromList(utf8.encode('\uFEFF小明：你好\n小红：收到')),
    );
    expect(request.text, '小明：你好\n小红：收到');
    expect(request.attachments, isEmpty);
  });
  test('a large export remains an attachment without truncating its content', () async {
    final bytes = Uint8List.fromList(utf8.encode('消息\n' * 10000));
    final request = await ComposeRequest.fromFile('/incoming/chat.txt', read: (_) async => bytes);
    expect(request.text, isEmpty);
    expect(request.attachments.single.size, bytes.length);
  });
}

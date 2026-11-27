import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';

import 'package:archive/archive.dart';
import 'package:dsh_client/dsh_client.dart';
import 'package:file_picker/file_picker.dart';
import 'package:flutter/services.dart';
import 'package:path_provider/path_provider.dart';
import 'package:xml/xml.dart';

import '../ui/remote/wechat_knowledge_store.dart';
import 'knowledge_store.dart';

typedef KnowledgeSection = ({String text, String location});

KnowledgeInput wechatKnowledgeInput(WeChatKnowledgeMessage message) {
  final date = DateTime.fromMillisecondsSinceEpoch(message.time * 1000).toLocal().toIso8601String().substring(0, 16);
  return KnowledgeInput(
    key: 'wechat:${message.id}',
    title: message.chat,
    kind: 'wechat-message',
    origin: [message.chat, message.sender, date].where((part) => part.isNotEmpty).join(' · '),
    sections: [(text: message.text, location: date)],
  );
}

Future<List<KnowledgeInput>?> pickKnowledgeFiles({required String kind, bool single = false}) async {
  final picked = single ? [?await FilePicker.pickFile()] : await FilePicker.pickFiles();
  if (picked.isEmpty) return null;
  if (picked.length > 20) throw const FormatException('File selection too large.');
  final result = <KnowledgeInput>[];
  var total = 0;
  for (final file in picked) {
    final bytes = BytesBuilder(copy: false);
    await for (final chunk in file.readAsByteStream()) {
      total += chunk.length;
      if (total > 32 * 1024 * 1024 || bytes.length + chunk.length > knowledgeFileLimit) {
        throw const FormatException('File selection too large.');
      }
      bytes.add(chunk);
    }
    result.add(await knowledgeFile(file.name, bytes.takeBytes(), kind: kind));
  }
  return result;
}

Future<KnowledgeFolder?> pickKnowledgeFolder() async {
  if (Platform.isAndroid) {
    final data = await const MethodChannel('dsh/files').invokeMapMethod<String, Object?>('pickKnowledgeFolder');
    if (data == null) return null;
    final name = data['name'] as String;
    final staged = Directory(data['cache'] as String);
    final tmp = await getTemporaryDirectory();
    if (staged.parent.path != tmp.path ||
        !staged.uri.pathSegments.where((x) => x.isNotEmpty).last.startsWith('knowledge-folder-')) {
      throw const FormatException('Invalid folder import cache.');
    }
    try {
      final folders = (data['folders'] as List).map((item) => (item as List).cast<String>()).toList();
      final files = <({List<String> path, KnowledgeInput file})>[];
      for (final item in data['files'] as List) {
        final entry = item as Map;
        final file = File(entry['path'] as String);
        if (file.parent.path != staged.path) throw const FormatException('Invalid staged file.');
        files.add((
          path: (entry['folder'] as List).cast<String>(),
          file: await knowledgeFile(entry['name'] as String, await file.readAsBytes(), kind: 'phone-file'),
        ));
      }
      return (name: name, folders: folders, files: files);
    } finally {
      await staged.delete(recursive: true);
    }
  }

  final selected = await FilePicker.getDirectoryPath();
  if (selected == null) return null;
  final root = Directory(selected);
  final folders = <List<String>>[];
  final files = <({List<String> path, KnowledgeInput file})>[];
  var total = 0;
  Future<void> walk(Directory current, List<String> path) async {
    if (path.length > 24 || folders.length > 256) throw const FormatException('Too many subfolders.');
    await for (final child in current.list(followLinks: false)) {
      final name = child.uri.pathSegments.where((value) => value.isNotEmpty).last;
      if (child is Directory) {
        final relative = [...path, name];
        folders.add(relative);
        await walk(child, relative);
      } else if (child is File) {
        final size = await child.length();
        total += size;
        if (files.length >= 100 || size > knowledgeFileLimit || total > 32 * 1024 * 1024) {
          throw const FormatException('Folder files are too large.');
        }
        files.add((path: path, file: await knowledgeFile(name, await child.readAsBytes(), kind: 'phone-file')));
      }
    }
  }

  await walk(root, const []);
  return (name: root.uri.pathSegments.where((value) => value.isNotEmpty).last, folders: folders, files: files);
}

Future<KnowledgeInput> knowledgeFile(String name, Uint8List bytes, {required String kind}) async {
  if (bytes.length > knowledgeFileLimit) throw const FormatException('File too large.');
  final ext = name.split('.').last.toLowerCase();
  final List<KnowledgeSection> sections;
  if (const {
    'txt',
    'text',
    'md',
    'markdown',
    'csv',
    'tsv',
    'json',
    'jsonl',
    'log',
    'yaml',
    'yml',
    'xml',
  }.contains(ext)) {
    final value = const Utf8Decoder(allowMalformed: true).convert(bytes);
    sections = knowledgeTextSections(value);
  } else if (const {'docx', 'pptx', 'xlsx'}.contains(ext)) {
    sections = _office(ext, bytes);
  } else if (ext == 'pdf' && Platform.isAndroid) {
    sections = await _pdf(bytes);
  } else {
    sections = [];
  }
  return KnowledgeInput(
    key: '$kind:${knowledgeDigest(bytes)}:$name',
    title: name,
    kind: kind,
    origin: name,
    sections: sections,
    original: bytes,
  );
}

/// WeChat's readable record exports may wrap the actual messages in XML.
/// Keep author/time as citation locations; never fetch links or attachments.
List<KnowledgeSection> knowledgeTextSections(String value) {
  List<KnowledgeSection>? records(String xml, int depth) {
    if (depth > 1 || !xml.trimLeft().startsWith('<')) return null;
    if (!xml.contains('<recordinfo') && !xml.contains('<recorditem')) return null;
    try {
      final doc = XmlDocument.parse(xml);
      final nodes = doc.descendants.whereType<XmlElement>();
      final info = nodes.where((node) => node.name.local == 'recordinfo').firstOrNull;
      if (info == null) {
        final item = nodes.where((node) => node.name.local == 'recorditem').firstOrNull;
        return item == null ? null : records(item.innerText, depth + 1);
      }
      return [
        for (final item in info.descendants.whereType<XmlElement>().where((node) => node.name.local == 'dataitem'))
          if (item.findAllElements('datadesc').firstOrNull?.innerText.trim() case final String text
              when text.isNotEmpty)
            (
              text: text,
              location: [
                item.findAllElements('sourcename').firstOrNull?.innerText,
                item.findAllElements('sourcetime').firstOrNull?.innerText,
              ].whereType<String>().where((part) => part.isNotEmpty).join(' · '),
            ),
      ];
    } on XmlException {
      return null;
    }
  }

  return records(value, 0) ?? (value.trim().isEmpty ? [] : [(text: value, location: '')]);
}

List<KnowledgeSection> _office(String ext, Uint8List bytes) {
  final archive = ZipDecoder().decodeBytes(bytes);
  final paths = switch (ext) {
    'docx' => RegExp(r'^word/document\.xml$'),
    'pptx' => RegExp(r'^ppt/slides/slide\d+\.xml$'),
    _ => RegExp(r'^xl/(sharedStrings\.xml|worksheets/sheet\d+\.xml)$'),
  };
  final files = archive.files.where((file) => paths.hasMatch(file.name)).toList()
    ..sort(
      (a, b) => a.name.length == b.name.length ? a.name.compareTo(b.name) : a.name.length.compareTo(b.name.length),
    );
  if (files.fold(0, (n, file) => n + file.size) > 8 * 1024 * 1024) {
    throw const FormatException('Office content too large.');
  }
  XmlDocument xml(ArchiveFile file) => XmlDocument.parse(utf8.decode(file.content));
  Iterable<XmlElement> tags(XmlNode root, String name) =>
      root.descendants.whereType<XmlElement>().where((n) => n.name.local == name);
  String texts(XmlNode root) => tags(root, 't').map((node) => node.innerText).join();
  final strings = <String>[];
  final sections = <KnowledgeSection>[];
  for (final file in files) {
    final document = xml(file);
    if (file.name.endsWith('/sharedStrings.xml')) {
      strings.addAll(tags(document, 'si').map(texts));
      continue;
    }
    final String text;
    if (ext == 'xlsx') {
      text = tags(document, 'row')
          .map(
            (row) => tags(row, 'c')
                .map((cell) {
                  final value = tags(cell, 'v').firstOrNull?.innerText ?? texts(cell);
                  final index = cell.getAttribute('t') == 's' ? int.tryParse(value) : null;
                  return index != null && index >= 0 && index < strings.length ? strings[index] : value;
                })
                .join('\t'),
          )
          .join('\n');
    } else {
      text = tags(document, 'p').map(texts).where((text) => text.isNotEmpty).join('\n');
    }
    if (text.trim().isNotEmpty) sections.add((text: text, location: ext == 'docx' ? '' : file.name.split('/').last));
  }
  return sections;
}

Future<List<KnowledgeSection>> _pdf(Uint8List bytes) async {
  final directory = await (await getTemporaryDirectory()).createTemp('knowledge-pdf-');
  try {
    final file = await File('${directory.path}/input.pdf').writeAsBytes(bytes);
    final pages = await const MethodChannel('dsh/files')
        .invokeListMethod<String>('knowledgePdfText', {'path': file.path});
    return [
      for (final (index, page) in (pages ?? const <String>[]).indexed)
        if (page.trim().isNotEmpty) (text: page, location: 'PDF · ${index + 1}'),
    ];
  } on PlatformException {
    return [];
  } on MissingPluginException {
    return [];
  } finally {
    await directory.delete(recursive: true);
  }
}

Future<List<KnowledgeInput>?> receiveWechat(
  DshClient client, {
  required bool Function() current,
  required bool files,
}) async {
  final rows = <KnowledgeInput>[];
  String? batch;
  int? expected;
  var offset = 0;
  var bytes = 0;
  final fileBuffer = BytesBuilder(copy: false);
  String? fileName;
  while (current()) {
    final value = await client.rpc.call('deepOperationWeChat/read', {
      'batchId': ?batch,
      'offset': offset,
      if (files) 'files': true,
    });
    if (!current()) return null;
    if (value case {'version': 1, 'batchId': null} when batch == null) return null;
    if (value
        case {
          'version': 1,
          'batchId': final String id,
          'offset': final int start,
          'total': final int total,
          'rows': final List<Object?> page,
        }
        when (batch == null || id == batch) &&
            start == offset &&
            total >= 0 &&
            total <= 5000 &&
            (expected == null || expected == total) &&
            page.length <= 100 &&
            offset + page.length <= total &&
            (page.isNotEmpty || offset == total)) {
      batch = id;
      expected = total;
      for (final raw in page) {
        if (raw case {'name': final String name, 'data': final String data, 'end': final bool end} when files) {
          fileName ??= name;
          if (fileName != name) throw const FormatException('WeChat file changed mid-transfer.');
          final original = base64Decode(data);
          bytes += original.length;
          if (bytes > 16 * 1024 * 1024) throw const FormatException('WeChat file batch too large.');
          fileBuffer.add(original);
          if (end) {
            rows.add(await knowledgeFile(name, fileBuffer.takeBytes(), kind: 'wechat-file'));
            fileName = null;
          }
        } else {
          if (files) throw const FormatException('Invalid WeChat file.');
          final message = WeChatKnowledgeMessage.decode(raw);
          bytes += utf8.encode(message.text).length;
          if (bytes > 12 * 1024 * 1024) throw const FormatException('WeChat history too large.');
          rows.add(wechatKnowledgeInput(message));
        }
      }
      offset += page.length;
      if (offset == total) {
        if (fileName != null) throw const FormatException('Incomplete WeChat file.');
        return rows;
      }
    } else {
      throw const FormatException('Invalid WeChat sync batch.');
    }
  }
  return null;
}

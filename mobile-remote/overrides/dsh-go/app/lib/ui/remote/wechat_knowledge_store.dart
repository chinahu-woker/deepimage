import 'dart:convert';

import 'package:crypto/crypto.dart';
import 'package:path_provider/path_provider.dart';
import 'package:sqlite3/sqlite3.dart';

class WeChatKnowledgeMessage {
  const WeChatKnowledgeMessage(
    this.id,
    this.chat,
    this.sender,
    this.time,
    this.text,
  );

  factory WeChatKnowledgeMessage.decode(Object? data) {
    if (data
        case {
          'id': final String id,
          'chat': final String chat,
          'sender': final String sender,
          'time': final int time,
          'text': final String text,
        }
        when id.length == 64 &&
            chat.isNotEmpty &&
            chat.length <= 256 &&
            sender.length <= 256 &&
            time > 0 &&
            time < 253402300800 &&
            text.isNotEmpty &&
            utf8.encode(text).length <= 16 * 1024) {
      return WeChatKnowledgeMessage(id, chat, sender, time, text);
    }
    throw const FormatException('Invalid WeChat message.');
  }

  final String id;
  final String chat;
  final String sender;
  final int time;
  final String text;
}

class WeChatKnowledgeStore {
  WeChatKnowledgeStore(String accountScope)
    : _account = sha256.convert(utf8.encode(accountScope)).toString();

  final String _account;

  Future<T> _use<T>(
    T Function(Database) operation, {
    bool Function()? isCurrent,
  }) async {
    final support = await getApplicationSupportDirectory();
    if (isCurrent?.call() == false) {
      throw StateError('WeChat import cancelled.');
    }
    final db = sqlite3.open(
      '${support.path}/wechat-knowledge-$_account.sqlite',
    );
    try {
      db.execute('''
        CREATE TABLE IF NOT EXISTS messages (
          id TEXT PRIMARY KEY, chat TEXT NOT NULL, sender TEXT NOT NULL,
          time INTEGER NOT NULL, text TEXT NOT NULL
        )
      ''');
      db.execute(
        'CREATE INDEX IF NOT EXISTS messages_time ON messages (time DESC)',
      );
      return operation(db);
    } finally {
      db.close();
    }
  }

  Future<int> importMessages(
    List<WeChatKnowledgeMessage> messages, {
    required bool Function() isCurrent,
  }) => _use((db) {
    db.execute('BEGIN IMMEDIATE');
    try {
      final insert = db.prepare(
        'INSERT OR IGNORE INTO messages (id, chat, sender, time, text) VALUES (?, ?, ?, ?, ?)',
      );
      var count = 0;
      try {
        for (final row in messages) {
          insert.execute([row.id, row.chat, row.sender, row.time, row.text]);
          count += db.updatedRows;
        }
      } finally {
        insert.close();
      }
      db.execute('COMMIT');
      return count;
    } catch (_) {
      db.execute('ROLLBACK');
      rethrow;
    }
  }, isCurrent: isCurrent);

  Future<List<WeChatKnowledgeMessage>> search(String query) => _use((db) {
    final term = query.trim().toLowerCase();
    return db
        .select(
          '''
      SELECT id, chat, sender, time, text FROM messages
      WHERE ? = '' OR instr(lower(chat || char(10) || sender || char(10) || text), ?) > 0
      ORDER BY time DESC, id DESC LIMIT 120
    ''',
          [term, term],
        )
        .map((row) => WeChatKnowledgeMessage.decode(row))
        .toList();
  });

  Future<void> clear() => _use((db) {
    db.execute('PRAGMA secure_delete = ON');
    db.execute('DELETE FROM messages');
  });

  Future<List<WeChatKnowledgeMessage>> legacyMessages() => _use((db) => db.select('''
      SELECT id, chat, sender, time, text FROM messages ORDER BY time DESC, id DESC
    ''').map(WeChatKnowledgeMessage.decode).toList());
}

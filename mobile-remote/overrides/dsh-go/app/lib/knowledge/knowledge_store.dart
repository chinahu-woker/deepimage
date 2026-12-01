import 'dart:convert';
import 'dart:io';
import 'dart:isolate';
import 'dart:typed_data';

import 'package:crypto/crypto.dart';
import 'package:path_provider/path_provider.dart';
import 'package:sqlite3/sqlite3.dart';

const knowledgeFileLimit = 16 * 1024 * 1024;
const knowledgeCitationScheme = 'deepoperation-knowledge';
const _wechatFolderName = '微信聊天记录';

typedef KnowledgeCategory = ({int id, int? parent, String name, bool wechat, int count});
typedef KnowledgeDocument = ({int id, int category, String title, String kind, String origin, bool hasText});
typedef KnowledgeHit = ({int id, int document, String title, String origin, String location, String text});
typedef KnowledgeFolder = ({
  String name,
  List<List<String>> folders,
  List<({List<String> path, KnowledgeInput file})> files,
});
typedef KnowledgeTree = ({List<KnowledgeCategory> folders, List<KnowledgeDocument> files});

class KnowledgeInput {
  const KnowledgeInput({
    required this.key,
    required this.title,
    required this.kind,
    required this.origin,
    required this.sections,
    this.original,
  });

  final String key, title, kind, origin;
  final List<({String text, String location})> sections;
  final Uint8List? original;
}

String knowledgeDigest(List<int> bytes) => sha256.convert(bytes).toString();

const _cjkScripts = r'[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]';
final _words = RegExp('$_cjkScripts+|(?:(?!$_cjkScripts)[\\p{L}\\p{N}])+', unicode: true);
final _cjk = RegExp('^$_cjkScripts', unicode: true);

Iterable<String> knowledgeTerms(String text, {bool query = false}) sync* {
  for (final match in _words.allMatches(text.toLowerCase())) {
    final word = match[0]!;
    if (!_cjk.hasMatch(word)) {
      if (word.length <= 80) yield word;
      continue;
    }
    final runes = word.runes.toList();
    if (!query || runes.length == 1) {
      for (final rune in runes) {
        yield String.fromCharCode(rune);
      }
    }
    for (var i = 1; i < runes.length; i++) {
      yield String.fromCharCodes([runes[i - 1], runes[i]]);
    }
  }
}

class KnowledgeStore {
  KnowledgeStore(String account, {Future<Directory> Function()? root})
    : _account = knowledgeDigest(utf8.encode(account)),
      _root = root ?? getApplicationSupportDirectory;

  final String _account;
  final Future<Directory> Function() _root;

  Future<String> _path() async => '${(await _root()).path}/knowledge-$_account.sqlite';

  Future<T> _use<T>(T Function(Database) operation) async => _withDatabase(await _path(), operation);

  static T _withDatabase<T>(String path, T Function(Database) operation) {
    final db = sqlite3.open(path);
    try {
      _ensureCategorySchema(db);
      db.execute('PRAGMA foreign_keys = ON');
      db.execute('''
        CREATE TABLE IF NOT EXISTS document (
          id INTEGER PRIMARY KEY AUTOINCREMENT, category INTEGER NOT NULL REFERENCES category(id) ON DELETE CASCADE,
          source_key TEXT NOT NULL, title TEXT NOT NULL, kind TEXT NOT NULL, origin TEXT NOT NULL, original BLOB,
          UNIQUE(category, source_key)
        );
        CREATE TABLE IF NOT EXISTS passage (
          id INTEGER PRIMARY KEY AUTOINCREMENT, document INTEGER NOT NULL REFERENCES document(id) ON DELETE CASCADE,
          location TEXT NOT NULL, text TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS passage_document ON passage(document);
        CREATE VIRTUAL TABLE IF NOT EXISTS passage_search USING fts5(terms, tokenize='unicode61');
        CREATE TRIGGER IF NOT EXISTS passage_delete AFTER DELETE ON passage BEGIN
          DELETE FROM passage_search WHERE rowid = old.id;
        END;
      ''');
      return operation(db);
    } finally {
      db.close();
    }
  }

  static void _ensureCategorySchema(Database db) {
    String categoryTable(String table) =>
        '''
      CREATE TABLE IF NOT EXISTS $table (
        id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL COLLATE NOCASE,
        parent INTEGER REFERENCES $table(id) ON DELETE CASCADE, role TEXT UNIQUE
      )
    ''';
    final columns = db.select('PRAGMA table_info(category)');
    if (columns.any((column) => column['name'] == 'role')) return;
    // Keep existing category IDs and document references when replacing the old global name constraint.
    db.execute('PRAGMA foreign_keys = OFF');
    _transaction(db, () {
      if (db.select('PRAGMA table_info(category)').any((column) => column['name'] == 'role')) return;
      if (columns.isEmpty) {
        db.execute(categoryTable('category'));
      } else {
        db.execute(categoryTable('category_new'));
        db.execute('INSERT INTO category_new(id, name) SELECT id, name FROM category');
        final sequence = db.select("SELECT seq FROM sqlite_sequence WHERE name = 'category'").firstOrNull?['seq'];
        db.execute('DROP TABLE category; ALTER TABLE category_new RENAME TO category');
        if (sequence is int) {
          db.execute("UPDATE sqlite_sequence SET seq = max(seq, ?) WHERE name = 'category'", [sequence]);
        }
      }
      db.execute('CREATE UNIQUE INDEX category_siblings ON category(coalesce(parent, 0), name COLLATE NOCASE)');
      db.execute('CREATE INDEX category_parent ON category(parent)');
      db.execute("UPDATE category SET role = 'wechat' WHERE parent IS NULL AND name = ?", [_wechatFolderName]);
      if (db.updatedRows == 0) {
        db.execute("INSERT INTO category(name, role) VALUES (?, 'wechat')", [_wechatFolderName]);
      }
    });
  }

  static T _transaction<T>(Database db, T Function() operation) {
    db.execute('BEGIN IMMEDIATE');
    try {
      final result = operation();
      db.execute('COMMIT');
      return result;
    } catch (_) {
      db.execute('ROLLBACK');
      rethrow;
    }
  }

  Future<List<KnowledgeCategory>> categories() => _use(_categories);

  static List<KnowledgeCategory> _categories(Database db) => db
      .select('''
    SELECT c.id, c.parent, c.name, c.role, count(d.id) AS total FROM category c
    LEFT JOIN document d ON d.category = c.id GROUP BY c.id ORDER BY c.role = 'wechat' DESC, c.name COLLATE NOCASE, c.id
  ''')
      .map(
        (row) => (
          id: row['id'] as int,
          parent: row['parent'] as int?,
          name: row['name'] as String,
          wechat: row['role'] == 'wechat',
          count: row['total'] as int,
        ),
      )
      .toList();

  Future<int> createCategory(String name, {int? parent}) => _use((db) => _category(db, parent, name));

  Future<int> wechatCategory() =>
      _use((db) => db.select("SELECT id FROM category WHERE role = 'wechat'").single['id'] as int);

  static int _category(Database db, int? parent, String name, {bool reuse = false}) {
    final clean = name.trim();
    if (clean.isEmpty || clean.length > 255) throw const FormatException('Invalid category.');
    if (reuse) {
      final row = db.select('SELECT id FROM category WHERE parent IS ? AND name = ?', [parent, clean]).firstOrNull;
      if (row != null) return row['id'] as int;
    }
    db.execute('INSERT INTO category(parent, name) VALUES (?, ?)', [parent, clean]);
    return db.lastInsertRowId;
  }

  Future<KnowledgeTree> tree() => _use((db) => (folders: _categories(db), files: _documents(db)));

  Future<KnowledgeDocument?> document(int id) => _use((db) => _documents(db, id: id).firstOrNull);

  static List<KnowledgeDocument> _documents(Database db, {int? id}) => db
      .select(
        '''
    SELECT d.id, d.category, d.title, d.kind, d.origin, EXISTS(SELECT 1 FROM passage p WHERE p.document = d.id AND p.text <> '') AS has_text
    FROM document d ${id == null ? '' : 'WHERE d.id = ?'} ORDER BY d.id DESC
  ''',
        [?id],
      )
      .map(
        (r) => (
          id: r['id'] as int,
          category: r['category'] as int,
          title: r['title'] as String,
          kind: r['kind'] as String,
          origin: r['origin'] as String,
          hasText: r['has_text'] == 1,
        ),
      )
      .toList();

  Future<int> add(int category, List<KnowledgeInput> inputs, {required bool Function() current}) => _use(
    (db) => _transaction(db, () {
      if (!current() || db.select('SELECT 1 FROM category WHERE id = ?', [category]).isEmpty) {
        throw StateError('Category or account changed.');
      }
      return _add(db, category, inputs);
    }),
  );

  Future<({int category, int count})> importFolder(
    int? parent,
    KnowledgeFolder folder, {
    required bool Function() current,
  }) => _use(
    (db) => _transaction(db, () {
      if (!current()) throw StateError('Account changed.');
      final root = _category(db, parent, folder.name, reuse: true);
      final ids = <String, int>{'': root};
      int resolve(List<String> path) {
        var id = root;
        final parts = <String>[];
        for (final component in path) {
          parts.add(component);
          final parent = id;
          id = ids.putIfAbsent(jsonEncode(parts), () => _category(db, parent, component, reuse: true));
        }
        return id;
      }

      for (final path in folder.folders) {
        resolve(path);
      }
      var count = 0;
      for (final entry in folder.files) {
        count += _add(db, resolve(entry.path), [entry.file]);
      }
      return (category: root, count: count);
    }),
  );

  Future<({int category, int count})> importAtRoot(List<KnowledgeInput> inputs, {required bool Function() current}) =>
      _use(
        (db) => _transaction(db, () {
          if (!current()) throw StateError('Account changed.');
          final category = _category(db, null, '本机文件', reuse: true);
          return (category: category, count: _add(db, category, inputs));
        }),
      );

  static int _add(Database db, int category, List<KnowledgeInput> inputs) {
    var count = 0;
    for (final input in inputs) {
      db.execute(
        '''
          INSERT OR IGNORE INTO document(category, source_key, title, kind, origin, original)
          VALUES (?, ?, ?, ?, ?, ?)
        ''',
        [category, input.key, input.title, input.kind, input.origin, input.original],
      );
      if (db.updatedRows == 0) continue;
      count++;
      final id = db.lastInsertRowId;
      final sections = input.sections.isEmpty ? [(text: '', location: '')] : input.sections;
      for (final section in sections) {
        final runes = section.text.runes.toList();
        for (var offset = 0; offset < runes.length || offset == 0; offset += 850) {
          final end = (offset + 950).clamp(0, runes.length);
          final text = String.fromCharCodes(runes.getRange(offset, end));
          final location = runes.length <= 950 ? section.location : '${section.location} · ${offset + 1}–$end';
          db.execute('INSERT INTO passage(document, location, text) VALUES (?, ?, ?)', [id, location, text]);
          final terms = knowledgeTerms('${input.title} ${input.origin} $text').join(' ');
          db.execute('INSERT INTO passage_search(rowid, terms) VALUES (?, ?)', [db.lastInsertRowId, terms]);
          if (end == runes.length) break;
        }
      }
    }
    return count;
  }

  Future<void> deleteDocument(int category, int document, {bool Function()? current}) => _use((db) {
    if (current?.call() == false) throw StateError('Account changed.');
    db.execute('DELETE FROM document WHERE category = ? AND id = ?', [category, document]);
  });

  static KnowledgeHit _hit(Row row) => (
    id: row['id'] as int,
    document: row['document'] as int,
    title: row['title'] as String,
    origin: row['origin'] as String,
    location: row['location'] as String,
    text: row['text'] as String,
  );

  Future<List<KnowledgeHit>> passages(int document, {int limit = -1}) => _use(
    (db) => db
        .select(
          '''
    SELECT p.*, d.title, d.origin FROM passage p JOIN document d ON d.id = p.document
    WHERE d.id = ? ORDER BY p.id LIMIT ?
  ''',
          [document, limit],
        )
        .map(_hit)
        .toList(),
  );

  Future<KnowledgeHit?> citation(int id) => _use(
    (db) => db
        .select(
          '''
    SELECT p.*, d.title, d.origin FROM passage p JOIN document d ON d.id = p.document WHERE p.id = ?
  ''',
          [id],
        )
        .map(_hit)
        .firstOrNull,
  );

  Future<Uint8List?> original(int document) => _use(
    (db) => db.select('SELECT original FROM document WHERE id = ?', [document]).firstOrNull?['original'] as Uint8List?,
  );

  Future<List<KnowledgeHit>> lexical(int? category, Iterable<String> terms, {int? document, int limit = 24}) async {
    final selected = terms.where((term) => term.isNotEmpty).toSet().take(48).toList();
    if (selected.isEmpty) return [];
    final match = selected.map((term) => '"${term.replaceAll('"', '""')}"').join(' OR ');
    final path = await _path();
    return Isolate.run(() => _lookup(path, category, document, match, limit));
  }

  static List<KnowledgeHit> _lookup(String path, int? category, int? document, String match, int limit) {
    return _withDatabase(
      path,
      (db) => db
          .select(
            '''
      WITH RECURSIVE subtree(id) AS (
        SELECT id FROM category WHERE id = ? UNION ALL
        SELECT c.id FROM category c JOIN subtree ON c.parent = subtree.id
      )
      SELECT p.*, d.title, d.origin FROM passage_search s JOIN passage p ON p.id = s.rowid
      JOIN document d ON d.id = p.document WHERE passage_search MATCH ?
        AND (? IS NULL OR d.category IN (SELECT id FROM subtree))
        AND (? IS NULL OR d.id = ?)
      ORDER BY bm25(passage_search), p.id LIMIT ?
    ''',
            [category, match, category, document, document, limit],
          )
          .map(_hit)
          .toList(),
    );
  }
}

import 'dart:convert';
import 'dart:ffi';
import 'dart:isolate';
import 'package:ffi/ffi.dart';

@Native<
  Int32 Function(
    Pointer<Utf8>,
    Pointer<Pointer<Utf8>>,
    Int32,
    Pointer<Uint8>,
    Int32,
  )
>(symbol: 'phone_chat')
external int _chat(
  Pointer<Utf8> path,
  Pointer<Pointer<Utf8>> messages,
  int count,
  Pointer<Uint8> output,
  int capacity,
);

/// An empty message list validates the model without generating tokens.
Future<String> runOffline(String path, List<String> messages) => Isolate.run(
  () => using((arena) {
    final args = arena<Pointer<Utf8>>(messages.length + 1);
    for (var i = 0; i < messages.length; i++) {
      args[i] = messages[i].toNativeUtf8(allocator: arena);
    }
    const capacity = 65536;
    final out = arena<Uint8>(capacity);
    final length = _chat(
      path.toNativeUtf8(allocator: arena),
      args,
      messages.length,
      out,
      capacity,
    );
    if (length == -2) throw const FormatException('context');
    if (length < 0 || length > capacity) throw const FormatException('model');
    return utf8.decode(out.asTypedList(length), allowMalformed: true);
  }),
);

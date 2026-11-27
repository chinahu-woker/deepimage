import 'dart:io';
import 'package:hooks/hooks.dart';
import 'package:code_assets/code_assets.dart';

Future<void> run(String cmd, List<String> args, String cwd) async {
  final process = await Process.start(
    cmd,
    args,
    workingDirectory: cwd,
    mode: ProcessStartMode.inheritStdio,
  );
  if (await process.exitCode != 0) throw StateError('$cmd failed');
}

Future<void> main(List<String> args) => build(args, (input, output) async {
  if (!input.config.buildCodeAssets) return;
  final code = input.config.code;
  if (![OS.android, OS.iOS, OS.macOS].contains(code.targetOS)) return;
  final src = input.packageRoot.resolve('native/');
  for (final name in [
    'llama-src.tar.gz',
    'phone_inference.cpp',
    'CMakeLists.txt',
  ]) {
    output.dependencies.add(src.resolve(name));
  }
  final dir = Directory.fromUri(input.outputDirectory);
  await dir.create(recursive: true);
  await run('tar', [
    'xzf',
    src.resolve('llama-src.tar.gz').toFilePath(),
  ], dir.path);
  final flags = <String>[];
  if (code.targetOS == OS.android) {
    final cc = File.fromUri(code.cCompiler!.compiler);
    final ndk = cc.parent.parent.parent.parent.parent.parent;
    final abi = {
      Architecture.arm64: 'arm64-v8a',
      Architecture.x64: 'x86_64',
      Architecture.arm: 'armeabi-v7a',
    }[code.targetArchitecture];
    if (abi == null)
      throw UnsupportedError('Android architecture ${code.targetArchitecture}');
    flags.addAll([
      '-DCMAKE_TOOLCHAIN_FILE=${ndk.path}/build/cmake/android.toolchain.cmake',
      '-DANDROID_ABI=$abi',
      '-DANDROID_PLATFORM=android-${code.android.targetNdkApi}',
      '-DANDROID_STL=c++_static',
      '-DANDROID_SUPPORT_FLEXIBLE_PAGE_SIZES=ON',
    ]);
  } else {
    flags.add(
      '-DCMAKE_OSX_ARCHITECTURES=${code.targetArchitecture == Architecture.arm64 ? 'arm64' : 'x86_64'}',
    );
    if (code.targetOS == OS.iOS) {
      final sdk = code.iOS.targetSdk == IOSSdk.iPhoneSimulator
          ? 'iphonesimulator'
          : 'iphoneos';
      flags.addAll([
        '-DCMAKE_SYSTEM_NAME=iOS',
        '-DCMAKE_OSX_SYSROOT=$sdk',
        '-DCMAKE_OSX_DEPLOYMENT_TARGET=${code.iOS.targetVersion}.0',
      ]);
    }
  }
  await run('cmake', [
    '-S',
    src.toFilePath(),
    '-B',
    '.',
    '-DCMAKE_BUILD_TYPE=Release',
    ...flags,
  ], dir.path);
  await run('cmake', [
    '--build',
    '.',
    '--target',
    'phone_inference',
    '--parallel',
    '6',
  ], dir.path);
  final ext = code.targetOS == OS.android ? 'so' : 'dylib';
  output.assets.code.add(
    CodeAsset(
      package: input.packageName,
      name: 'inference.dart',
      linkMode: DynamicLoadingBundled(),
      file: dir.uri.resolve('libphone_inference.$ext'),
    ),
  );
});

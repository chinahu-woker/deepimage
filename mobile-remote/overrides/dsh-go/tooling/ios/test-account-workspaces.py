#!/usr/bin/env python3
"""Compile the production Foundation transaction and exercise durable recovery.
This is a filesystem test, not an iSH/device lifecycle test.
"""
from pathlib import Path
import subprocess
import tempfile

app = Path(__file__).resolve().parents[2] / 'app'
source = (app / 'ios/Runner/EngineChannel.swift').read_text()
transaction = source.split('// BEGIN AccountWorkspaces:', 1)[1].split('\n', 1)[1].split('// END AccountWorkspaces', 1)[0]
fixture = r'''
let fm = FileManager.default
let base = fm.temporaryDirectory.appendingPathComponent(UUID().uuidString)
try fm.createDirectory(at: base, withIntermediateDirectories: true)
defer { try? fm.removeItem(at: base) }
let a = String(repeating: "a", count: 64), b = String(repeating: "b", count: 64)
let freshHome = base.appendingPathComponent("fresh-home")
let freshState = base.appendingPathComponent("fresh-state")
private let fresh = AccountWorkspaces(home: freshHome, state: freshState)
try fresh.select(a, legacy: a)
precondition((try! freshHome.resourceValues(forKeys: [.isDirectoryKey])).isDirectory == true)
precondition((try! fresh.isSelected(a, legacy: nil)))
try fresh.select(a, legacy: a)

// An already claimed but absent home is a recovery error.
let parkedHome = base.appendingPathComponent("retained-home")
try fm.moveItem(at: freshHome, to: parkedHome)
do {
  try fresh.select(a, legacy: a)
  preconditionFailure("An owned but missing workspace must not be replaced")
} catch {}
precondition(!fm.fileExists(atPath: freshHome.path))
try fm.createSymbolicLink(at: freshHome, withDestinationURL: parkedHome)
do {
  try fresh.select(a, legacy: a)
  preconditionFailure("A symlink must not be accepted as the active workspace")
} catch {}

for stage in 0...3 {
  let root = base.appendingPathComponent("case-\(stage)")
  let home = root.appendingPathComponent("home"), state = root.appendingPathComponent("state")
  let from = state.appendingPathComponent("homes/" + a), to = state.appendingPathComponent("homes/" + b)
  try fm.createDirectory(at: home, withIntermediateDirectories: true)
  try Data("A draft".utf8).write(to: home.appendingPathComponent("draft"))
  let store = AccountWorkspaces(home: home, state: state)
  if stage == 0 { try store.select(b, legacy: a) }
  else {
    try fm.createDirectory(at: to, withIntermediateDirectories: true)
    try Data(a.utf8).write(to: state.appendingPathComponent("active"))
    try Data((a + "\n" + b).utf8).write(to: state.appendingPathComponent("switch"))
    if stage >= 2 { try fm.moveItem(at: home, to: from) }
    if stage >= 3 { try fm.moveItem(at: to, to: home) }
    try store.select(b, legacy: a)
  }
  precondition(!fm.fileExists(atPath: home.appendingPathComponent("draft").path))
  try Data("B draft".utf8).write(to: home.appendingPathComponent("draft"))
  try store.select(a, legacy: a)
  precondition(try String(contentsOf: home.appendingPathComponent("draft"), encoding: .utf8) == "A draft")
  try store.select(b, legacy: a)
  precondition(try String(contentsOf: home.appendingPathComponent("draft"), encoding: .utf8) == "B draft")
}
print("Account workspace round-trip and recovery passed")
'''
# Swift assertions cannot themselves throw.
fixture = fixture.replace('precondition(try String(contentsOf:', 'precondition((try! String(contentsOf:').replace('encoding: .utf8) ==', 'encoding: .utf8)) ==')
with tempfile.TemporaryDirectory(prefix='do-workspaces-swift-') as directory:
    directory = Path(directory)
    main = directory / 'main.swift'
    main.write_text('import Foundation\n' + transaction + fixture)
    binary = directory / 'workspaces'
    subprocess.run(['swiftc', str(main), '-o', str(binary)], check=True)
    subprocess.run([str(binary)], check=True)

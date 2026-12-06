'use strict'
const path = require('node:path')
const { execFile, spawn } = require('node:child_process')
const { promisify } = require('node:util')
const run = promisify(execFile)

function validateRestart(plan) {
  const restart = plan.restart
  if (!restart || !Array.isArray(plan.pids) || !['darwin', 'win32'].includes(restart.platform) || !Number.isSafeInteger(restart.desktopPid) || restart.desktopPid <= 1 || !plan.pids.includes(restart.desktopPid)) throw new Error('自动重启进程信息无效。')
  const paths = restart.platform === 'win32' ? path.win32 : path.posix
  if (typeof restart.executable !== 'string' || !paths.isAbsolute(restart.executable) || !Array.isArray(restart.args) || restart.args.some(arg => typeof arg !== 'string')) throw new Error('自动重启启动信息无效。')
  if (restart.platform === 'darwin' && !restart.executable.includes('.app/Contents/MacOS/')) throw new Error('自动重启目标不是桌面应用。')
  return restart
}

async function requestQuit(plan, options = {}) {
  const restart = validateRestart(plan)
  const execute = options.run || run
  if (restart.platform === 'darwin') {
    // NSRunningApplication targets this PID and requests a normal application quit.
    // Do not use forceTerminate, which would bypass the host's cleanup handlers.
    const script = `ObjC.import('AppKit');
      function run(argv) {
        const target = $.NSRunningApplication.runningApplicationWithProcessIdentifier(Number(argv[0]));
        if (!ObjC.unwrap(target.localizedName)) return;
        const actual = ObjC.unwrap(target.executableURL.path.stringByResolvingSymlinksInPath);
        const expected = ObjC.unwrap($(argv[1]).stringByResolvingSymlinksInPath);
        if (actual !== expected) throw new Error('自动重启目标进程已变化。');
        if (!target.terminate) throw new Error('应用拒绝退出，当前版本将继续运行。');
      }`
    try { await execute('/usr/bin/osascript', ['-l', 'JavaScript', '-e', script, String(restart.desktopPid), restart.executable], { timeout: 15000 }) }
    catch (error) { throw new Error('应用未能安全退出，更新已取消并保留当前版本。', { cause: error }) }
    return
  }
  // Restart Manager delivers shutdown notifications to only the registered process
  // identities. Flags=0 deliberately excludes forced termination and system restart.
  // The desktop owns Host shutdown. Sending CTRL_C to the Host in parallel can
  // break the desktop's cleanup RPC before it finishes closing the profile.
  const input = Buffer.from(JSON.stringify({ executable: restart.executable, targets: [restart.desktopPid] })).toString('base64')
  const script = `$ErrorActionPreference = 'Stop'
$target = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String('${input}')) | ConvertFrom-Json
Add-Type -TypeDefinition @'
using System;
using System.Diagnostics;
using System.ComponentModel;
using System.Text;
using System.Runtime.InteropServices;
using System.Runtime.InteropServices.ComTypes;
public static class DeepOperationRestart {
  [StructLayout(LayoutKind.Sequential)] public struct UniqueProcess { public int ProcessId; public FILETIME ProcessStartTime; }
  [DllImport("rstrtmgr.dll", CharSet=CharSet.Unicode)] static extern int RmStartSession(out uint session, int flags, StringBuilder key);
  [DllImport("rstrtmgr.dll", CharSet=CharSet.Unicode)] static extern int RmRegisterResources(uint session, uint files, string[] names, uint count, UniqueProcess[] processes, uint services, string[] serviceNames);
  [DllImport("rstrtmgr.dll")] static extern int RmShutdown(uint session, uint flags, IntPtr callback);
  [DllImport("rstrtmgr.dll")] static extern int RmEndSession(uint session);
  public static void Quit(int[] targets, string executable) {
    var processes = new System.Collections.Generic.List<UniqueProcess>();
    foreach (int target in targets) {
      Process process;
      try { process = Process.GetProcessById(target); } catch (ArgumentException) { continue; }
      using (process) {
        if (!String.Equals(process.MainModule.FileName, executable, StringComparison.OrdinalIgnoreCase)) throw new InvalidOperationException("自动重启目标进程已变化。");
        long start = process.StartTime.ToFileTime();
        processes.Add(new UniqueProcess { ProcessId = target, ProcessStartTime = new FILETIME { dwLowDateTime = (int)start, dwHighDateTime = (int)(start >> 32) } });
      }
    }
    if (processes.Count == 0) return;
    uint session;
    int result = RmStartSession(out session, 0, new StringBuilder(33));
    if (result != 0) throw new Win32Exception(result);
    try {
      result = RmRegisterResources(session, 0, null, (uint)processes.Count, processes.ToArray(), 0, null);
      if (result == 0) result = RmShutdown(session, 0, IntPtr.Zero);
      if (result != 0) throw new Win32Exception(result);
    } finally { RmEndSession(session); }
  }
}
'@
[DeepOperationRestart]::Quit([int[]]$target.targets, [string]$target.executable)`
  const encoded = Buffer.from(script, 'utf16le').toString('base64')
  try { await execute(path.win32.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe'), ['-NoProfile', '-NonInteractive', '-EncodedCommand', encoded], { windowsHide: true, timeout: 60000 }) }
  catch (error) { throw new Error('应用未能安全退出，更新已取消并保留当前版本。', { cause: error }) }
}

async function relaunch(plan, options = {}) {
  const restart = validateRestart(plan)
  const environment = { ...process.env, DSH_HOME: plan.home }
  delete environment.ELECTRON_RUN_AS_NODE
  delete environment.NODE_OPTIONS
  const child = (options.spawn || spawn)(restart.executable, restart.args, {
    detached: true, stdio: 'ignore', windowsHide: false, env: environment,
  })
  await new Promise((resolve, reject) => { child.once('spawn', resolve); child.once('error', reject) })
  child.unref()
}

module.exports = { validateRestart, requestQuit, relaunch }

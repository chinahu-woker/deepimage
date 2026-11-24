param(
    [string]$NodePath = (Get-Command node -ErrorAction Stop).Source,
    [string]$InstallerDirectory = (Join-Path $PSScriptRoot '../installer/windows')
)
$ErrorActionPreference = 'Stop'
. (Join-Path $InstallerDirectory 'process.ps1')

function Assert-Equal($actual, $expected, [string]$message) {
    if ($actual -cne $expected) { throw "$message (expected: $expected; actual: $actual)" }
}

$directory = Join-Path ([System.IO.Path]::GetTempPath()) ('deepimage & %TEMP% ! (test)-' + [guid]::NewGuid().ToString('N'))
[void](New-Item -ItemType Directory -Path $directory)
try {
    # Parse the installer without loading Windows Forms on other systems.
    foreach ($name in @('install.ps1', 'check-profile.ps1', 'process.ps1')) {
        $tokens = $null
        $parseErrors = $null
        [void][System.Management.Automation.Language.Parser]::ParseFile((Join-Path $InstallerDirectory $name), [ref]$tokens, [ref]$parseErrors)
        Assert-Equal $parseErrors.Count 0 "$name must parse"
    }
    $configFile = Join-Path $directory 'package.json'
    $checkProfile = Join-Path $InstallerDirectory 'check-profile.ps1'
    foreach ($json in @('{}', '{"dependencies":null}', '{"dependencies":{}}', '{"dependencies":{"dsh-media-generation":"0.2.20"}}')) {
        [IO.File]::WriteAllText($configFile, $json)
        & $checkProfile -Path $configFile
        Assert-Equal ([IO.File]::ReadAllText($configFile)) $json 'Checking a profile must preserve its contents'
    }
    foreach ($json in @('{"dependencies":{"dsh-xiaohongshu-workspace":"1"}}', '{"dependencies":{"dsh-xiaohongshu-workspace":null}}', '{"dependencies":[]}', '{"dependencies":""}', 'null', '{broken')) {
        [IO.File]::WriteAllText($configFile, $json)
        $failure = $null
        try { & $checkProfile -Path $configFile } catch { $failure = $_ }
        if (-not $failure -or $failure.FullyQualifiedErrorId -like 'NullArray*') { throw "Expected a profile-specific error for $json" }
    }
    $fixture = Join-Path $directory 'native-output.cjs'
    [System.IO.File]::WriteAllText($fixture, @'
const mode = process.argv[2]
if (mode === 'warning') {
  process.stdout.write('installation complete\n')
  process.stderr.write('warning from installer\n')
} else if (mode === 'failure') {
  process.stderr.write('installation failed\n')
  process.exitCode = 7
} else if (mode === 'large') {
  process.stdout.write('a'.repeat(512 * 1024))
  process.stderr.write('b'.repeat(512 * 1024))
} else if (mode === 'environment') {
  process.stdout.write(process.env.DEEPIMAGE_PROCESS_TEST)
} else if (mode === 'wait') {
  setTimeout(() => process.stdout.write('complete'), 400)
}
'@)
    $result = Invoke-InstallerProcess -FilePath $NodePath -Arguments ('"{0}" warning' -f $fixture)
    Assert-Equal $result.ExitCode 0 'stderr must not turn a successful command into failure'
    if (-not $result.Output.Contains('installation complete') -or -not $result.Output.Contains('warning from installer')) { throw 'Both output streams must be retained' }
    $result = Invoke-InstallerProcess -FilePath $NodePath -Arguments ('"{0}" failure' -f $fixture)
    Assert-Equal $result.ExitCode 7 'Real failures must retain their exit code'
    if (-not $result.Output.Contains('installation failed')) { throw 'Failure diagnostics must be retained' }
    $result = Invoke-InstallerProcess -FilePath $NodePath -Arguments ('"{0}" warning' -f $fixture)
    Assert-Equal $result.ExitCode 0 'A previous failure must not leak its exit code into success'
    $result = Invoke-InstallerProcess -FilePath $NodePath -Arguments ('"{0}" large' -f $fixture)
    Assert-Equal $result.ExitCode 0 'Large output must finish without pipe deadlock'
    Assert-Equal $result.Output.Length (1024 * 1024 + [Environment]::NewLine.Length) 'Large output must be complete'
    $previous = $env:DEEPIMAGE_PROCESS_TEST
    $result = Invoke-InstallerProcess -FilePath $NodePath -Arguments ('"{0}" environment' -f $fixture) -Environment @{ DEEPIMAGE_PROCESS_TEST = 'child-only' }
    Assert-Equal $result.Output 'child-only' 'Child environment must reach the command'
    Assert-Equal $env:DEEPIMAGE_PROCESS_TEST $previous 'Child environment must not alter the installer environment'
    $progress = @{ Count = 0 }
    $result = Invoke-InstallerProcess -FilePath $NodePath -Arguments ('"{0}" wait' -f $fixture) -OnWait { $progress.Count++ }
    if ($progress.Count -lt 1) { throw 'Progress updates must run while waiting for a command' }
    Assert-Equal $result.Output 'complete' 'Waiting must preserve the final output'
    $failedToStart = $false
    try { Invoke-InstallerProcess -FilePath (Join-Path $directory 'missing-executable') | Out-Null }
    catch { $failedToStart = $true }
    Assert-Equal $failedToStart $true 'An executable that cannot start must remain a failure'

    if ($env:OS -eq 'Windows_NT') {
        $cli = Join-Path $directory 'mock dsh.cmd'
        $package = Join-Path $directory 'plugin package.tgz'
        [System.IO.File]::WriteAllText($cli, (@'
@echo off
if not "%~1"=="plugin" exit /b 9
if not "%~2"=="--profile" exit /b 9
if not "%~3"=="desktop" exit /b 9
if not "%~4"=="add" exit /b 9
if not "%~5"=="%DEEPIMAGE_INSTALL_PACKAGE%" exit /b 9
echo warning from cmd 1>&2
exit /b %DEEPIMAGE_TEST_EXIT_CODE%
'@).Replace("`n", "`r`n"))
        # Exercise the exact cmd argument string shipped in the installer.
        $installer = Get-Content -Raw (Join-Path $InstallerDirectory 'install.ps1')
        $command = [regex]::Match($installer, '-FilePath \$env:ComSpec -Arguments ''([^'']+)''').Groups[1].Value
        if (-not $command) { throw 'Cannot locate installer cmd arguments' }
        foreach ($code in @(0, 7)) {
            $result = Invoke-InstallerProcess -FilePath $env:ComSpec -Arguments $command -Environment @{ DEEPIMAGE_INSTALL_CLI = $cli; DEEPIMAGE_INSTALL_PACKAGE = $package; DEEPIMAGE_TEST_EXIT_CODE = [string]$code }
            Assert-Equal $result.ExitCode $code 'cmd paths and argument quoting must preserve exit codes'
            if (-not $result.Output.Contains('warning from cmd')) { throw 'cmd stderr must be retained' }
        }
    } else {
        Write-Output 'Windows cmd.exe invocation requires a Windows run.'
    }
    Write-Output 'Windows installer process checks passed.'
} finally {
    Remove-Item -LiteralPath $directory -Recurse -Force
}

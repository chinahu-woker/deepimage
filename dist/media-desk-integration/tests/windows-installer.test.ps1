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

    $payload = Join-Path $directory 'expected.tgz'
    [IO.File]::WriteAllText($payload, 'signed archive fixture')
    $expected = (Get-FileHash -Algorithm SHA256 -LiteralPath $payload).Hash.ToLowerInvariant()
    $destination = Join-Path $directory 'download.tgz'
    $originalProcess = ${function:Invoke-InstallerProcess}
    try {
        $script:downloadTest = @{ Requests = @(); Mode = 'healthy' }
        function Invoke-InstallerProcess {
            param($FilePath, $Arguments, $OnWait)
            $url = [regex]::Match($Arguments, 'https://[^" ]+').Value
            $target = [regex]::Match($Arguments, '--output "([^"]+)"').Groups[1].Value
            $script:downloadTest.Requests += $url
            $cdn = $url.StartsWith('https://download.deepoperation.aikna.cn/')
            if ($script:downloadTest.Mode -eq 'failure' -or ($cdn -and $script:downloadTest.Mode -eq 'fallback')) { return [pscustomobject]@{ ExitCode = 28; Output = 'connection timed out' } }
            if ($cdn -and $script:downloadTest.Mode -eq 'corrupt') { [IO.File]::WriteAllText($target, 'corrupt archive') }
            else { [IO.File]::WriteAllText($target, 'signed archive fixture') }
            return [pscustomobject]@{ ExitCode = 0; Output = '' }
        }
        $fileName = 'deepoperation-integrated-0.2.29.tgz'
        foreach ($mode in @('healthy', 'fallback', 'corrupt')) {
            $script:downloadTest = @{ Requests = @(); Mode = $mode }
            Save-PluginDownload -FileName $fileName -Destination $destination -ExpectedHash $expected -CurlPath 'curl'
            Assert-Equal $script:downloadTest.Requests[0] ('https://download.deepoperation.aikna.cn/api/packages/file/' + $fileName) 'CDN must be used first'
            Assert-Equal $script:downloadTest.Requests.Count $(if ($mode -eq 'healthy') { 1 } else { 2 }) 'Origin is used only after CDN failure'
            Assert-Equal (Get-FileHash -Algorithm SHA256 -LiteralPath $destination).Hash.ToLowerInvariant() $expected 'Only a complete matching archive may be accepted'
            if ($mode -ne 'healthy') { Assert-Equal $script:downloadTest.Requests[1] ('https://deepoperation.aikna.cn/api/packages/file/' + $fileName) 'Fallback must use the trusted origin' }
        }
        $script:downloadTest = @{ Requests = @(); Mode = 'failure' }
        $failure = $null
        try { Save-PluginDownload -FileName $fileName -Destination $destination -ExpectedHash $expected -CurlPath 'curl' } catch { $failure = $_ }
        if (-not $failure -or -not $failure.Exception.Message.Contains('connection timed out')) { throw 'Download failure must retain useful diagnostics' }
        Assert-Equal (Test-Path -LiteralPath $destination) $false 'A failed download must not leave an installable partial file'
        $script:downloadTest.Requests = @()
        $failure = $null
        try { Save-PluginDownload -FileName '../untrusted.tgz' -Destination $destination -ExpectedHash $expected -CurlPath 'curl' } catch { $failure = $_ }
        if (-not $failure) { throw 'Untrusted archive paths must be rejected' }
        Assert-Equal $script:downloadTest.Requests.Count 0 'Invalid metadata must never reach the network'
    } finally { ${function:Invoke-InstallerProcess} = $originalProcess }
    Write-Output 'Windows GUI and full Harness installation require a Windows run.'
    Write-Output 'Windows installer process checks passed.'
} finally {
    Remove-Item -LiteralPath $directory -Recurse -Force
}

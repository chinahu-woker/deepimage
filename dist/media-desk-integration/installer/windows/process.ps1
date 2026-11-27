# Capture native output as text, independently of Windows PowerShell's error stream.
function Invoke-InstallerProcess {
    param(
        [Parameter(Mandatory = $true)][string]$FilePath,
        [string]$Arguments = '',
        [hashtable]$Environment = @{},
        [scriptblock]$OnWait
    )
    $process = New-Object System.Diagnostics.Process
    try {
        $process.StartInfo.FileName = $FilePath
        $process.StartInfo.Arguments = $Arguments
        $process.StartInfo.UseShellExecute = $false
        $process.StartInfo.CreateNoWindow = $true
        $process.StartInfo.RedirectStandardOutput = $true
        $process.StartInfo.RedirectStandardError = $true
        $process.StartInfo.StandardOutputEncoding = [System.Text.Encoding]::UTF8
        $process.StartInfo.StandardErrorEncoding = [System.Text.Encoding]::UTF8
        foreach ($name in $Environment.Keys) {
            $process.StartInfo.EnvironmentVariables[$name] = $Environment[$name]
        }
        [void]$process.Start()
        # Drain both streams concurrently so verbose installs cannot block on a full pipe.
        $stdout = $process.StandardOutput.ReadToEndAsync()
        $stderr = $process.StandardError.ReadToEndAsync()
        while (-not $process.WaitForExit(100)) {
            if ($OnWait) { & $OnWait | Out-Null }
        }
        $process.WaitForExit()
        [pscustomobject]@{
            ExitCode = $process.ExitCode
            Output = ($stdout.GetAwaiter().GetResult(), $stderr.GetAwaiter().GetResult() | Where-Object { $_ }) -join [Environment]::NewLine
        }
    } finally {
        $process.Dispose()
    }
}

function Save-PluginDownload {
    param(
        [Parameter(Mandatory = $true)][string]$FileName,
        [Parameter(Mandatory = $true)][string]$Destination,
        [Parameter(Mandatory = $true)][string]$ExpectedHash,
        [Parameter(Mandatory = $true)][string]$CurlPath,
        [scriptblock]$OnWait
    )
    if ($FileName -cnotmatch '^deepoperation-integrated-[0-9]+\.[0-9]+\.[0-9]+\.tgz$' -or $ExpectedHash -cnotmatch '^[a-f0-9]{64}$') { throw '插件下载清单无效。' }
    $errors = @()
    foreach ($origin in @('https://download.deepoperation.aikna.cn', 'https://deepoperation.aikna.cn')) {
        Remove-Item -LiteralPath $Destination -Force -ErrorAction SilentlyContinue
        $url = $origin + '/api/packages/file/' + $FileName
        $arguments = '--disable --fail --silent --show-error --proto "=https" --max-filesize 41943040 --connect-timeout 20 --max-time 300 --speed-time 30 --speed-limit 1024 --output "{0}" "{1}"' -f $Destination, $url
        try {
            $result = Invoke-InstallerProcess -FilePath $CurlPath -Arguments $arguments -OnWait $OnWait
            if ($result.ExitCode -ne 0) { throw "下载退出码 $($result.ExitCode)：$($result.Output)" }
            if ((Get-FileHash -Algorithm SHA256 -LiteralPath $Destination).Hash.ToLowerInvariant() -ne $ExpectedHash) { throw '插件包 SHA-256 校验失败。' }
            return
        } catch { $errors += $origin + '：' + $_.Exception.Message }
    }
    Remove-Item -LiteralPath $Destination -Force -ErrorAction SilentlyContinue
    throw ("CDN 和备用下载均失败，请检查网络后重试。`r`n" + ($errors -join "`r`n"))
}

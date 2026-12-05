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

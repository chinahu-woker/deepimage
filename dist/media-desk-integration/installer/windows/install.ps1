Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
[System.Windows.Forms.Application]::EnableVisualStyles()
$ErrorActionPreference = 'Stop'
$title = '安装 deepOperation'
$installationCompleted = $false
$temporaryPackage = $null
function Show-Message([string]$message, [System.Windows.Forms.MessageBoxIcon]$icon = 'Information') {
    [void][System.Windows.Forms.MessageBox]::Show($message, $title, 'OK', $icon)
}
try {
    . (Join-Path $PSScriptRoot 'process.ps1')
    $candidates = @(
        (Join-Path $env:LOCALAPPDATA 'Programs\DeepSeek Harness\DeepSeek Harness.exe'),
        (Join-Path $env:ProgramFiles 'DeepSeek Harness\DeepSeek Harness.exe')
    )
    $app = $candidates | Where-Object { Test-Path -LiteralPath $_ -PathType Leaf } | Select-Object -First 1
    if (-not $app) {
        $choice = [System.Windows.Forms.MessageBox]::Show('没有在常用目录找到 DeepSeek Harness。选择“是”从 DeepSeek 官网下载并启动官方安装程序，选择“否”手动指定已有应用。', $title, 'YesNoCancel', 'Question')
        if ($choice -eq [System.Windows.Forms.DialogResult]::Cancel) { return }
        if ($choice -eq [System.Windows.Forms.DialogResult]::Yes) {
            $vendorSetup = Join-Path ([IO.Path]::GetTempPath()) ('deepseek-harness-' + [guid]::NewGuid() + '.exe')
            try {
                $curl = Join-Path $env:SystemRoot 'System32\curl.exe'
                & $curl --disable --fail --silent --show-error --location --proto '=https' --proto-redir '=https' --retry 2 --connect-timeout 20 --max-time 900 --output $vendorSetup 'https://download.deepseek.com/desktop/dsh-latest-windows-x64.exe'
                if ($LASTEXITCODE -ne 0) { throw '下载官方 Harness 失败，请检查网络。' }
                $signature = Get-AuthenticodeSignature -LiteralPath $vendorSetup
                if ($signature.Status -ne 'Valid' -or $signature.SignerCertificate.GetNameInfo([Security.Cryptography.X509Certificates.X509NameType]::SimpleName, $false) -ne 'Hangzhou DeepSeek Artificial Intelligence Co., Ltd.') { throw '官方 Harness 安装程序的发布者签名校验失败。' }
                $setup = Start-Process -FilePath $vendorSetup -Wait -PassThru
                if ($setup.ExitCode -ne 0) { throw '官方 Harness 安装未完成。' }
            } finally { Remove-Item -LiteralPath $vendorSetup -Force -ErrorAction SilentlyContinue }
            $app = $candidates | Where-Object { Test-Path -LiteralPath $_ -PathType Leaf } | Select-Object -First 1
        }
    }
    if (-not $app) {
        Show-Message '未在常用位置找到 DeepSeek Harness，请选择已安装的 DeepSeek Harness.exe。'
        $picker = New-Object System.Windows.Forms.OpenFileDialog
        $picker.Title = '选择 DeepSeek Harness.exe'
        $picker.Filter = 'DeepSeek Harness|DeepSeek Harness.exe|应用程序|*.exe'
        if ($picker.ShowDialog() -ne [System.Windows.Forms.DialogResult]::OK) { return }
        $app = $picker.FileName
    }
    $cli = Join-Path (Split-Path -Parent $app) 'resources\runtime\cli\bin\dsh.cmd'
    if (-not (Test-Path -LiteralPath $cli -PathType Leaf)) { throw '无法找到桌面应用内置的 dsh 命令，请检查所选应用。' }
    $dshHome = if ($env:DSH_HOME) { $env:DSH_HOME } else { Join-Path $env:USERPROFILE '.dsh' }
    $profilePackage = Join-Path $dshHome 'profiles\desktop\package.json'
    if (-not (Test-Path -LiteralPath $profilePackage -PathType Leaf)) {
        $firstRun = [System.Windows.Forms.MessageBox]::Show('首次安装需要 DeepSeek Harness 创建桌面配置。点击“确定”打开 Harness，然后完成首次启动并从托盘退出。', $title, 'OKCancel', 'Information')
        if ($firstRun -ne [System.Windows.Forms.DialogResult]::OK) { return }
        Start-Process -FilePath $app
        Show-Message '完成 Harness 首次启动并退出后，点击“确定”继续。'
        if (-not (Test-Path -LiteralPath $profilePackage -PathType Leaf)) { throw 'Harness 尚未创建桌面配置，请先完成首次启动。' }
    }
    while (Get-Process -Name 'DeepSeek Harness' -ErrorAction SilentlyContinue) {
        $answer = [System.Windows.Forms.MessageBox]::Show('请从任务栏托盘完全退出 DeepSeek Harness，然后点击“确定”。', $title, 'OKCancel', 'Information')
        if ($answer -ne [System.Windows.Forms.DialogResult]::OK) { return }
    }
    $answer = [System.Windows.Forms.MessageBox]::Show('安装器将准备插件、浏览器、视频画布和媒体工具。首次安装需要联网，请预留 3 GB 磁盘空间。', $title, 'OKCancel', 'Information')
    if ($answer -ne [System.Windows.Forms.DialogResult]::OK) { return }
    $working = New-Object System.Windows.Forms.Form
    $working.Text = $title
    $working.StartPosition = 'CenterScreen'
    $working.Size = New-Object System.Drawing.Size(420, 130)
    $working.ControlBox = $false
    $workingLabel = New-Object System.Windows.Forms.Label
    $workingLabel.Text = '正在安装 deepOperation，请不要关闭安装器…'
    $workingLabel.AutoSize = $true
    $workingLabel.Location = New-Object System.Drawing.Point(20, 30)
    $working.Controls.Add($workingLabel)
    $working.Show()
    [System.Windows.Forms.Application]::DoEvents()
    $package = Join-Path $PSScriptRoot 'deepoperation-plugin.tgz'
    $expected = (Get-Content -LiteralPath (Join-Path $PSScriptRoot 'plugin.sha256') -Raw).Trim().ToLowerInvariant()
    if (-not (Test-Path -LiteralPath $package -PathType Leaf)) {
        $downloadManifest = Join-Path $PSScriptRoot 'plugin.download'
        if (-not (Test-Path -LiteralPath $downloadManifest -PathType Leaf)) { throw '安装包不完整：缺少插件文件。' }
        $filename = (Get-Content -LiteralPath $downloadManifest -Raw).Trim()
        if ($filename -cnotmatch '^deepoperation-integrated-[0-9]+\.[0-9]+\.[0-9]+\.tgz$') { throw '插件下载清单无效。' }
        $temporaryPackage = Join-Path ([IO.Path]::GetTempPath()) ('deepoperation-' + [guid]::NewGuid() + '.tgz')
        $workingLabel.Text = '正在通过下载加速网络获取签名插件…'
        $curl = Join-Path $env:SystemRoot 'System32\curl.exe'
        Save-PluginDownload -FileName $filename -Destination $temporaryPackage -ExpectedHash $expected -CurlPath $curl -OnWait { [System.Windows.Forms.Application]::DoEvents() }
        $package = $temporaryPackage
    }
    $hash = (Get-FileHash -Algorithm SHA256 -LiteralPath $package).Hash.ToLowerInvariant()
    if ($hash -ne $expected) { throw '插件包校验失败，请重新下载安装器。' }
    $verifier = Join-Path $PSScriptRoot 'verify-package.cjs'
    if (-not (Test-Path -LiteralPath $verifier -PathType Leaf)) { throw '安装包不完整：缺少发布签名验证程序。' }
    $verification = Invoke-InstallerProcess -FilePath $app -Arguments ('"{0}" "{1}"' -f $verifier, $package) -Environment @{ ELECTRON_RUN_AS_NODE = '1' } -OnWait { [System.Windows.Forms.Application]::DoEvents() }
    if ($verification.ExitCode -ne 0) { throw ("发布签名验证失败，安装已停止。`r`n" + $verification.Output) }
    & (Join-Path $PSScriptRoot 'check-profile.ps1') -Path $profilePackage
    $store = Join-Path $dshHome 'deepoperation-installers'
    [void](New-Item -ItemType Directory -Force -Path $store)
    $permanent = Join-Path $store "$hash.tgz"
    if (-not (Test-Path -LiteralPath $permanent)) { Copy-Item -LiteralPath $package -Destination $permanent }
    elseif ((Get-FileHash -Algorithm SHA256 -LiteralPath $permanent).Hash.ToLowerInvariant() -ne $hash) { throw '已保存的插件包校验失败。' }
    $runtimeScript = Join-Path $PSScriptRoot 'desktop-runtime.cjs'
    $canvas = Join-Path $PSScriptRoot 'canvas.tgz'
    $workingLabel.Text = '正在准备视频画布、媒体工具和浏览器…'
    $runtimeArguments = '"{0}"' -f $runtimeScript
    if (Test-Path -LiteralPath $canvas -PathType Leaf) { $runtimeArguments += ' "{0}"' -f $canvas }
    $runtime = Invoke-InstallerProcess -FilePath $app -Arguments $runtimeArguments -Environment @{ ELECTRON_RUN_AS_NODE = '1' } -OnWait { [System.Windows.Forms.Application]::DoEvents() }
    if ($runtime.ExitCode -ne 0) { throw ("准备桌面运行环境失败。请检查网络并重新运行安装器。`r`n" + $runtime.Output) }
    $cacheScript = Join-Path $PSScriptRoot 'cache-account-browser.cjs'
    $browserArchive = Join-Path $PSScriptRoot 'windows-x64.zip'
    $cacheArguments = '"{0}"' -f $cacheScript
    if (Test-Path -LiteralPath $browserArchive -PathType Leaf) { $cacheArguments += ' "{0}"' -f $browserArchive }
    $cache = Invoke-InstallerProcess -FilePath $app -Arguments $cacheArguments -Environment @{ ELECTRON_RUN_AS_NODE = '1' } -OnWait { [System.Windows.Forms.Application]::DoEvents() }
    if ($cache.ExitCode -ne 0) { throw ("准备小红书浏览器失败。`r`n" + $cache.Output) }
    $updateScript = Join-Path $PSScriptRoot 'update-runtime.cjs'
    $install = Invoke-InstallerProcess -FilePath $app -Arguments ('"{0}" "{1}"' -f $updateScript, $permanent) -Environment @{ ELECTRON_RUN_AS_NODE = '1' } -OnWait { [System.Windows.Forms.Application]::DoEvents() }
    if ($install.ExitCode -ne 0) { throw "安装命令未正常完成（退出码 $($install.ExitCode)）。请确认已打开过桌面版并完全退出，然后检查网络及应用版本。`r`n`r`n$($install.Output)" }
    $installationCompleted = $true
    $working.Close()
    $completion = New-Object System.Windows.Forms.Form
    $completion.Text = $title
    $completion.StartPosition = 'CenterScreen'
    $completion.Size = New-Object System.Drawing.Size(470, 180)
    $completion.FormBorderStyle = 'FixedDialog'
    $completion.MaximizeBox = $false
    $completion.MinimizeBox = $false
    $label = New-Object System.Windows.Forms.Label
    $label.Text = "安装完成！可在设置中使用 deepOperation 和创作工作台。`r`n安装器将在 8 秒后自动退出。"
    $label.AutoSize = $true
    $label.Location = New-Object System.Drawing.Point(20, 20)
    $completion.Controls.Add($label)
    $openButton = New-Object System.Windows.Forms.Button
    $openButton.Text = '打开 Harness'
    $openButton.AutoSize = $true
    $openButton.Location = New-Object System.Drawing.Point(240, 90)
    $openButton.Add_Click({ $completion.Tag = 'open'; $completion.Close() })
    $completion.Controls.Add($openButton)
    $doneButton = New-Object System.Windows.Forms.Button
    $doneButton.Text = '完成'
    $doneButton.Location = New-Object System.Drawing.Point(350, 90)
    $doneButton.Add_Click({ $completion.Close() })
    $completion.Controls.Add($doneButton)
    $timer = New-Object System.Windows.Forms.Timer
    $timer.Interval = 8000
    $timer.Add_Tick({ $timer.Stop(); $completion.Close() })
    $completion.Add_Shown({ $timer.Start() })
    [void]$completion.ShowDialog()
    $timer.Stop()
    $timer.Dispose()
    if ($completion.Tag -eq 'open') { Start-Process -FilePath $app -ErrorAction Stop }
    $completion.Dispose()
} catch {
    if ($working -and -not $working.IsDisposed) { $working.Close() }
    if ($installationCompleted) {
        Show-Message ("deepOperation 已安装成功，但后续操作未完成。请手动打开 DeepSeek Harness。`r`n`r`n" + $_.Exception.Message) 'Warning'
    } else {
        Show-Message ("安装器遇到问题：`r`n" + $_.Exception.Message) 'Error'
    }
} finally {
    if ($temporaryPackage) { Remove-Item -LiteralPath $temporaryPackage -Force -ErrorAction SilentlyContinue }
    if ($working) { $working.Dispose() }
}

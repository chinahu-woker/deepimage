param([Parameter(Mandatory = $true)][string]$Path)

$ErrorActionPreference = 'Stop'
try {
    $desktopProfile = Get-Content -LiteralPath $Path -Encoding UTF8 -Raw | ConvertFrom-Json
} catch {
    throw "无法读取 Harness 桌面配置，请检查文件：$Path"
}
if ($desktopProfile -isnot [pscustomobject]) {
    throw "Harness 桌面配置应为 JSON 对象，请检查文件：$Path"
}
$dependencies = $desktopProfile.dependencies
# Harness can create a profile before the first plugin has been installed.
if ($null -eq $dependencies) { return }
if ($dependencies -isnot [pscustomobject]) {
    throw "Harness 桌面配置的 dependencies 应为 JSON 对象，请检查文件：$Path"
}
if ($dependencies.PSObject.Properties['dsh-xiaohongshu-workspace']) {
    throw '检测到独立创作工作台。请先备份配置并按安装说明迁移，避免重复加载或丢失草稿。'
}

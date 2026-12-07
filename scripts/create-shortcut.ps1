$ErrorActionPreference = "Stop"
$root = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$electronExe = Join-Path $root "node_modules\electron\dist\electron.exe"
$icoPath = Join-Path $root "Logo.ico"
$desktop = [Environment]::GetFolderPath("Desktop")
$shortcutPath = Join-Path $desktop "TODO.lnk"

$wsh = New-Object -ComObject WScript.Shell
$sc = $wsh.CreateShortcut($shortcutPath)
$sc.TargetPath = $electronExe
$sc.Arguments = "."
$sc.WorkingDirectory = $root
$sc.Description = "TODO — your task tracker<3"
if (Test-Path $icoPath) {
  $sc.IconLocation = "$icoPath,0"
}
$sc.Save()

Write-Host "Desktop shortcut created: $shortcutPath"

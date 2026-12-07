$ErrorActionPreference = "Stop"
$root = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$electronExe = Join-Path $root "node_modules\electron\dist\electron.exe"

if (-not (Test-Path $electronExe)) {
  throw "Electron binary not found at $electronExe. Run 'npm install' first."
}

$distIndex = Join-Path $root "dist\index.html"
$mainJs = Join-Path $root "dist-electron\electron\main.js"
if (-not (Test-Path $distIndex) -or -not (Test-Path $mainJs)) {
  Write-Host "Building TODO before launching..."
  Push-Location $root
  npm run build
  Pop-Location
}

Start-Process -FilePath $electronExe -ArgumentList "." -WorkingDirectory $root
Write-Host "TODO launched in the background. You can safely close this terminal now."

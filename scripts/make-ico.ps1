param(
  [string]$InputPng = (Join-Path $PSScriptRoot "..\Logo.png"),
  [string]$OutputIco = (Join-Path $PSScriptRoot "..\Logo.ico")
)

Add-Type -AssemblyName System.Drawing

$src = [System.Drawing.Image]::FromFile((Resolve-Path $InputPng))
$bmp = New-Object System.Drawing.Bitmap 256, 256
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
$g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
$g.DrawImage($src, 0, 0, 256, 256)
$g.Dispose()
$src.Dispose()

$ms = New-Object System.IO.MemoryStream
$bmp.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png)
$bmp.Dispose()
$pngBytes = $ms.ToArray()
$ms.Dispose()

# Write Vista+ PNG-compressed ICO (1 image, 256x256 -> width/height byte 0)
$fs = [System.IO.File]::Open($OutputIco, [System.IO.FileMode]::Create)
$bw = New-Object System.IO.BinaryWriter($fs)
$bw.Write([UInt16]0)               # Reserved
$bw.Write([UInt16]1)               # Type: ICO
$bw.Write([UInt16]1)               # Count: 1
$bw.Write([Byte]0)                 # Width: 256
$bw.Write([Byte]0)                 # Height: 256
$bw.Write([Byte]0)                 # Color count
$bw.Write([Byte]0)                 # Reserved
$bw.Write([UInt16]1)               # Planes
$bw.Write([UInt16]32)              # Bit count
$bw.Write([UInt32]$pngBytes.Length)
$bw.Write([UInt32]22)              # Image data offset (6 + 16)
$bw.Write($pngBytes)
$bw.Close()
$fs.Close()
Write-Output "Created $OutputIco ($($pngBytes.Length + 22) bytes)"

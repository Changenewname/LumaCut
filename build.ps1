$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
$target = Join-Path $PSScriptRoot 'dist\LumaCut'
New-Item -ItemType Directory -Force -Path $target, "$target\app" | Out-Null
# An explicit allowlist keeps personal projects and cached media out of every build.
foreach ($folder in 'ui','demo','licenses','bin') {
    New-Item -ItemType Directory -Force -Path "$target\app\$folder" | Out-Null
    Get-ChildItem -LiteralPath "app\$folder" -File | Copy-Item -Destination "$target\app\$folder" -Force
}
Copy-Item -LiteralPath 'app\audio.cjs','app\studio.cjs' -Destination "$target\app"
Copy-Item -LiteralPath LICENSE,THIRD_PARTY.md,StartHere.txt -Destination $target
foreach ($name in 'ffmpeg','ffprobe','node') {
    if (!(Test-Path -LiteralPath "$target\app\bin\$name.exe")) { throw 'Run setup.ps1 first.' }
}
Add-Type -AssemblyName System.Drawing
$img = New-Object System.Drawing.Bitmap 64,64
$g = [System.Drawing.Graphics]::FromImage($img)
$g.SmoothingMode = 'AntiAlias'
$g.Clear([System.Drawing.ColorTranslator]::FromHtml('#222447'))
$g.ScaleTransform(1.6,1.6)
function Draw-LogoPolygon([string]$color,[int[]]$xy) {
    $points = for ($i=0; $i -lt $xy.Count; $i+=2) { [System.Drawing.Point]::new($xy[$i],$xy[$i+1]) }
    $brush = [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml($color))
    $g.FillPolygon($brush,[System.Drawing.Point[]]$points)
    $brush.Dispose()
}
Draw-LogoPolygon '#aaa6ff' @(8,8,16,8,16,24,8,31)
Draw-LogoPolygon '#8f91ff' @(9,33,17,25,33,25,33,33)
Draw-LogoPolygon '#68d8fd' @(21,7,34,15,21,23)
$icon = [System.Drawing.Icon]::FromHandle($img.GetHicon())
$stream = [System.IO.File]::Create("$PSScriptRoot\dist\LumaCut.ico")
$icon.Save($stream)
$stream.Dispose()
$g.Dispose()
$img.Dispose()
& "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /target:winexe /platform:x64 /optimize /win32icon:dist\LumaCut.ico /out:dist\LumaCut\LumaCut.exe /reference:System.Windows.Forms.dll Launcher.cs
if ($LASTEXITCODE -ne 0) { throw 'Launcher build failed' }
Write-Output "$target\LumaCut.exe"

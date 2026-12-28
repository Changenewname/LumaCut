$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot

# Only the build machine needs npm and Python. The runtime uses built-in
# Node modules, the generated icon table and the two standalone media tools.
$node = (Get-Command node.exe -ErrorAction Stop).Source
if ([int](& $node -p "process.versions.node.split('.')[0]") -lt 22) { throw 'Node 22+ required' }
if ((& $node -p "process.arch") -ne 'x64') { throw 'Use an x64 Node installation' }
npm.cmd ci --prefix tools --ignore-scripts --no-audit --no-fund
if ($LASTEXITCODE -ne 0) { throw 'npm ci failed' }
python -m pip install --target tools/media --upgrade --no-deps --only-binary :all: imageio-ffmpeg==0.8.2
if ($LASTEXITCODE -ne 0) { throw 'FFmpeg download failed' }
$encoder = Get-Item 'tools/media/imageio_ffmpeg/binaries/ffmpeg-win-x86_64-v9.0.2.exe'
New-Item -ItemType Directory -Force -Path app/bin | Out-Null
Copy-Item -LiteralPath $node -Destination app/bin/node.exe
Copy-Item -LiteralPath $encoder.FullName -Destination app/bin/ffmpeg.exe
Copy-Item -LiteralPath 'tools/node_modules/@ffprobe-installer/win32-x64/ffprobe.exe' -Destination app/bin/ffprobe.exe
Copy-Item -LiteralPath 'tools/node_modules/lucide-static/LICENSE' -Destination app/licenses/Lucide.txt
$version = & $node --version
if ($version -ne 'v24.22.0') {
    Invoke-WebRequest -Uri "https://raw.githubusercontent.com/nodejs/node/$version/LICENSE" -OutFile app/licenses/Node.txt
}
& $node make-icons.cjs
if ($LASTEXITCODE -ne 0) { throw 'Icon generation failed' }
Write-Output 'Runtime ready. Run .\build.ps1 next.'

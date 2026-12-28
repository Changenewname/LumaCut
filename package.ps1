$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
Add-Type -AssemblyName System.IO.Compression.FileSystem
$root = (Resolve-Path -LiteralPath 'dist\LumaCut').Path
$output = Join-Path $PSScriptRoot 'dist\LumaCut-0.1.0-win-x64.zip'
$names = @('LumaCut.exe','StartHere.txt','LICENSE','THIRD_PARTY.md','app\studio.cjs','app\audio.cjs')
foreach ($folder in 'ui','demo','licenses','bin') {
    $names += Get-ChildItem -LiteralPath "app\$folder" -File | ForEach-Object { "app\$folder\$($_.Name)" }
}
# Never zip the whole installed folder. It may already contain the user's data.
$zip = [IO.Compression.ZipFile]::Open("$output.partial", 'Create')
try {
    foreach ($name in $names) {
        $file = Join-Path $root $name
        $entry = 'LumaCut/' + $name.Replace('\','/')
        [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $file, $entry, 'Optimal') | Out-Null
    }
} finally { $zip.Dispose() }
$zip = [IO.Compression.ZipFile]::OpenRead("$output.partial")
try {
    if ($zip.Entries.Count -ne $names.Count) { throw 'Archive file count mismatch' }
    foreach ($entry in $zip.Entries) {
        $relative = $entry.FullName.Substring(8)
        $stream = $entry.Open()
        try { $actual = (Get-FileHash -InputStream $stream -Algorithm SHA256).Hash }
        finally { $stream.Dispose() }
        if ($actual -ne (Get-FileHash -LiteralPath (Join-Path $root $relative)).Hash) { throw $relative }
    }
} finally { $zip.Dispose() }
Move-Item -LiteralPath "$output.partial" -Destination $output -Force
$hash = (Get-FileHash -LiteralPath $output).Hash
"$hash  LumaCut-0.1.0-win-x64.zip" | Set-Content -Encoding ascii -LiteralPath "$output.sha256"
Write-Output "$output  $hash"

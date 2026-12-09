$ErrorActionPreference = 'Stop'

$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$env:PATH = "$env:USERPROFILE\.local\tools\node;$env:USERPROFILE\.cargo\bin;$env:USERPROFILE\.local\tools\git\cmd;$env:USERPROFILE\.local\tools\gh\bin;$env:PATH"
$env:CARGO_TARGET_DIR = Join-Path $repoRoot 'target'

$electronDir = Join-Path $repoRoot 'electron'
$cacheDir = Join-Path $electronDir '.cache'
New-Item -ItemType Directory -Force -Path $cacheDir | Out-Null

# Ensure castLabs Electron zip is cached locally (used on clean CI runners)
$cached = Get-ChildItem $cacheDir -Filter 'electron-v*-win32-x64.zip' -ErrorAction SilentlyContinue | Select-Object -First 1
if (-not $cached) {
  Write-Output '=== Downloading latest stable castLabs Electron (+wvcus) ==='
  $relJson = gh release list -R castlabs/electron-releases --limit 40 --json tagName,isPrerelease | ConvertFrom-Json
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
  $chosen = $relJson | Where-Object { (-not $_.isPrerelease) -and ($_.tagName -match '\+wvcus$') -and ($_.tagName -notmatch 'alpha|beta') } | Select-Object -First 1
  if (-not $chosen) { throw 'No stable castLabs +wvcus release found' }
  $verNoV = $chosen.tagName -replace '^v', ''
  $assetName = "electron-v$verNoV-win32-x64.zip"
  gh release download $chosen.tagName -R castlabs/electron-releases -p $assetName -p 'SHASUMS256.txt' -D $cacheDir --clobber
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}

Push-Location $electronDir
try {
  if (Test-Path 'package-lock.json') {
    & npm.cmd ci --no-audit --no-fund
  } else {
    & npm.cmd install --no-audit --no-fund
  }
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

  & npm.cmd test
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

  foreach ($slug in @('rustcord', 'rustify', 'rusttube')) {
    Write-Output "=== Packaging Electron app: $slug ==="
    & node scripts/build-app.mjs $slug
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
  }
} finally {
  Pop-Location
}

$specs = @(
  @{ slug = 'rustcord'; setupCrate = 'rustcord-setup'; setupOut = 'RustCordSetup.exe' },
  @{ slug = 'rustify';  setupCrate = 'rustify-setup';  setupOut = 'RustifySetup.exe' },
  @{ slug = 'rusttube'; setupCrate = 'rusttube-setup'; setupOut = 'RustTubeSetup.exe' }
)

$distRoot = Join-Path $repoRoot 'dist'
New-Item -ItemType Directory -Force -Path $distRoot | Out-Null
Remove-Item (Join-Path $distRoot '*') -Force -ErrorAction SilentlyContinue

foreach ($s in $specs) {
  Write-Output "=== Building Rust installer: $($s.setupCrate) ==="
  Push-Location (Join-Path $repoRoot "apps\$($s.slug)\installer\src-tauri")
  try {
    & cargo build --release
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
  } finally {
    Pop-Location
  }

  $builtSetup = Join-Path $env:CARGO_TARGET_DIR "release\$($s.setupCrate).exe"
  Copy-Item $builtSetup (Join-Path $distRoot $s.setupOut) -Force
}

$sumLines = @()
Get-ChildItem (Join-Path $distRoot '*.exe') | Sort-Object Name | ForEach-Object {
  $h = (Get-FileHash -Algorithm SHA256 $_.FullName).Hash.ToLower()
  $sumLines += "$h  $($_.Name)"
}
[System.IO.File]::WriteAllLines((Join-Path $distRoot 'SHA256SUMS.txt'), $sumLines, (New-Object System.Text.UTF8Encoding($false)))

Write-Output '=== Build Complete ==='
Get-ChildItem $distRoot | Select-Object Name, Length
Get-Content (Join-Path $distRoot 'SHA256SUMS.txt')

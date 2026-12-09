# RustCord (`apps/rustcord`)

Cliente ligero de escritorio para **Discord** construido en **Rust + Tauri v2** sobre **WebView2** (parte del ecosistema **RustSuite**).

Consulta el [README principal](../../README.md) para descargar `RustCordSetup.exe`, ver atajos y revisar las instrucciones completas.

## Compilar localmente
```powershell
# 1. Compilar cliente principal
cd apps/rustcord/src-tauri
cargo build --release

# 2. Comprimir payload para el instalador
New-Item -ItemType Directory -Path "..\installer\payload" -Force | Out-Null
$in = [System.IO.File]::OpenRead("target\release\rustcord.exe")
$out = [System.IO.File]::Create("..\installer\payload\rustcord.exe.gz")
$gz = New-Object System.IO.Compression.GZipStream($out, [System.IO.Compression.CompressionLevel]::Optimal)
$in.CopyTo($gz); $gz.Close(); $out.Close(); $in.Close()

# 3. Compilar instalador animado
cd ..\installer\src-tauri
cargo build --release
```

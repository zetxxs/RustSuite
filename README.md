<p align="center">
  <img src="docs/images/banner.png" alt="RustSuite Banner" width="100%" />
</p>

<p align="center">
  <strong>🇪🇸 Español</strong> &nbsp;|&nbsp;
  <a href="docs/README.en.md">🇺🇸 English</a> &nbsp;|&nbsp;
  <a href="docs/README.pt.md">🇧🇷 Português</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Rust-Tauri%20v2-orange?style=for-the-badge&logo=rust" alt="Rust Tauri v2" />
  <img src="https://img.shields.io/badge/Platform-Windows%2010%2F11-0078D6?style=for-the-badge&logo=windows" alt="Windows 10/11" />
  <img src="https://img.shields.io/badge/Engine-WebView2-0078D7?style=for-the-badge" alt="WebView2" />
  <img src="https://img.shields.io/badge/License-GPL--3.0--or--later-blue?style=for-the-badge" alt="GPL-3.0-or-later" />
</p>

---

**RustSuite** es un ecosistema de aplicaciones de escritorio ligeras para Windows estilo [Pake](https://github.com/tw93/pake), construido en **Rust + Tauri v2** sobre el motor nativo **Microsoft Edge WebView2**. Cada app reemplaza pesados clientes Electron con un binario de **~5 MB**, barra superior integrada sin bordes, instalador animado propio en 1 clic y actualizaciones automáticas desde **GitHub Releases**.

---

## Aplicaciones del ecosistema

| App | Plataforma | Estado | Carpeta | Descarga |
| :--- | :--- | :--- | :--- | :--- |
| **RustCord** | Discord | **Disponible (`v1.1.0`)** | [`apps/rustcord`](apps/rustcord) | [Releases (`RustCordSetup.exe`)](https://github.com/zetxxs/RustSuite/releases) |
| **Rustify** | Spotify | Próximamente | [`apps/rustify`](apps/rustify) | — |
| **RustTube** | YouTube Music | Próximamente | [`apps/rusttube`](apps/rusttube) | — |

---

## RustCord (Discord) — Vista previa

<p align="center">
  <img src="docs/images/preview-desktop.png" alt="Vista de RustCord sin bordes y bandeja del sistema" width="100%" />
</p>

### Características principales
- **Barra superior integrada sin bordes:** controles nativos (`—`, `□`, `×`) incrustados dentro de la propia barra de Discord, con arrastre desde la parte superior y doble clic para maximizar.
- **Instalador animado en 1 clic (`RustCordSetup.exe`):** pantalla animada estilo Discord que instala en `%LOCALAPPDATA%\RustCord`, crea accesos directos en **Menú Inicio** y **Escritorio**, registra **Iniciar con Windows** (`--minimized`) y abre RustCord solo.
- **Actualizaciones automáticas desde GitHub:** comprueba GitHub Releases al iniciar (y cada 6 horas) o manualmente desde la bandeja del sistema, verifica el hash en `SHA256SUMS.txt` y aplica la actualización automáticamente.
- **Notificaciones nativas de Windows:** puente desde `window.Notification` hacia notificaciones Toast nativas y aviso en la barra de tareas cuando la ventana no tiene foco.
- **Bandeja del sistema (System Tray):** cerrar con `×` oculta la ventana sin desconectarte de la llamada; clic izquierdo alterna mostrar/ocultar y el tooltip muestra mensajes sin leer.
- **Atajos globales (funcionan jugando):** `Ctrl + Shift + M` (silenciar micrófono) y `Ctrl + Shift + D` (ensordecer).
- **Enlaces externos y CSS propio:** abre links en tu navegador por defecto y permite personalizar estilos desde `%LOCALAPPDATA%\com.zetxxs.rustcord\custom.css`.

---

## Instalación rápida (RustCord)

<p align="center">
  <img src="docs/images/preview-installer.png" alt="Instalador animado de RustCord" width="760" />
</p>

1. Ve a [GitHub Releases](https://github.com/zetxxs/RustSuite/releases) y descarga **`RustCordSetup.exe`** (o **`RustCord_portable.exe`** si prefieres no instalar).
2. Haz doble clic en **`RustCordSetup.exe`** — **no pide permisos de administrador**.
3. Al finalizar la barra animada, **RustCord** se abre automáticamente con accesos directos e inicio automático ya configurados.

> **Dónde está la bandeja del sistema:** haz clic derecho en el icono pequeño de RustCord junto al reloj de Windows (normalmente dentro de la flechita **`^`** de iconos ocultos) para acceder a *Silenciar micrófono*, *Ensordecer*, *Iniciar con Windows*, *Buscar actualizaciones*, *Abrir carpeta CSS* y *Salir de RustCord*.  
> **Requisito:** Windows 10/11 con **Microsoft Edge WebView2 Runtime** (ya viene preinstalado en Windows).

---

## Compilar desde código fuente

Requisitos: **Rust** (`stable-x86_64-pc-windows-msvc`) y **Visual Studio 2022 C++ Build Tools**.

```powershell
# 1. Compilar RustCord
cd apps/rustcord/src-tauri
cargo test
cargo build --release

# 2. Comprimir binario para el instalador animado
New-Item -ItemType Directory -Path "..\installer\payload" -Force | Out-Null
$in = [System.IO.File]::OpenRead("target\release\rustcord.exe")
$out = [System.IO.File]::Create("..\installer\payload\rustcord.exe.gz")
$gz = New-Object System.IO.Compression.GZipStream($out, [System.IO.Compression.CompressionLevel]::Optimal)
$in.CopyTo($gz); $gz.Close(); $out.Close(); $in.Close()

# 3. Compilar RustCordSetup.exe
cd ..\installer\src-tauri
cargo build --release
```

---

## Licencia (`GPL-3.0-or-later`) y Antivirus / SmartScreen

Todo el ecosistema **RustSuite** está licenciado bajo **[GNU General Public License v3.0 or later (GPL-3.0-or-later)](LICENSE)**.

> **Nota importante sobre Windows SmartScreen y antivirus:**  
> `GPL-3.0-or-later` es una licencia de código abierto, no un certificado de firma digital Authenticode. En Windows, cualquier `.exe` recién compilado sin certificado comercial puede mostrar el aviso *"Windows protegió su PC"* (SmartScreen) las primeras veces hasta ganar reputación.  
> Para máxima transparencia y confianza:
> - Todo el código es abierto bajo `GPL-3.0-or-later` y se compila de forma reproducible en **GitHub Actions** ([`.github/workflows/release-rustcord.yml`](.github/workflows/release-rustcord.yml)) generando `SHA256SUMS.txt`.
> - El auto-actualizador valida el hash **SHA-256** antes de ejecutar cualquier instalador descargado.
> - Para proyectos GPL alojados en GitHub, es posible solicitar firma Authenticode gratuita en [SignPath.io](https://signpath.io/) y eliminar los avisos de SmartScreen.

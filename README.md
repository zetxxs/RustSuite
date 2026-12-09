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

**RustSuite** es un ecosistema de aplicaciones de escritorio ligeras para Windows estilo [Pake](https://github.com/tw93/pake), construido en **Rust + Tauri v2** sobre el motor nativo **Microsoft Edge WebView2**. Cada app reemplaza clientes Electron pesados con un binario de **~5 MB**, barra superior integrada sin bordes, instalador animado propio en 1 clic y actualizaciones automáticas desde **GitHub Releases**.

---

## Aplicaciones del ecosistema

| App | Plataforma | Versión | Atajos globales | Descarga |
| :--- | :--- | :--- | :--- | :--- |
| **RustCord** | Discord | `v1.1.0` | `Ctrl+Shift+M` (Mutear) / `Ctrl+Shift+D` (Ensordecer) | [`RustCordSetup.exe`](https://github.com/zetxxs/RustSuite/releases/tag/rustcord-v1.1.0) |
| **Rustify** | Spotify | `v1.0.0` | `Ctrl+Alt+Espacio` (Play/Pausa) / `Ctrl+Alt+←` `→` | [`RustifySetup.exe`](https://github.com/zetxxs/RustSuite/releases/tag/rustify-v1.0.0) |
| **RustTube** | YouTube Music | `v1.0.0` | `Ctrl+Alt+Espacio` (Play/Pausa) / `Ctrl+Alt+←` `→` | [`RustTubeSetup.exe`](https://github.com/zetxxs/RustSuite/releases/tag/rusttube-v1.0.0) |

---

## Qué incluye cada app de RustSuite

<p align="center">
  <img src="docs/images/preview-desktop.png" alt="Vista sin bordes y bandeja del sistema" width="100%" />
</p>

- **Barra superior integrada sin bordes:** controles nativos (`—`, `□`, `×`) integrados dentro de la interfaz de Discord, Spotify o YouTube Music, con arrastre desde la parte superior y doble clic para maximizar.
- **Instalador animado en 1 clic (`*Setup.exe`):** instala en `%LOCALAPPDATA%\<App>`, crea accesos directos en **Menú Inicio** y **Escritorio** (compatible con OneDrive), registra **Iniciar con Windows** (`--minimized`), añade desinstalador nativo (`--uninstall`) y abre la app al terminar.
- **Actualizaciones automáticas desde GitHub:** cada app consulta sus propios releases en `zetxxs/RustSuite` al iniciar (y cada 6 horas) o desde el menú de la bandeja (*"Buscar actualizaciones"*), verifica `SHA256SUMS.txt` y aplica la actualización automáticamente.
- **Bandeja del sistema (System Tray):** cerrar con `×` minimiza a la bandeja (junto al reloj, dentro de **`^`**) sin cortar llamadas ni música; clic derecho incluye controles rápidos y **"Salir"**.
- **Notificaciones nativas, enlaces externos y CSS propio:** notificaciones Toast en Windows, enlaces externos en tu navegador por defecto y `custom.css` editable desde el menú de la bandeja.

---

## Instalación rápida

<p align="center">
  <img src="docs/images/preview-installer.png" alt="Instalador animado de RustSuite" width="760" />
</p>

1. Entra a [Releases](https://github.com/zetxxs/RustSuite/releases) y descarga el instalador que quieras (**`RustCordSetup.exe`**, **`RustifySetup.exe`** o **`RustTubeSetup.exe`**), o su versión **`*_portable.exe`**.
2. Haz doble clic en el instalador — **no requiere permisos de administrador**.
3. Al completar la animación, la aplicación se abrirá lista para iniciar sesión.

> **Requisito:** Windows 10/11 con **Microsoft Edge WebView2 Runtime** (preinstalado en Windows).

---

## Compilar desde código fuente

Requisitos: **Rust** (`stable-x86_64-pc-windows-msvc`) y **Visual Studio 2022 C++ Build Tools**.

```powershell
# Ejemplo para cualquiera de las 3 apps: rustcord | rustify | rusttube
cd apps/<app>/src-tauri
cargo test
cargo build --release
```

---

## Licencia (`GPL-3.0-or-later`) y Antivirus / SmartScreen

Todo el ecosistema **RustSuite** está licenciado bajo **[GNU General Public License v3.0 or later (GPL-3.0-or-later)](LICENSE)**.

> **Nota sobre Windows SmartScreen y antivirus:**  
> `GPL-3.0-or-later` es una licencia de código abierto, no un certificado digital Authenticode. En Windows, ejecutables nuevos sin firma comercial pueden mostrar el aviso *"Windows protegió su PC"* (SmartScreen) las primeras veces.  
> Todo el código es abierto, se compila de forma reproducible en **GitHub Actions** (`.github/workflows/release-*.yml`) con verificación **`SHA256SUMS.txt`**, y proyectos GPL en GitHub pueden usar firma gratuita en [SignPath.io](https://signpath.io/).

<p align="center">
  <img src="docs/images/banner.png" alt="RustSuite Banner" width="100%" />
</p>

<p align="center">
  <strong>🇪🇸 Español</strong> &nbsp;|&nbsp;
  <a href="docs/README.en.md">🇺🇸 English</a> &nbsp;|&nbsp;
  <a href="docs/README.pt.md">🇧🇷 Português</a> &nbsp;|&nbsp;
  <a href="docs/README.fr.md">🇫🇷 Français</a> &nbsp;|&nbsp;
  <a href="docs/README.de.md">🇩🇪 Deutsch</a> &nbsp;|&nbsp;
  <a href="docs/README.it.md">🇮🇹 Italiano</a> &nbsp;|&nbsp;
  <a href="docs/README.ja.md">🇯🇵 日本語</a> &nbsp;|&nbsp;
  <a href="docs/README.zh.md">🇨🇳 中文</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Version-v2.0.0-5865F2?style=for-the-badge" alt="v2.0.0" />
  <img src="https://img.shields.io/badge/Installer-Rust%20%2B%20Tauri%20v2-orange?style=for-the-badge&logo=rust" alt="Rust + Tauri v2" />
  <img src="https://img.shields.io/badge/Platform-Windows%2010%2F11-0078D6?style=for-the-badge&logo=windows" alt="Windows 10/11" />
  <img src="https://img.shields.io/badge/Engine-Chromium%20(castLabs%20Electron)-47848F?style=for-the-badge&logo=electron" alt="Chromium (castLabs Electron)" />
  <img src="https://img.shields.io/badge/License-GPL--3.0--or--later-blue?style=for-the-badge" alt="GPL-3.0-or-later" />
</p>

---

**RustSuite** es un ecosistema de aplicaciones de escritorio para Windows (Discord, Spotify y YouTube Music) con **instaladores y auto-actualizadores en Rust + Tauri v2** y un motor **Chromium propio por aplicación** basado en **castLabs Electron** (con soporte Widevine DRM).

A diferencia de las versiones `v1.x` basadas en WebView2 —donde Windows agrupaba todas las apps bajo el nombre e icono genérico `Microsoft Edge WebView2`—, en **v2.0.0** cada aplicación se ejecuta como su propio binario nativo (`rustcord.exe`, `rustify.exe`, `rusttube.exe`) con su **nombre real, icono oficial y control de volumen independiente** en el Mezclador de volumen de Windows (`sndvol.exe` y Configuración de Windows 11).

---

## Descargas — Release unificado [`v2.0.0`](https://github.com/zetxxs/RustSuite/releases/tag/v2.0.0)

| App | Servicio | Instalador (1 clic) | Atajos globales | Código |
| :--- | :--- | :--- | :--- | :--- |
| **RustCord** | Discord | [`RustCordSetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.0.0/RustCordSetup.exe) | `Ctrl+Shift+M` / `Ctrl+Shift+D` | [`apps/rustcord`](apps/rustcord) · [`electron/apps/rustcord`](electron/apps/rustcord) |
| **Rustify** | Spotify | [`RustifySetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.0.0/RustifySetup.exe) | `Ctrl+Alt+Espacio` / `←` `→` | [`apps/rustify`](apps/rustify) · [`electron/apps/rustify`](electron/apps/rustify) |
| **RustTube Music** | YouTube Music | [`RustTubeSetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.0.0/RustTubeSetup.exe) | `Ctrl+Alt+Espacio` / `←` `→` | [`apps/rusttube`](apps/rusttube) · [`electron/apps/rusttube`](electron/apps/rusttube) |

> [!TIP]
> **Actualización automática desde `v1.x` -> `v2.0.0`:** Si ya tienes instalada una versión `v1.x`, la propia app detectará `v2.0.0`, descargará el instalador verificado por **SHA-256** (`SHA256SUMS.txt`), actualizará la carpeta en `%LOCALAPPDATA%\RustSuite\` manteniendo tu `config.json`, `custom.css` y `window-state.json`, y la volverá a abrir automáticamente.
> Como `v2.0.0` usa un perfil propio de Chromium (`profile\`) separado del antiguo `webview\` (que se conserva intacto), **deberás iniciar sesión una única vez** tras actualizar desde `v1.x`.

---

## Arquitectura v2.0.0

<p align="center">
  <img src="docs/images/architecture-comparison.png" alt="Arquitectura RustSuite v2.0.0" width="100%" />
</p>

## Vista previa de las apps

### RustCord (Discord)
<p align="center">
  <img src="docs/images/preview-rustcord.png" alt="Vista previa de RustCord" width="100%" />
</p>

### Rustify (Spotify)
<p align="center">
  <img src="docs/images/preview-rustify.png" alt="Vista previa de Rustify" width="100%" />
</p>

### RustTube Music (YouTube Music)
<p align="center">
  <img src="docs/images/preview-rusttube.png" alt="Vista previa de RustTube Music" width="100%" />
</p>

### Instaladores animados en Rust
<p align="center">
  <img src="docs/images/preview-installers.png" alt="Instaladores animados de RustSuite" width="100%" />
</p>

---

## Características principales

- **Mezclador de volumen independiente**: Cada app corre bajo su propio ejecutable (`rustcord.exe`, `rustify.exe`, `rusttube.exe`) con `FileDescription` e icono propios, apareciendo de forma separada en `sndvol.exe` y en el mezclador de sonido de Windows 11.
- **Barra superior integrada sin bordes**: Controles nativos (`─`, `□`, `✕`) y menú de utilidades (`···`) integrados en la interfaz de Discord, Spotify y YouTube Music sin doble barra.
- **Inicio de sesión Google en el navegador**: Al pulsar acceder/iniciar sesión con Google en RustTube Music o Rustify, la autenticación OAuth/2FA puede abrirse en tu navegador predeterminado o dentro de la app sin bloqueos de User-Agent.
- **Permisos y caché persistente**: Perfil persistente en `profile\` (cookies, sesión, micrófono/cámara) con opción en el menú (`···`) y bandeja del sistema para **borrar caché/datos de navegación** y cambiar de cuenta fácilmente.
- **Reproducción DRM (Widevine)**: Motor **castLabs Electron** con `components.whenReady()` para reproducir Spotify Web y YouTube Music sin errores de DRM.
- **Instaladores animados en Rust (1 clic)**: Escritos en Rust + Tauri v2; extraen el runtime en `%LOCALAPPDATA%\RustSuite\<App>\`, crean accesos directos en Escritorio y Menú Inicio, registran la desinstalación en Windows (`Apps & Features`) y configuran el arranque automático con Windows.
- **Auto-actualizaciones seguras**: En cada inicio consulta el último release en GitHub, descarga el nuevo `Setup.exe`, comprueba su **SHA-256** contra `SHA256SUMS.txt`, actualiza e inicia de nuevo la app automáticamente.
- **Bandeja del sistema + Atajos globales**: Minimiza a la bandeja al cerrar, controles globales de micrófono/ensordecer (`Ctrl+Shift+M` / `Ctrl+Shift+D`) o multimedia (`Ctrl+Alt+Espacio`, `Ctrl+Alt+←/→`), y soporte para **CSS personalizado** (`custom.css`).

---

## Instalación y uso

1. Descarga el instalador de la app que quieras desde [**Releases v2.0.0**](https://github.com/zetxxs/RustSuite/releases/tag/v2.0.0):
   - [`RustCordSetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.0.0/RustCordSetup.exe)
   - [`RustifySetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.0.0/RustifySetup.exe)
   - [`RustTubeSetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.0.0/RustTubeSetup.exe)
2. Ejecútalo: la animación instalará automáticamente los archivos en `%LOCALAPPDATA%\RustSuite\<App>\`, creará los accesos directos y abrirá la aplicación.
3. Para desinstalar desde Windows (*Configuración -> Aplicaciones*) o por consola:

```powershell
& "$env:LOCALAPPDATA\RustSuite\RustCord\RustCordSetup.exe" --uninstall
```

---

## Configuración y CSS personalizado

Cada app guarda sus archivos de usuario dentro de su propia carpeta en `%LOCALAPPDATA%\RustSuite\`:

- **RustCord:** `%LOCALAPPDATA%\RustSuite\RustCord\` (`config.json`, `custom.css`, `window-state.json`, `profile\`)
- **Rustify:** `%LOCALAPPDATA%\RustSuite\Rustify\` (`config.json`, `custom.css`, `window-state.json`, `profile\`)
- **RustTube Music:** `%LOCALAPPDATA%\RustSuite\RustTubeMusic\` (`config.json`, `custom.css`, `window-state.json`, `profile\`)

Ejemplo de `config.json`:

```json
{
  "autostart": true,
  "close_to_tray": true,
  "start_minimized": false,
  "hardware_acceleration": true,
  "custom_css": true,
  "notifications": true,
  "auto_update_check": true,
  "media_keys": true,
  "allow_external_google_login": true
}
```

---

## Compilar desde el código fuente

Requisitos: **Windows 10/11 (x64)**, **Node.js 20+** (para empaquetar castLabs Electron), **Rust** (`stable-x86_64-pc-windows-msvc`) y **MSVC Build Tools**.

```powershell
# 1. Instalar dependencias y correr tests unitarios del shell Electron
cd electron
npm ci
npm test
cd ..

# 2. Empaquetar las 3 apps Electron y compilar los 3 instaladores Rust en dist/
.\scripts\build-all.ps1
```

Los ejecutables finales (`RustCordSetup.exe`, `RustifySetup.exe`, `RustTubeSetup.exe` y `SHA256SUMS.txt`) se generan en `dist\`.

---

## Licencia

Distribuido bajo la licencia **GNU General Public License v3.0 or later** (`GPL-3.0-or-later`). Consulta [LICENSE](LICENSE).

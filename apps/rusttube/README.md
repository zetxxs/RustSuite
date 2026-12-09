# RustTube Music (YouTube Music)

Cliente de escritorio para **YouTube Music** dentro de **RustSuite v2.0.1**, con **motor Chromium propio (castLabs Electron + Widevine DRM)** e **instalador/auto-actualizador en Rust + Tauri v2**.

- **Ejecutable propio:** `rusttube.exe` (aparece como **RustTube Music** con su icono en el Mezclador de volumen de Windows).
- **Instalación:** `%LOCALAPPDATA%\RustSuite\RustTubeMusic\` (`profile\`, `config.json`, `custom.css`, `window-state.json`).
- **Descarga oficial:** [`RustTubeSetup.exe` (v2.0.1)](https://github.com/zetxxs/RustSuite/releases/download/v2.0.1/RustTubeSetup.exe)
- **Atajos globales:** `Ctrl+Alt+Espacio` (Play/Pause) · `Ctrl+Alt+←` / `Ctrl+Alt+→` (Anterior/Siguiente).
- **Código del runtime:** [`electron/apps/rusttube`](../../electron/apps/rusttube) · **Instalador:** [`apps/rusttube/installer`](installer)

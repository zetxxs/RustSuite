# RustTube Music (`apps/rusttube`) — YouTube Music en Rust

Cliente ligero de escritorio para **YouTube Music** construido en **Rust + Tauri v2** sobre **WebView2** (parte del ecosistema **RustSuite**).

## Características
- Barra superior integrada sin bordes con menú rápido (`•••`), control de volumen independiente por app y botones (`—`, `□`, `×`).
- Sesión WASAPI etiquetada (`RustTube Music`) + acceso directo al Mezclador de volumen clásico (`sndvol.exe`).
- Recuperación de permisos (Micrófono/Cámara), limpieza de caché para cambiar de cuenta en 1 clic y compatibilidad regional con verificación en 2 pasos de Google.
- Atajos globales incluso jugando: `Ctrl + Alt + Espacio` (Play/Pausa), `Ctrl + Alt + →` (Siguiente), `Ctrl + Alt + ←` (Anterior).
- Bandeja del sistema, notificaciones nativas, inicio automático con Windows y CSS personalizado (`%LOCALAPPDATA%\RustSuite\RustTubeMusic\custom.css`).
- Instalador animado `RustTubeSetup.exe` y auto-actualizaciones desde GitHub (`v*`) con relanzamiento automático.

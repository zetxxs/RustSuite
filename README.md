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
  <img src="https://img.shields.io/badge/Version-v1.4.0-5865F2?style=for-the-badge" alt="v1.4.0" />
  <img src="https://img.shields.io/badge/Rust-Tauri%20v2-orange?style=for-the-badge&logo=rust" alt="Rust Tauri v2" />
  <img src="https://img.shields.io/badge/Platform-Windows%2010%2F11-0078D6?style=for-the-badge&logo=windows" alt="Windows 10/11" />
  <img src="https://img.shields.io/badge/Engine-WebView2-0078D7?style=for-the-badge" alt="WebView2" />
  <img src="https://img.shields.io/badge/License-GPL--3.0--or--later-blue?style=for-the-badge" alt="GPL-3.0-or-later" />
</p>

---

**RustSuite** es un ecosistema de aplicaciones de escritorio ligeras para Windows estilo [Pake](https://github.com/tw93/pake), construido en **Rust + Tauri v2** sobre el motor nativo **Microsoft Edge WebView2**. Reemplaza clientes Electron pesados por binarios nativos de **~5 MB**, barra superior integrada sin bordes, instaladores animados en 1 clic y actualizaciones automáticas desde **GitHub Releases** verificadas por SHA-256.

---

## Descargas — Release unificado [`v1.4.0`](https://github.com/zetxxs/RustSuite/releases/tag/v1.4.0)

| App | Servicio | Instalador (1 clic) | Portable | Atajos globales | Código |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **RustCord** | Discord | [`RustCordSetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v1.4.0/RustCordSetup.exe) | [`RustCord_portable.exe`](https://github.com/zetxxs/RustSuite/releases/download/v1.4.0/RustCord_portable.exe) | `Ctrl+Shift+M` / `Ctrl+Shift+D` | [`apps/rustcord`](apps/rustcord) |
| **Rustify** | Spotify | [`RustifySetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v1.4.0/RustifySetup.exe) | [`Rustify_portable.exe`](https://github.com/zetxxs/RustSuite/releases/download/v1.4.0/Rustify_portable.exe) | `Ctrl+Alt+Espacio` / `←` `→` | [`apps/rustify`](apps/rustify) |
| **RustTube Music** | YouTube Music | [`RustTubeSetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v1.4.0/RustTubeSetup.exe) | [`RustTube_portable.exe`](https://github.com/zetxxs/RustSuite/releases/download/v1.4.0/RustTube_portable.exe) | `Ctrl+Alt+Espacio` / `←` `→` | [`apps/rusttube`](apps/rusttube) |

> Todas las descargas incluyen verificación en [`SHA256SUMS.txt`](https://github.com/zetxxs/RustSuite/releases/download/v1.4.0/SHA256SUMS.txt).

---

## Arquitectura y rendimiento

<p align="center">
  <img src="docs/images/architecture-comparison.png" alt="Comparación RustSuite vs Electron" width="100%" />
</p>

- **Un solo motor del sistema:** en lugar de instalar 3 navegadores Chromium completos (~900+ MB), las 3 apps comparten **Microsoft Edge WebView2** nativo de Windows.
- **Instancia única y memoria de ventana:** recuerda tamaño y posición, y evita ventanas duplicadas.
- **Desinstalación limpia:** cada app aparece en *Aplicaciones instaladas* de Windows (`--uninstall`), limpiando accesos directos, Registro y carpeta local.

---

## Vistas previas de cada aplicación

### RustCord (Discord)
<p align="center">
  <img src="docs/images/preview-rustcord.png" alt="RustCord preview" width="100%" />
</p>

### Rustify (Spotify)
<p align="center">
  <img src="docs/images/preview-rustify.png" alt="Rustify preview" width="100%" />
</p>

### RustTube Music (YouTube Music)
<p align="center">
  <img src="docs/images/preview-rusttube.png" alt="RustTube Music preview" width="100%" />
</p>

---

## Instaladores animados en 1 clic

<p align="center">
  <img src="docs/images/preview-installers.png" alt="Instaladores animados de RustSuite" width="100%" />
</p>

1. Descarga el `*Setup.exe` de la app que quieras desde [Releases (`v1.4.0`)](https://github.com/zetxxs/RustSuite/releases/tag/v1.4.0).
2. Ábrelo con doble clic (**no pide permisos de administrador**).
3. El instalador extrae el binario en `%LOCALAPPDATA%\RustSuite\<App>\`, crea accesos directos en **Menú Inicio** y **Escritorio** (compatible con OneDrive), configura **Iniciar con Windows** (`--minimized`) y abre la app automáticamente.

---

## Bandeja del sistema, atajos y configuración

### Bandeja del sistema (`^`)
Al pulsar `×`, la ventana se oculta en la bandeja del sistema (junto al reloj de Windows, normalmente dentro de la flechita **`^`**) para no cortar llamadas ni música. Haz **clic derecho** en el icono para:
- **Abrir** la ventana o alternar visibilidad con clic izquierdo.
- **Controles rápidos:** Silenciar/Ensordecer en Discord, o Play/Pausa/Siguiente/Anterior en Spotify y YouTube Music.
- **Iniciar con Windows:** activar o desactivar arranque minimizado (`--minimized`).
- **Control de audio independiente por app:** cada app etiqueta su sesión WASAPI (`SetDisplayName`, `SetIconPath` y `SetGroupingParam` único) para aparecer separada con su nombre e icono en el **Mezclador de volumen clásico (`sndvol.exe`)** (accesible en 1 clic desde la bandeja o el menú `•••`), e incluye su propio control de **Volumen (0–100%) y Silencio persistente** en el menú `•••`.
- **Permisos y cambio de cuenta en 1 clic (`•••` / bandeja):** si bloqueaste micrófono, cámara o notificaciones, pulsa **Activar permisos (Micrófono / Cámara)**; para cambiar de cuenta o limpiar la sesión, pulsa **Borrar caché y cambiar cuenta**. Compatible con verificación en 2 pasos regional de Google.
- **Buscar actualizaciones:** consulta el último release en GitHub al instante.
- **Abrir carpeta de configuración (CSS)** y **Salir** por completo de la app.

### Atajos globales (funcionan incluso jugando)
- **RustCord:** `Ctrl + Shift + M` (silenciar micrófono) · `Ctrl + Shift + D` (ensordecer).
- **Rustify y RustTube Music:** `Ctrl + Alt + Espacio` (Play/Pausa) · `Ctrl + Alt + →` (Siguiente) · `Ctrl + Alt + ←` (Anterior).

### Auto-actualizaciones (`config.json`) y CSS personalizado (`custom.css`)
Cada app guarda su binario, perfil de WebView2 y configuración dentro de `%LOCALAPPDATA%\RustSuite\<App>\` (`RustCord`, `Rustify` o `RustTubeMusic`):
- **`config.json`**:
  ```json
  {
    "autostart_initialized": true,
    "auto_update": true,
    "update_repo": "zetxxs/RustSuite"
  }
  ```
- **`custom.css`** (ejemplo para ocultar barras o ajustar fuentes):
  ```css
  /* Personaliza colores o fuentes y luego pulsa "Recargar" en la bandeja */
  ::-webkit-scrollbar { width: 6px !important; }
  ```

---

## Compilar desde código fuente

Requisitos: **Rust** (`stable-x86_64-pc-windows-msvc`), **Visual Studio 2022 C++ Build Tools** y **Windows 10/11**.

```powershell
# Compilar cualquiera de las 3 apps: rustcord | rustify | rusttube
cd apps/<app>/src-tauri
cargo test
cargo build --release

# Comprimir para su instalador animado
New-Item -ItemType Directory -Path "..\installer\payload" -Force | Out-Null
$in = [System.IO.File]::OpenRead("target\release\<app>.exe")
$out = [System.IO.File]::Create("..\installer\payload\<app>.exe.gz")
$gz = New-Object System.IO.Compression.GZipStream($out, [System.IO.Compression.CompressionLevel]::Optimal)
$in.CopyTo($gz); $gz.Close(); $out.Close(); $in.Close()

cd ..\installer\src-tauri
cargo build --release
```

---

## Preguntas frecuentes (FAQ)

- **¿Por qué Windows SmartScreen avisa la primera vez?**  
  Los binarios están licenciados bajo `GPL-3.0-or-later`, pero no llevan certificado comercial Authenticode. Puedes verificar su hash en `SHA256SUMS.txt` o revisar la compilación reproducible en [GitHub Actions](.github/workflows/release-suite.yml).
- **¿Cómo cierro la app por completo?**  
  El botón `×` minimiza a la bandeja (como Discord/Spotify). Para cerrarla totalmente, haz clic derecho en el icono dentro de **`^`** junto al reloj y elige **"Salir"**.
- **¿Cómo la desinstalo?**  
  Desde *Configuración → Aplicaciones instaladas* en Windows, o ejecutando `%LOCALAPPDATA%\RustSuite\<App>\<app>.exe --uninstall`.

---

## Licencia (`GPL-3.0-or-later`) y Seguridad

Todo **RustSuite** está publicado bajo **[GNU General Public License v3.0 or later (GPL-3.0-or-later)](LICENSE)**. Todos los releases se construyen de forma reproducible desde el workflow unificado [`.github/workflows/release-suite.yml`](.github/workflows/release-suite.yml) con hashes `SHA256SUMS.txt`, y el proyecto es elegible para firma gratuita de código abierto en [SignPath.io](https://signpath.io/).

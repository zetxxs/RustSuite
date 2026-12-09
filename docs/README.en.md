<p align="center">
  <img src="images/banner.png" alt="RustSuite Banner" width="100%" />
</p>

<p align="center">
  <a href="../README.md">🇪🇸 Español</a> &nbsp;|&nbsp;
  <strong>🇺🇸 English</strong> &nbsp;|&nbsp;
  <a href="README.pt.md">🇧🇷 Português</a> &nbsp;|&nbsp;
  <a href="README.fr.md">🇫🇷 Français</a> &nbsp;|&nbsp;
  <a href="README.de.md">🇩🇪 Deutsch</a> &nbsp;|&nbsp;
  <a href="README.it.md">🇮🇹 Italiano</a> &nbsp;|&nbsp;
  <a href="README.ja.md">🇯🇵 日本語</a> &nbsp;|&nbsp;
  <a href="README.zh.md">🇨🇳 中文</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Version-v2.0.1-5865F2?style=for-the-badge" alt="v2.0.1" />
  <img src="https://img.shields.io/badge/Installer-Rust%20%2B%20Tauri%20v2-orange?style=for-the-badge&logo=rust" alt="Rust + Tauri v2" />
  <img src="https://img.shields.io/badge/Platform-Windows%2010%2F11-0078D6?style=for-the-badge&logo=windows" alt="Windows 10/11" />
  <img src="https://img.shields.io/badge/Engine-Chromium%20(castLabs%20Electron)-47848F?style=for-the-badge&logo=electron" alt="Chromium (castLabs Electron)" />
  <img src="https://img.shields.io/badge/License-GPL--3.0--or--later-blue?style=for-the-badge" alt="GPL-3.0-or-later" />
</p>

---

**RustSuite** is a Windows desktop ecosystem for **Discord**, **Spotify**, and **YouTube Music**, featuring animated **Rust + Tauri v2 installers/updaters** and a dedicated **per-app Chromium runtime** powered by **castLabs Electron** (with Widevine DRM support).

Unlike `v1.x` WebView2 builds—where Windows grouped every app under the generic `Microsoft Edge WebView2` name and icon—**v2.0.1** runs each app under its own executable (`rustcord.exe`, `rustify.exe`, `rusttube.exe`) with its **real app name, official icon, and independent volume slider** in the Windows Volume Mixer (`sndvol.exe` and Windows 11 Sound Settings).

---

## Downloads — Unified Release [`v2.0.1`](https://github.com/zetxxs/RustSuite/releases/tag/v2.0.1)

| App | Service | 1-Click Installer | Global Shortcuts | Source |
| :--- | :--- | :--- | :--- | :--- |
| **RustCord** | Discord | [`RustCordSetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.0.1/RustCordSetup.exe) | `Ctrl+Shift+M` / `Ctrl+Shift+D` | [`apps/rustcord`](../apps/rustcord) · [`electron/apps/rustcord`](../electron/apps/rustcord) |
| **Rustify** | Spotify | [`RustifySetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.0.1/RustifySetup.exe) | `Ctrl+Alt+Space` / `←` `→` | [`apps/rustify`](../apps/rustify) · [`electron/apps/rustify`](../electron/apps/rustify) |
| **RustTube Music** | YouTube Music | [`RustTubeSetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.0.1/RustTubeSetup.exe) | `Ctrl+Alt+Space` / `←` `→` | [`apps/rusttube`](../apps/rusttube) · [`electron/apps/rusttube`](../electron/apps/rusttube) |

> [!TIP]
> **Upgrading from `v1.x` -> `v2.0.1`:** Existing `v1.x` installs automatically detect `v2.0.1`, verify `SHA256SUMS.txt`, install over `%LOCALAPPDATA%\RustSuite\` while preserving `config.json`, `custom.css`, and `window-state.json`, and relaunch automatically.
> Because `v2.0.1` uses a dedicated Chromium `profile\` folder separate from legacy `webview\` (kept intact), **a one-time re-login is required** after upgrading from `v1.x`.

---

## Architecture & Previews

<p align="center"><img src="images/architecture-comparison.png" alt="RustSuite v2.0.1 Architecture" width="100%" /></p>
<p align="center"><img src="images/preview-rustcord.png" alt="RustCord Preview" width="100%" /></p>
<p align="center"><img src="images/preview-rustify.png" alt="Rustify Preview" width="100%" /></p>
<p align="center"><img src="images/preview-rusttube.png" alt="RustTube Music Preview" width="100%" /></p>
<p align="center"><img src="images/preview-installers.png" alt="RustSuite Installers" width="100%" /></p>

---

## Key Features

- **Independent Windows Volume Mixer entries**: Dedicated `rustcord.exe`, `rustify.exe`, and `rusttube.exe` binaries with embedded icons and `FileDescription` metadata.
- **Borderless integrated title bar**: Native controls (`─`, `□`, `✕`) and utility menu (`···`) embedded cleanly with zero double title bars.
- **Browser-assisted Google sign-in**: Smooth OAuth/2FA flow without WebView User-Agent blocks.
- **Persistent profile & cache reset**: Stored in `profile\` with an option in the utility/tray menu to clear browsing data and switch accounts easily.
- **Widevine DRM playback**: **castLabs Electron** with `components.whenReady()` for Spotify Web and YouTube Music.
- **Animated Rust + Tauri v2 installers**: 1-click install into `%LOCALAPPDATA%\RustSuite\<App>\`, shortcuts, Windows Uninstall registration, and autostart.
- **SHA-256 verified auto-updates**: Checks GitHub Releases on startup, validates `SHA256SUMS.txt`, updates silently, and relaunches the app.
- **System tray, global hotkeys & custom CSS**: Customize appearance via `custom.css`.

---

## Build from Source

Requires **Windows 10/11 (x64)**, **Node.js 20+**, **Rust** (`stable-x86_64-pc-windows-msvc`), and **MSVC Build Tools**.

```powershell
cd electron
npm ci
npm test
cd ..

.\scripts\build-all.ps1
```

Outputs `RustCordSetup.exe`, `RustifySetup.exe`, `RustTubeSetup.exe`, and `SHA256SUMS.txt` in `dist\`.

---

## License

Licensed under **GNU General Public License v3.0 or later** (`GPL-3.0-or-later`). See [LICENSE](../LICENSE).

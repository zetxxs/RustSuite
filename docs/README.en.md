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
  <img src="https://img.shields.io/badge/Version-v2.1.1-5865F2?style=for-the-badge" alt="v2.1.1" />
  <img src="https://img.shields.io/badge/Rust-Tauri%20v2-orange?style=for-the-badge&logo=rust" alt="Rust Tauri v2" />
  <img src="https://img.shields.io/badge/Platform-Windows%2010%2F11-0078D6?style=for-the-badge&logo=windows" alt="Windows 10/11" />
  <img src="https://img.shields.io/badge/Engine-WebView2-0078D7?style=for-the-badge" alt="WebView2" />
  <img src="https://img.shields.io/badge/License-GPL--3.0--or--later-blue?style=for-the-badge" alt="GPL-3.0-or-later" />
</p>

---

**RustSuite** is an open-source ecosystem of lightweight, [Pake](https://github.com/tw93/pake)-inspired Windows desktop apps built with **Rust + Tauri v2** on Windows' native **Microsoft Edge WebView2** engine. It replaces heavy Electron apps with **~5 MB** native binaries featuring a seamless frameless titlebar, animated one-click installers, global shortcuts, and SHA-256 verified auto-updates from **GitHub Releases**.

---

## Downloads — Unified Release [`v2.1.1`](https://github.com/zetxxs/RustSuite/releases/tag/v2.1.1)

| App | Service | One-Click Installer | Portable | Global Shortcuts | Source |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **RustCord** | Discord | [`RustCordSetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.1.1/RustCordSetup.exe) | [`RustCord_portable.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.1.1/RustCord_portable.exe) | `Ctrl+Shift+M` / `Ctrl+Shift+D` | [`apps/rustcord`](../apps/rustcord) |
| **Rustify** | Spotify | [`RustifySetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.1.1/RustifySetup.exe) | [`Rustify_portable.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.1.1/Rustify_portable.exe) | `Ctrl+Alt+Space` / `←` `→` | [`apps/rustify`](../apps/rustify) |
| **RustTube Music** | YouTube Music | [`RustTubeSetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.1.1/RustTubeSetup.exe) | [`RustTube_portable.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.1.1/RustTube_portable.exe) | `Ctrl+Alt+Space` / `←` `→` | [`apps/rusttube`](../apps/rusttube) |

> Checksums for all binaries are published in [`SHA256SUMS.txt`](https://github.com/zetxxs/RustSuite/releases/download/v2.1.1/SHA256SUMS.txt).

---

## Architecture & Efficiency

<p align="center">
  <img src="images/architecture-comparison.png" alt="RustSuite vs Electron comparison" width="100%" />
</p>

- **Shared system runtime:** instead of bundling 3 full Chromium engines (~900+ MB), all three apps use Windows' native **Microsoft Edge WebView2**.
- **Single-instance & window memory:** remembers window size and position and prevents duplicate instances.
- **Clean uninstall:** registered in Windows *Installed Apps* (`--uninstall`), removing shortcuts, Registry keys, and app folder.

---

## App Previews

### RustCord (Discord)
<p align="center"><img src="images/preview-rustcord.png" alt="RustCord preview" width="100%" /></p>

### Rustify (Spotify)
<p align="center"><img src="images/preview-rustify.png" alt="Rustify preview" width="100%" /></p>

### RustTube Music (YouTube Music)
<p align="center"><img src="images/preview-rusttube.png" alt="RustTube Music preview" width="100%" /></p>

---

## Animated One-Click Installers

<p align="center"><img src="images/preview-installers.png" alt="RustSuite animated installers" width="100%" /></p>

1. Download any `*Setup.exe` from [Releases (`v2.1.1`)](https://github.com/zetxxs/RustSuite/releases/tag/v2.1.1).
2. Double-click to install — **no administrator rights required**.
3. Setup installs to `%LOCALAPPDATA%\RustSuite\<App>\`, creates **Start Menu** and **Desktop** shortcuts (OneDrive-aware), enables **Start with Windows** (`--minimized`), and launches the app automatically.

---

## System Tray, Shortcuts & Configuration

- **System tray (`^`):** clicking `×` hides to the tray near the Windows clock (inside the **`^`** chevron) so calls and music keep playing. Right-click the icon for quick controls, **Check for updates**, **Open CSS folder**, or **Quit**.
- **Global shortcuts (work inside fullscreen games):**
  - **RustCord:** `Ctrl + Shift + M` (Mute) · `Ctrl + Shift + D` (Deafen).
  - **Rustify & RustTube Music:** `Ctrl + Alt + Space` (Play/Pause) · `Ctrl + Alt + →` (Next) · `Ctrl + Alt + ←` (Previous).
- **Per-app independent audio:** each app tags its WASAPI audio session (`SetDisplayName`, `SetIconPath`, unique `SetGroupingParam`) to appear separately with its own name & icon in the classic **Windows Volume Mixer (`sndvol.exe`)** (1-click shortcut from tray / `•••` menu), and includes a built-in persistent **Volume slider (0–100%) & Mute** button inside the `•••` menu.
- **1-click permissions & account switch (`•••` / tray):** re-enable blocked **Microphone / Camera / Notifications**, or **Clear cache & switch account** without hunting down local profile folders. Supports regional Google 2FA flows cleanly.
- **Config & Custom CSS:** stored under `%LOCALAPPDATA%\RustSuite\<App>\` (`config.json` and `custom.css`).

---

## Build from Source

Requirements: **Rust** (`stable-x86_64-pc-windows-msvc`) and **Visual Studio 2022 C++ Build Tools**.

```powershell
cd apps/<app>/src-tauri
cargo test
cargo build --release
```

---

## FAQ & License (`GPL-3.0-or-later`)

- **Why does Windows SmartScreen prompt on first launch?** `GPL-3.0-or-later` is an open-source license, not a paid Authenticode certificate. All binaries are reproducibly built via [GitHub Actions](../.github/workflows/release-suite.yml) with `SHA256SUMS.txt` verification, and GPL projects can use free signing via [SignPath.io](https://signpath.io/).
- **How do I completely close an app?** Right-click its tray icon inside **`^`** and select **Quit** (*Salir*).

Licensed under **[GNU General Public License v3.0 or later (GPL-3.0-or-later)](../LICENSE)**.

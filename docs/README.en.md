<p align="center">
  <img src="images/banner.png" alt="RustSuite Banner" width="100%" />
</p>

<p align="center">
  <a href="../README.md">🇪🇸 Español</a> &nbsp;|&nbsp;
  <strong>🇺🇸 English</strong> &nbsp;|&nbsp;
  <a href="README.pt.md">🇧🇷 Português</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Rust-Tauri%20v2-orange?style=for-the-badge&logo=rust" alt="Rust Tauri v2" />
  <img src="https://img.shields.io/badge/Platform-Windows%2010%2F11-0078D6?style=for-the-badge&logo=windows" alt="Windows 10/11" />
  <img src="https://img.shields.io/badge/Engine-WebView2-0078D7?style=for-the-badge" alt="WebView2" />
  <img src="https://img.shields.io/badge/License-GPL--3.0--or--later-blue?style=for-the-badge" alt="GPL-3.0-or-later" />
</p>

---

**RustSuite** is an ecosystem of lightweight, [Pake](https://github.com/tw93/pake)-inspired Windows desktop apps built with **Rust + Tauri v2** on top of Windows' native **Microsoft Edge WebView2** engine. Each app replaces heavy Electron clients with a **~5 MB** binary, a seamless frameless titlebar, an animated one-click installer, and automatic updates from **GitHub Releases**.

---

## Ecosystem Apps

| App | Platform | Version | Global Shortcuts | Download |
| :--- | :--- | :--- | :--- | :--- |
| **RustCord** | Discord | `v1.1.0` | `Ctrl+Shift+M` (Mute) / `Ctrl+Shift+D` (Deafen) | [`RustCordSetup.exe`](https://github.com/zetxxs/RustSuite/releases/tag/rustcord-v1.1.0) |
| **Rustify** | Spotify | `v1.0.0` | `Ctrl+Alt+Space` (Play/Pause) / `Ctrl+Alt+←` `→` | [`RustifySetup.exe`](https://github.com/zetxxs/RustSuite/releases/tag/rustify-v1.0.0) |
| **RustTube** | YouTube Music | `v1.0.0` | `Ctrl+Alt+Space` (Play/Pause) / `Ctrl+Alt+←` `→` | [`RustTubeSetup.exe`](https://github.com/zetxxs/RustSuite/releases/tag/rusttube-v1.0.0) |

---

## Features Across All Apps

<p align="center">
  <img src="images/preview-desktop.png" alt="Frameless UI and system tray preview" width="100%" />
</p>

- **Frameless integrated titlebar:** native window controls (`—`, `□`, `×`) embedded inside Discord, Spotify, and YouTube Music with top-edge dragging and double-click maximize.
- **Animated one-click installer (`*Setup.exe`):** installs to `%LOCALAPPDATA%\<App>`, creates **Start Menu** and **Desktop** shortcuts (OneDrive-aware), configures **Start with Windows** (`--minimized`), registers native uninstall (`--uninstall`), and launches the app automatically.
- **GitHub automatic updates:** each app checks its own releases in `zetxxs/RustSuite` on launch (and every 6 hours) or manually from the tray menu, verifies `SHA256SUMS.txt`, and applies updates automatically.
- **System tray integration:** closing with `×` hides to the tray (near the clock, inside **`^`**) without interrupting calls or music; right-click exposes quick controls and **Quit**.
- **Native notifications, external links & custom CSS:** Windows Toast notifications, external links open in your default browser, and custom CSS loads from `%LOCALAPPDATA%\com.zetxxs.<app>\custom.css`.

---

## Quick Installation

<p align="center">
  <img src="images/preview-installer.png" alt="RustSuite animated installer preview" width="760" />
</p>

1. Download **`RustCordSetup.exe`**, **`RustifySetup.exe`**, or **`RustTubeSetup.exe`** (or portable `*_portable.exe`) from [Releases](https://github.com/zetxxs/RustSuite/releases).
2. Double-click the installer — **no administrator rights required**.
3. Once the animated bar completes, the app opens ready to sign in.

> **Requirement:** Windows 10/11 with **Microsoft Edge WebView2 Runtime** (preinstalled on Windows).

---

## License (`GPL-3.0-or-later`) & Antivirus / SmartScreen

**RustSuite** is licensed under the **[GNU General Public License v3.0 or later (GPL-3.0-or-later)](../LICENSE)**.

> **Note on Windows SmartScreen & Antivirus:**  
> `GPL-3.0-or-later` is an open-source license, not an Authenticode code-signing certificate. Freshly built unsigned `.exe` files may trigger a SmartScreen warning until they build reputation.  
> All code is open source, reproducibly built via **GitHub Actions** (`.github/workflows/release-*.yml`) with **`SHA256SUMS.txt`** verification, and GPL projects on GitHub can use free Authenticode signing via [SignPath.io](https://signpath.io/).

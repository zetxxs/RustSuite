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

**RustSuite** is an ecosystem of lightweight, [Pake](https://github.com/tw93/pake)-inspired Windows desktop apps built with **Rust + Tauri v2** on top of Windows' native **Microsoft Edge WebView2** engine. Each app replaces heavy Electron clients with a **~5 MB** binary, a seamless frameless titlebar, a one-click animated installer, and automatic updates from **GitHub Releases**.

---

## Ecosystem Apps

| App | Platform | Status | Folder | Download |
| :--- | :--- | :--- | :--- | :--- |
| **RustCord** | Discord | **Available (`v1.1.0`)** | [`apps/rustcord`](../apps/rustcord) | [Releases (`RustCordSetup.exe`)](https://github.com/zetxxs/RustSuite/releases) |
| **Rustify** | Spotify | Coming Soon | [`apps/rustify`](../apps/rustify) | — |
| **RustTube** | YouTube Music | Coming Soon | [`apps/rusttube`](../apps/rusttube) | — |

---

## RustCord (Discord) — Preview

<p align="center">
  <img src="images/preview-desktop.png" alt="RustCord frameless UI and system tray preview" width="100%" />
</p>

### Key Features
- **Frameless Discord-style titlebar:** native window controls (`—`, `□`, `×`) integrated directly inside Discord's top bar with top-edge dragging and double-click maximize.
- **Animated one-click installer (`RustCordSetup.exe`):** Discord-style animated splash screen that installs into `%LOCALAPPDATA%\RustCord`, creates **Start Menu** and **Desktop** shortcuts, configures **Start with Windows** (`--minimized`), and launches RustCord automatically.
- **GitHub automatic updates:** checks GitHub Releases at startup (and every 6 hours) or manually from the tray menu, verifies `SHA256SUMS.txt`, and applies updates automatically.
- **Native Windows notifications:** bridges `window.Notification` to native Windows Toast notifications and taskbar attention alerts.
- **System tray integration:** closing with `×` hides the window without dropping voice calls; left-click toggles visibility and the tooltip shows unread counts.
- **Global shortcuts (in-game):** `Ctrl + Shift + M` toggles microphone mute and `Ctrl + Shift + D` toggles deafen inside fullscreen games.
- **External links & custom CSS:** external links open in your default browser, and custom styles load from `%LOCALAPPDATA%\com.zetxxs.rustcord\custom.css`.

---

## Quick Installation (RustCord)

<p align="center">
  <img src="images/preview-installer.png" alt="RustCord animated installer preview" width="760" />
</p>

1. Download **`RustCordSetup.exe`** (or **`RustCord_portable.exe`**) from [GitHub Releases](https://github.com/zetxxs/RustSuite/releases).
2. Double-click **`RustCordSetup.exe`** — **no administrator rights required**.
3. Once the animated bar finishes, **RustCord** launches automatically with shortcuts and autostart ready.

> **System tray tip:** right-click the small RustCord icon near the Windows clock (usually inside the **`^`** hidden icons chevron) to access *Mute*, *Deafen*, *Start with Windows*, *Check for updates*, *Open CSS folder*, and *Quit RustCord*.  
> **Requirement:** Windows 10/11 with **Microsoft Edge WebView2 Runtime** (preinstalled on modern Windows).

---

## Build from Source

Requirements: **Rust** (`stable-x86_64-pc-windows-msvc`) and **Visual Studio 2022 C++ Build Tools**.

```powershell
# 1. Build RustCord
cd apps/rustcord/src-tauri
cargo test
cargo build --release

# 2. Compress binary for the animated installer
New-Item -ItemType Directory -Path "..\installer\payload" -Force | Out-Null
$in = [System.IO.File]::OpenRead("target\release\rustcord.exe")
$out = [System.IO.File]::Create("..\installer\payload\rustcord.exe.gz")
$gz = New-Object System.IO.Compression.GZipStream($out, [System.IO.Compression.CompressionLevel]::Optimal)
$in.CopyTo($gz); $gz.Close(); $out.Close(); $in.Close()

# 3. Build RustCordSetup.exe
cd ..\installer\src-tauri
cargo build --release
```

---

## License (`GPL-3.0-or-later`) & Antivirus / SmartScreen

**RustSuite** is licensed under the **[GNU General Public License v3.0 or later (GPL-3.0-or-later)](../LICENSE)**.

> **Important note on Windows SmartScreen & Antivirus:**  
> `GPL-3.0-or-later` is an open-source license, not an Authenticode code-signing certificate. Freshly built unsigned `.exe` files may trigger a Windows SmartScreen prompt until they build reputation.  
> All source code is open under `GPL-3.0-or-later`, reproducibly built via **GitHub Actions** ([`.github/workflows/release-rustcord.yml`](../.github/workflows/release-rustcord.yml)) with `SHA256SUMS.txt` verification, and GPL projects on GitHub can apply for free Authenticode signing through [SignPath.io](https://signpath.io/).

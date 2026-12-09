<p align="center">
  <img src="images/banner.png" alt="RustSuite Banner" width="100%" />
</p>

<p align="center">
  <a href="../README.md">🇪🇸 Español</a> &nbsp;|&nbsp;
  <a href="README.en.md">🇺🇸 English</a> &nbsp;|&nbsp;
  <a href="README.pt.md">🇧🇷 Português</a> &nbsp;|&nbsp;
  <a href="README.fr.md">🇫🇷 Français</a> &nbsp;|&nbsp;
  <strong>🇩🇪 Deutsch</strong> &nbsp;|&nbsp;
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

**RustSuite** ist ein Open-Source-Desktop-Ökosystem für Windows (Discord, Spotify und YouTube Music) mit animierten **Rust + Tauri v2 Installern/Updatern** und einer eigenen **Chromium-Laufzeitumgebung pro App** auf Basis von **castLabs Electron** (mit Widevine DRM).

Jede Anwendung läuft unter ihrer eigenen ausführbaren Datei (`rustcord.exe`, `rustify.exe`, `rusttube.exe`) mit **echtem Namen, offiziellem Symbol und eigenem Lautstärkeregler** im Windows-Lautstärkemixer (`sndvol.exe` und Windows 11 Soundeinstellungen).

---

## Downloads — Einheitliches Release [`v2.0.1`](https://github.com/zetxxs/RustSuite/releases/tag/v2.0.1)

| App | Dienst | 1-Klick-Installer | Globale Tastenkürzel | Quellcode |
| :--- | :--- | :--- | :--- | :--- |
| **RustCord** | Discord | [`RustCordSetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.0.1/RustCordSetup.exe) | `Ctrl+Shift+M` / `Ctrl+Shift+D` | [`apps/rustcord`](../apps/rustcord) · [`electron/apps/rustcord`](../electron/apps/rustcord) |
| **Rustify** | Spotify | [`RustifySetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.0.1/RustifySetup.exe) | `Ctrl+Alt+Leertaste` / `←` `→` | [`apps/rustify`](../apps/rustify) · [`electron/apps/rustify`](../electron/apps/rustify) |
| **RustTube Music** | YouTube Music | [`RustTubeSetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.0.1/RustTubeSetup.exe) | `Ctrl+Alt+Leertaste` / `←` `→` | [`apps/rusttube`](../apps/rusttube) · [`electron/apps/rusttube`](../electron/apps/rusttube) |

> [!TIP]
> Beim Upgrade von `v1.x` auf `v2.0.1` bleiben `config.json`, `custom.css` und `window-state.json` unter `%LOCALAPPDATA%\RustSuite\` erhalten. Da `v2.0.1` einen eigenen Chromium-Ordner `profile\` verwendet (und `webview\` unangetastet lässt), **ist nach dem Update von `v1.x` eine einmalige Neuanmeldung erforderlich**.

---

## Architektur & Vorschau

<p align="center"><img src="images/architecture-comparison.png" alt="RustSuite v2.0.1 Architektur" width="100%" /></p>
<p align="center"><img src="images/preview-rustcord.png" alt="RustCord" width="100%" /></p>
<p align="center"><img src="images/preview-rustify.png" alt="Rustify" width="100%" /></p>
<p align="center"><img src="images/preview-rusttube.png" alt="RustTube Music" width="100%" /></p>
<p align="center"><img src="images/preview-installers.png" alt="RustSuite Installer" width="100%" /></p>

---

## Aus dem Quellcode kompilieren

```powershell
cd electron; npm ci; npm test; cd ..
.\scripts\build-all.ps1
```

## Lizenz

**GNU General Public License v3.0 or later** (`GPL-3.0-or-later`). Siehe [LICENSE](../LICENSE).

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
  <img src="https://img.shields.io/badge/Version-v2.1.1-5865F2?style=for-the-badge" alt="v2.1.1" />
  <img src="https://img.shields.io/badge/Rust-Tauri%20v2-orange?style=for-the-badge&logo=rust" alt="Rust Tauri v2" />
  <img src="https://img.shields.io/badge/Platform-Windows%2010%2F11-0078D6?style=for-the-badge&logo=windows" alt="Windows 10/11" />
  <img src="https://img.shields.io/badge/License-GPL--3.0--or--later-blue?style=for-the-badge" alt="GPL-3.0-or-later" />
</p>

---

**RustSuite** ist ein Open-Source-Ökosystem leichtgewichtiger Windows-Desktop-Apps nach dem Vorbild von [Pake](https://github.com/tw93/pake), entwickelt mit **Rust + Tauri v2** auf Basis von Windows' nativer **Microsoft Edge WebView2**-Engine. Schwere Electron-Clients werden durch **~5 MB** große native Binärdateien mit rahmenloser Titelleiste, animierten 1-Klick-Installern und SHA-256-verifizierten Auto-Updates über **GitHub Releases** ersetzt.

---

## Downloads — Einheitliches Release [`v2.1.1`](https://github.com/zetxxs/RustSuite/releases/tag/v2.1.1)

| App | Dienst | 1-Klick-Installer | Portable | Globale Tastenkürzel | Quellcode |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **RustCord** | Discord | [`RustCordSetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.1.1/RustCordSetup.exe) | [`RustCord_portable.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.1.1/RustCord_portable.exe) | `Ctrl+Shift+M` / `Ctrl+Shift+D` | [`apps/rustcord`](../apps/rustcord) |
| **Rustify** | Spotify | [`RustifySetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.1.1/RustifySetup.exe) | [`Rustify_portable.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.1.1/Rustify_portable.exe) | `Ctrl+Alt+Leertaste` / `←` `→` | [`apps/rustify`](../apps/rustify) |
| **RustTube Music** | YouTube Music | [`RustTubeSetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.1.1/RustTubeSetup.exe) | [`RustTube_portable.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.1.1/RustTube_portable.exe) | `Ctrl+Alt+Leertaste` / `←` `→` | [`apps/rusttube`](../apps/rusttube) |

---

## Architektur & Vorschau

<p align="center"><img src="images/architecture-comparison.png" alt="RustSuite vs Electron" width="100%" /></p>
<p align="center"><img src="images/preview-rustcord.png" alt="RustCord" width="100%" /></p>
<p align="center"><img src="images/preview-rustify.png" alt="Rustify" width="100%" /></p>
<p align="center"><img src="images/preview-rusttube.png" alt="RustTube" width="100%" /></p>
<p align="center"><img src="images/preview-installers.png" alt="RustSuite Installer" width="100%" /></p>

## Installation & Bedienung

1. Laden Sie `*Setup.exe` aus [Releases (`v2.1.1`)](https://github.com/zetxxs/RustSuite/releases/tag/v2.1.1) herunter (**keine Administratorrechte nötig**).
2. Der Installer richtet Verknüpfungen im **Startmenü** und auf dem **Desktop** (inkl. OneDrive) sowie den **Windows-Autostart** (`--minimized`) ein.
3. **Infoleiste (`^`):** Ein Klick auf `×` minimiert ins Tray neben der Uhr. Rechtsklick auf das Symbol bietet Schnellsteuerung, **Updates prüfen**, `custom.css` und **Beenden**.
4. **Eigenes App-Audio:** Jede App kennzeichnet ihre WASAPI-Sitzung (`SetDisplayName`, `SetIconPath`, `SetGroupingParam`) für den **klassischen Lautstärkemixer (`sndvol.exe`)** und bietet im Menü `•••` einen eigenen **Lautstärke-Regler (0–100%) & Stummschalter**.
5. **Berechtigungen & Kontowechsel per Klick (`•••` / Tray):** Blockiertes **Mikrofon / Kamera / Benachrichtigungen** wieder aktivieren oder **Cache leeren & Konto wechseln** inkl. regionaler Google-2FA-Kompatibilität.

---

## Lizenz (`GPL-3.0-or-later`) & SmartScreen

Lizenziert unter **[GNU General Public License v3.0 or later (GPL-3.0-or-later)](../LICENSE)**. Reproduzierbare Builds via [GitHub Actions](../.github/workflows/release-suite.yml) mit `SHA256SUMS.txt`.

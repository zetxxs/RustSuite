<p align="center">
  <img src="images/banner.png" alt="RustSuite Banner" width="100%" />
</p>

<p align="center">
  <a href="../README.md">🇪🇸 Español</a> &nbsp;|&nbsp;
  <a href="README.en.md">🇺🇸 English</a> &nbsp;|&nbsp;
  <a href="README.pt.md">🇧🇷 Português</a> &nbsp;|&nbsp;
  <a href="README.fr.md">🇫🇷 Français</a> &nbsp;|&nbsp;
  <a href="README.de.md">🇩🇪 Deutsch</a> &nbsp;|&nbsp;
  <strong>🇮🇹 Italiano</strong> &nbsp;|&nbsp;
  <a href="README.ja.md">🇯🇵 日本語</a> &nbsp;|&nbsp;
  <a href="README.zh.md">🇨🇳 中文</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Version-v2.0.0-5865F2?style=for-the-badge" alt="v2.0.0" />
  <img src="https://img.shields.io/badge/Installer-Rust%20%2B%20Tauri%20v2-orange?style=for-the-badge&logo=rust" alt="Rust + Tauri v2" />
  <img src="https://img.shields.io/badge/Platform-Windows%2010%2F11-0078D6?style=for-the-badge&logo=windows" alt="Windows 10/11" />
  <img src="https://img.shields.io/badge/Engine-Chromium%20(castLabs%20Electron)-47848F?style=for-the-badge&logo=electron" alt="Chromium (castLabs Electron)" />
  <img src="https://img.shields.io/badge/License-GPL--3.0--or--later-blue?style=for-the-badge" alt="GPL-3.0-or-later" />
</p>

---

**RustSuite** è un ecosistema open-source di app desktop per Windows (Discord, Spotify e YouTube Music) con **installer e auto-updater in Rust + Tauri v2** e un **runtime Chromium dedicato per ogni app** basato su **castLabs Electron** (con Widevine DRM).

Ogni applicazione viene eseguita con il proprio binario (`rustcord.exe`, `rustify.exe`, `rusttube.exe`), mostrando **nome reale, icona ufficiale e cursore del volume indipendente** nel Mixer volume di Windows (`sndvol.exe` e Impostazioni di Windows 11).

---

## Download — Release unificata [`v2.0.0`](https://github.com/zetxxs/RustSuite/releases/tag/v2.0.0)

| App | Servizio | Installer (1 clic) | Scorciatoie globali | Codice |
| :--- | :--- | :--- | :--- | :--- |
| **RustCord** | Discord | [`RustCordSetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.0.0/RustCordSetup.exe) | `Ctrl+Shift+M` / `Ctrl+Shift+D` | [`apps/rustcord`](../apps/rustcord) · [`electron/apps/rustcord`](../electron/apps/rustcord) |
| **Rustify** | Spotify | [`RustifySetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.0.0/RustifySetup.exe) | `Ctrl+Alt+Spazio` / `←` `→` | [`apps/rustify`](../apps/rustify) · [`electron/apps/rustify`](../electron/apps/rustify) |
| **RustTube Music** | YouTube Music | [`RustTubeSetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.0.0/RustTubeSetup.exe) | `Ctrl+Alt+Spazio` / `←` `→` | [`apps/rusttube`](../apps/rusttube) · [`electron/apps/rusttube`](../electron/apps/rusttube) |

> [!TIP]
> Aggiornando da `v1.x` a `v2.0.0`, `config.json`, `custom.css` e `window-state.json` vengono preservati in `%LOCALAPPDATA%\RustSuite\`. Poiché `v2.0.0` usa la propria cartella `profile\` di Chromium (mantenendo intatta la vecchia `webview\`), **è richiesto un solo nuovo accesso** dopo l'aggiornamento da `v1.x`.

---

## Architettura e anteprime

<p align="center"><img src="images/architecture-comparison.png" alt="Architettura RustSuite v2.0.0" width="100%" /></p>
<p align="center"><img src="images/preview-rustcord.png" alt="RustCord" width="100%" /></p>
<p align="center"><img src="images/preview-rustify.png" alt="Rustify" width="100%" /></p>
<p align="center"><img src="images/preview-rusttube.png" alt="RustTube Music" width="100%" /></p>
<p align="center"><img src="images/preview-installers.png" alt="Installer RustSuite" width="100%" /></p>

---

## Compilazione dal codice sorgente

```powershell
cd electron; npm ci; npm test; cd ..
.\scripts\build-all.ps1
```

## Licenza

**GNU General Public License v3.0 or later** (`GPL-3.0-or-later`). Vedi [LICENSE](../LICENSE).

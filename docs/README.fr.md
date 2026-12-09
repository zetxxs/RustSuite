<p align="center">
  <img src="images/banner.png" alt="RustSuite Banner" width="100%" />
</p>

<p align="center">
  <a href="../README.md">🇪🇸 Español</a> &nbsp;|&nbsp;
  <a href="README.en.md">🇺🇸 English</a> &nbsp;|&nbsp;
  <a href="README.pt.md">🇧🇷 Português</a> &nbsp;|&nbsp;
  <strong>🇫🇷 Français</strong> &nbsp;|&nbsp;
  <a href="README.de.md">🇩🇪 Deutsch</a> &nbsp;|&nbsp;
  <a href="README.it.md">🇮🇹 Italiano</a> &nbsp;|&nbsp;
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

**RustSuite** est un écosystème d'applications de bureau pour Windows (Discord, Spotify, YouTube Music) doté d'**installateurs et de mises à jour automatiques en Rust + Tauri v2** et d'un **moteur Chromium dédié par application** basé sur **castLabs Electron** (avec Widevine DRM).

Chaque application s'exécute via son propre exécutable (`rustcord.exe`, `rustify.exe`, `rusttube.exe`), affichant son **vrai nom, son icône officielle et son curseur de volume dédié** dans le mélangeur de volume Windows (`sndvol.exe` et Paramètres Windows 11).

---

## Téléchargements — Release unifiée [`v2.0.0`](https://github.com/zetxxs/RustSuite/releases/tag/v2.0.0)

| App | Service | Installateur (1 clic) | Raccourcis globaux | Source |
| :--- | :--- | :--- | :--- | :--- |
| **RustCord** | Discord | [`RustCordSetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.0.0/RustCordSetup.exe) | `Ctrl+Shift+M` / `Ctrl+Shift+D` | [`apps/rustcord`](../apps/rustcord) · [`electron/apps/rustcord`](../electron/apps/rustcord) |
| **Rustify** | Spotify | [`RustifySetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.0.0/RustifySetup.exe) | `Ctrl+Alt+Espace` / `←` `→` | [`apps/rustify`](../apps/rustify) · [`electron/apps/rustify`](../electron/apps/rustify) |
| **RustTube Music** | YouTube Music | [`RustTubeSetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.0.0/RustTubeSetup.exe) | `Ctrl+Alt+Espace` / `←` `→` | [`apps/rusttube`](../apps/rusttube) · [`electron/apps/rusttube`](../electron/apps/rusttube) |

> [!TIP]
> Lors de la mise à jour de `v1.x` vers `v2.0.0`, `config.json`, `custom.css` et `window-state.json` sont conservés dans `%LOCALAPPDATA%\RustSuite\`. Comme `v2.0.0` utilise un dossier `profile\` Chromium dédié (tout en conservant l'ancien dossier `webview\` intact), **une reconnexion unique est nécessaire**.

---

## Architecture et aperçus

<p align="center"><img src="images/architecture-comparison.png" alt="Architecture RustSuite v2.0.0" width="100%" /></p>
<p align="center"><img src="images/preview-rustcord.png" alt="RustCord" width="100%" /></p>
<p align="center"><img src="images/preview-rustify.png" alt="Rustify" width="100%" /></p>
<p align="center"><img src="images/preview-rusttube.png" alt="RustTube Music" width="100%" /></p>
<p align="center"><img src="images/preview-installers.png" alt="Installateurs RustSuite" width="100%" /></p>

---

## Compiler depuis les sources

```powershell
cd electron; npm ci; npm test; cd ..
.\scripts\build-all.ps1
```

## Licence

**GNU General Public License v3.0 or later** (`GPL-3.0-or-later`). Voir [LICENSE](../LICENSE).

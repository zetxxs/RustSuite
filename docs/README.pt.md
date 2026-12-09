<p align="center">
  <img src="images/banner.png" alt="RustSuite Banner" width="100%" />
</p>

<p align="center">
  <a href="../README.md">🇪🇸 Español</a> &nbsp;|&nbsp;
  <a href="README.en.md">🇺🇸 English</a> &nbsp;|&nbsp;
  <strong>🇧🇷 Português</strong> &nbsp;|&nbsp;
  <a href="README.fr.md">🇫🇷 Français</a> &nbsp;|&nbsp;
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

**RustSuite** é um ecossistema de aplicativos desktop para Windows (Discord, Spotify e YouTube Music) com **instaladores e atualizadores em Rust + Tauri v2** e um **runtime Chromium próprio por aplicativo** via **castLabs Electron** (com Widevine DRM).

Cada aplicativo executa com seu próprio binário (`rustcord.exe`, `rustify.exe`, `rusttube.exe`), exibindo seu **nome real, ícone oficial e controle de volume separado** no Mixer de Volume do Windows (`sndvol.exe` e Configurações do Windows 11).

---

## Downloads — Release unificado [`v2.0.0`](https://github.com/zetxxs/RustSuite/releases/tag/v2.0.0)

| App | Serviço | Instalador (1 clique) | Atalhos globais | Código |
| :--- | :--- | :--- | :--- | :--- |
| **RustCord** | Discord | [`RustCordSetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.0.0/RustCordSetup.exe) | `Ctrl+Shift+M` / `Ctrl+Shift+D` | [`apps/rustcord`](../apps/rustcord) · [`electron/apps/rustcord`](../electron/apps/rustcord) |
| **Rustify** | Spotify | [`RustifySetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.0.0/RustifySetup.exe) | `Ctrl+Alt+Espaço` / `←` `→` | [`apps/rustify`](../apps/rustify) · [`electron/apps/rustify`](../electron/apps/rustify) |
| **RustTube Music** | YouTube Music | [`RustTubeSetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.0.0/RustTubeSetup.exe) | `Ctrl+Alt+Espaço` / `←` `→` | [`apps/rusttube`](../apps/rusttube) · [`electron/apps/rusttube`](../electron/apps/rusttube) |

> [!TIP]
> Ao atualizar da `v1.x` para a `v2.0.0`, o instalador preserva `config.json`, `custom.css` e `window-state.json` em `%LOCALAPPDATA%\RustSuite\`. Como a `v2.0.0` usa sua própria pasta `profile\` do Chromium (mantendo a antiga `webview\` intacta), **será necessário fazer login novamente uma única vez**.

---

## Arquitetura e prévia

<p align="center"><img src="images/architecture-comparison.png" alt="Arquitetura RustSuite v2.0.0" width="100%" /></p>
<p align="center"><img src="images/preview-rustcord.png" alt="RustCord" width="100%" /></p>
<p align="center"><img src="images/preview-rustify.png" alt="Rustify" width="100%" /></p>
<p align="center"><img src="images/preview-rusttube.png" alt="RustTube Music" width="100%" /></p>
<p align="center"><img src="images/preview-installers.png" alt="Instaladores RustSuite" width="100%" /></p>

---

## Compilar a partir do código-fonte

```powershell
cd electron; npm ci; npm test; cd ..
.\scripts\build-all.ps1
```

Os instaladores e `SHA256SUMS.txt` são gerados em `dist\`.

## Licença

**GNU General Public License v3.0 or later** (`GPL-3.0-or-later`). Veja [LICENSE](../LICENSE).

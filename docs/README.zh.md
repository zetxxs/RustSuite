<p align="center">
  <img src="images/banner.png" alt="RustSuite Banner" width="100%" />
</p>

<p align="center">
  <a href="../README.md">🇪🇸 Español</a> &nbsp;|&nbsp;
  <a href="README.en.md">🇺🇸 English</a> &nbsp;|&nbsp;
  <a href="README.pt.md">🇧🇷 Português</a> &nbsp;|&nbsp;
  <a href="README.fr.md">🇫🇷 Français</a> &nbsp;|&nbsp;
  <a href="README.de.md">🇩🇪 Deutsch</a> &nbsp;|&nbsp;
  <a href="README.it.md">🇮🇹 Italiano</a> &nbsp;|&nbsp;
  <a href="README.ja.md">🇯🇵 日本語</a> &nbsp;|&nbsp;
  <strong>🇨🇳 中文</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Version-v2.0.1-5865F2?style=for-the-badge" alt="v2.0.1" />
  <img src="https://img.shields.io/badge/Installer-Rust%20%2B%20Tauri%20v2-orange?style=for-the-badge&logo=rust" alt="Rust + Tauri v2" />
  <img src="https://img.shields.io/badge/Platform-Windows%2010%2F11-0078D6?style=for-the-badge&logo=windows" alt="Windows 10/11" />
  <img src="https://img.shields.io/badge/Engine-Chromium%20(castLabs%20Electron)-47848F?style=for-the-badge&logo=electron" alt="Chromium (castLabs Electron)" />
  <img src="https://img.shields.io/badge/License-GPL--3.0--or--later-blue?style=for-the-badge" alt="GPL-3.0-or-later" />
</p>

---

**RustSuite** 是面向 Windows 的桌面应用生态（Discord、Spotify、YouTube Music），采用 **Rust + Tauri v2** 动画安装器与自动更新器，并为每个应用打包基于 **castLabs Electron**（支持 Widevine DRM）的**独立 Chromium 运行时**。

每个应用均使用独立可执行文件（`rustcord.exe`、`rustify.exe`、`rusttube.exe`）运行，因此会在 Windows 音量合成器（`sndvol.exe` 和 Windows 11 声音设置）中显示**真实名称、官方图标和独立音量滑块**。

---

## 下载 — 统一版本 [`v2.0.1`](https://github.com/zetxxs/RustSuite/releases/tag/v2.0.1)

| 应用 | 服务 | 一键安装器 | 全局快捷键 | 源码 |
| :--- | :--- | :--- | :--- | :--- |
| **RustCord** | Discord | [`RustCordSetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.0.1/RustCordSetup.exe) | `Ctrl+Shift+M` / `Ctrl+Shift+D` | [`apps/rustcord`](../apps/rustcord) · [`electron/apps/rustcord`](../electron/apps/rustcord) |
| **Rustify** | Spotify | [`RustifySetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.0.1/RustifySetup.exe) | `Ctrl+Alt+空格` / `←` `→` | [`apps/rustify`](../apps/rustify) · [`electron/apps/rustify`](../electron/apps/rustify) |
| **RustTube Music** | YouTube Music | [`RustTubeSetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.0.1/RustTubeSetup.exe) | `Ctrl+Alt+空格` / `←` `→` | [`apps/rusttube`](../apps/rusttube) · [`electron/apps/rusttube`](../electron/apps/rusttube) |

> [!TIP]
> 从 `v1.x` 升级到 `v2.0.1` 时，会保留 `%LOCALAPPDATA%\RustSuite\` 下的 `config.json`、`custom.css` 和 `window-state.json`（旧 `webview\` 目录也会保持不变）。由于 `v2.0.1` 使用独立的 Chromium `profile\` 目录，从 `v1.x` 升级后**需要重新登录一次**。

---

## 架构与界面预览

<p align="center"><img src="images/architecture-comparison.png" alt="RustSuite v2.0.1 架构" width="100%" /></p>
<p align="center"><img src="images/preview-rustcord.png" alt="RustCord" width="100%" /></p>
<p align="center"><img src="images/preview-rustify.png" alt="Rustify" width="100%" /></p>
<p align="center"><img src="images/preview-rusttube.png" alt="RustTube Music" width="100%" /></p>
<p align="center"><img src="images/preview-installers.png" alt="RustSuite 安装器" width="100%" /></p>

---

## 从源码构建

```powershell
cd electron; npm ci; npm test; cd ..
.\scripts\build-all.ps1
```

## 许可证

**GNU General Public License v3.0 or later** (`GPL-3.0-or-later`)。详情见 [LICENSE](../LICENSE)。

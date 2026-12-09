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
  <img src="https://img.shields.io/badge/Version-v1.4.0-5865F2?style=for-the-badge" alt="v1.4.0" />
  <img src="https://img.shields.io/badge/Rust-Tauri%20v2-orange?style=for-the-badge&logo=rust" alt="Rust Tauri v2" />
  <img src="https://img.shields.io/badge/Platform-Windows%2010%2F11-0078D6?style=for-the-badge&logo=windows" alt="Windows 10/11" />
  <img src="https://img.shields.io/badge/License-GPL--3.0--or--later-blue?style=for-the-badge" alt="GPL-3.0-or-later" />
</p>

---

**RustSuite** 是一个受 [Pake](https://github.com/tw93/pake) 启发的开源轻量级 Windows 桌面应用生态，基于 **Rust + Tauri v2** 和系统原生的 **Microsoft Edge WebView2** 构建。用约 **5 MB** 的原生二进制取代臃肿的 Electron 客户端，提供无边框一体化标题栏、一键动画安装器以及带 SHA-256 校验的 GitHub 自动更新。

---

## 下载 — 统一版本 [`v1.4.0`](https://github.com/zetxxs/RustSuite/releases/tag/v1.4.0)

| 应用 | 服务 | 一键安装器 | 便携版 | 全局快捷键 | 源码 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **RustCord** | Discord | [`RustCordSetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v1.4.0/RustCordSetup.exe) | [`RustCord_portable.exe`](https://github.com/zetxxs/RustSuite/releases/download/v1.4.0/RustCord_portable.exe) | `Ctrl+Shift+M` / `Ctrl+Shift+D` | [`apps/rustcord`](../apps/rustcord) |
| **Rustify** | Spotify | [`RustifySetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v1.4.0/RustifySetup.exe) | [`Rustify_portable.exe`](https://github.com/zetxxs/RustSuite/releases/download/v1.4.0/Rustify_portable.exe) | `Ctrl+Alt+空格` / `←` `→` | [`apps/rustify`](../apps/rustify) |
| **RustTube Music** | YouTube Music | [`RustTubeSetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v1.4.0/RustTubeSetup.exe) | [`RustTube_portable.exe`](https://github.com/zetxxs/RustSuite/releases/download/v1.4.0/RustTube_portable.exe) | `Ctrl+Alt+空格` / `←` `→` | [`apps/rusttube`](../apps/rusttube) |

---

## 架构对比与界面预览

<p align="center"><img src="images/architecture-comparison.png" alt="RustSuite vs Electron" width="100%" /></p>
<p align="center"><img src="images/preview-rustcord.png" alt="RustCord" width="100%" /></p>
<p align="center"><img src="images/preview-rustify.png" alt="Rustify" width="100%" /></p>
<p align="center"><img src="images/preview-rusttube.png" alt="RustTube" width="100%" /></p>
<p align="center"><img src="images/preview-installers.png" alt="RustSuite 安装器" width="100%" /></p>

## 安装与使用

1. 前往 [Releases (`v1.4.0`)](https://github.com/zetxxs/RustSuite/releases/tag/v1.4.0) 下载对应的 `*Setup.exe` 并双击运行（**无需管理员权限**）。
2. 安装器会自动创建**开始菜单**与**桌面**快捷方式（支持 OneDrive 桌面）并启用**开机自启**（`--minimized`）。
3. **系统托盘（`^`）：** 点击 `×` 会最小化到右下角托盘而不中断语音或音乐；右键托盘图标可进行快捷键控制、检查更新、打开 `custom.css` 目录或彻底退出。
4. **分应用独立音量控制：** 每个应用均标记独立 WASAPI 音频会话（`SetDisplayName`、`SetIconPath`、`SetGroupingParam`），可在**经典音量合成器 (`sndvol.exe`)** 中单独显示，并在 `•••` 菜单内提供持久化的 **0–100% 音量滑块与静音**。
5. **一键恢复权限与切换账号（`•••` / 托盘）：** 一键重新启用被拒绝的**麦克风 / 摄像头 / 通知权限**，或使用**清除缓存并切换账号**，并兼容 Google 各区域两步验证跳转。

---

## 开源协议 (`GPL-3.0-or-later`) 与 SmartScreen 说明

本项目采用 **[GNU General Public License v3.0 or later (GPL-3.0-or-later)](../LICENSE)** 开源协议，通过 [GitHub Actions](../.github/workflows/release-suite.yml) 可复现构建并提供 `SHA256SUMS.txt` 校验文件。

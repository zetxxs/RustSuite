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
  <strong>🇯🇵 日本語</strong> &nbsp;|&nbsp;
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

**RustSuite** は、Discord・Spotify・YouTube Music 向けの Windows デスクトップアプリ群です。**Rust + Tauri v2** 製アニメーションインストーラー／自動アップデーターと、**castLabs Electron**（Widevine DRM 対応）による**アプリごとの専用 Chromium ランタイム**を搭載しています。

各アプリは独立した実行ファイル（`rustcord.exe`、`rustify.exe`、`rusttube.exe`）として動作するため、Windows 音量ミキサー（`sndvol.exe` および Windows 11 サウンド設定）に**正式なアプリ名・アイコン・個別音量スライダー**が表示されます。

---

## ダウンロード — 統合リリース [`v2.0.0`](https://github.com/zetxxs/RustSuite/releases/tag/v2.0.0)

| アプリ | サービス | インストーラー | グローバルショートカット | ソース |
| :--- | :--- | :--- | :--- | :--- |
| **RustCord** | Discord | [`RustCordSetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.0.0/RustCordSetup.exe) | `Ctrl+Shift+M` / `Ctrl+Shift+D` | [`apps/rustcord`](../apps/rustcord) · [`electron/apps/rustcord`](../electron/apps/rustcord) |
| **Rustify** | Spotify | [`RustifySetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.0.0/RustifySetup.exe) | `Ctrl+Alt+Space` / `←` `→` | [`apps/rustify`](../apps/rustify) · [`electron/apps/rustify`](../electron/apps/rustify) |
| **RustTube Music** | YouTube Music | [`RustTubeSetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.0.0/RustTubeSetup.exe) | `Ctrl+Alt+Space` / `←` `→` | [`apps/rusttube`](../apps/rusttube) · [`electron/apps/rusttube`](../electron/apps/rusttube) |

> [!TIP]
> `v1.x` から `v2.0.0` へアップデートしても、`%LOCALAPPDATA%\RustSuite\` 内の `config.json`、`custom.css`、`window-state.json` は保持されます（旧 `webview\` も残ります）。新しい Chromium 用 `profile\` フォルダを使用するため、`v1.x` からの移行時は**初回のみ再ログインが必要**です。

---

## アーキテクチャとプレビュー

<p align="center"><img src="images/architecture-comparison.png" alt="RustSuite v2.0.0 アーキテクチャ" width="100%" /></p>
<p align="center"><img src="images/preview-rustcord.png" alt="RustCord" width="100%" /></p>
<p align="center"><img src="images/preview-rustify.png" alt="Rustify" width="100%" /></p>
<p align="center"><img src="images/preview-rusttube.png" alt="RustTube Music" width="100%" /></p>
<p align="center"><img src="images/preview-installers.png" alt="RustSuite インストーラー" width="100%" /></p>

---

## ソースからのビルド

```powershell
cd electron; npm ci; npm test; cd ..
.\scripts\build-all.ps1
```

## ライセンス

**GNU General Public License v3.0 or later** (`GPL-3.0-or-later`) — 詳細は [LICENSE](../LICENSE) を参照してください。

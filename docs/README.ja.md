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
  <img src="https://img.shields.io/badge/Version-v2.1.1-5865F2?style=for-the-badge" alt="v2.1.1" />
  <img src="https://img.shields.io/badge/Rust-Tauri%20v2-orange?style=for-the-badge&logo=rust" alt="Rust Tauri v2" />
  <img src="https://img.shields.io/badge/Platform-Windows%2010%2F11-0078D6?style=for-the-badge&logo=windows" alt="Windows 10/11" />
  <img src="https://img.shields.io/badge/License-GPL--3.0--or--later-blue?style=for-the-badge" alt="GPL-3.0-or-later" />
</p>

---

**RustSuite** は、[Pake](https://github.com/tw93/pake) スタイルの軽量 Windows デスクトップアプリ群を **Rust + Tauri v2** と Windows 標準 **Microsoft Edge WebView2** で構築したオープンソースエコシステムです。約 **5 MB** のネイティブバイナリ、フレームレス統合タイトルバー、ワンクリックアニメーションインストーラー、SHA-256 検証付き GitHub 自動アップデートを提供します。

---

## ダウンロード — 統合リリース [`v2.1.1`](https://github.com/zetxxs/RustSuite/releases/tag/v2.1.1)

| アプリ | サービス | インストーラー | ポータブル版 | グローバルショートカット | ソース |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **RustCord** | Discord | [`RustCordSetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.1.1/RustCordSetup.exe) | [`RustCord_portable.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.1.1/RustCord_portable.exe) | `Ctrl+Shift+M` / `Ctrl+Shift+D` | [`apps/rustcord`](../apps/rustcord) |
| **Rustify** | Spotify | [`RustifySetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.1.1/RustifySetup.exe) | [`Rustify_portable.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.1.1/Rustify_portable.exe) | `Ctrl+Alt+Space` / `←` `→` | [`apps/rustify`](../apps/rustify) |
| **RustTube Music** | YouTube Music | [`RustTubeSetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.1.1/RustTubeSetup.exe) | [`RustTube_portable.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.1.1/RustTube_portable.exe) | `Ctrl+Alt+Space` / `←` `→` | [`apps/rusttube`](../apps/rusttube) |

---

## アーキテクチャとプレビュー

<p align="center"><img src="images/architecture-comparison.png" alt="RustSuite vs Electron" width="100%" /></p>
<p align="center"><img src="images/preview-rustcord.png" alt="RustCord" width="100%" /></p>
<p align="center"><img src="images/preview-rustify.png" alt="Rustify" width="100%" /></p>
<p align="center"><img src="images/preview-rusttube.png" alt="RustTube" width="100%" /></p>
<p align="center"><img src="images/preview-installers.png" alt="RustSuite インストーラー" width="100%" /></p>

## インストールと使い方

1. [Releases (`v2.1.1`)](https://github.com/zetxxs/RustSuite/releases/tag/v2.1.1) から `*Setup.exe` をダウンロードして実行します（**管理者権限は不要**）。
2. スタートメニュー・デスクトップ（OneDrive 対応）へのショートカット作成と Windows 自動起動（`--minimized`）が自動設定されます。
3. **システムトレイ（`^`）:** `×` で閉じるとトレイに最小化され、通話や音楽が途切れません。アイコンを右クリックしてアップデート確認や `custom.css` 編集、完全終了が行えます。
4. **アプリ別オーディオ制御:** 各アプリが WASAPI セッション（`SetDisplayName` / `SetIconPath` / `SetGroupingParam`）を識別して**従来の音量ミキサー (`sndvol.exe`)** で分離表示でき、`•••` メニューにも独立した **音量スライダー (0–100%) とミュート**を搭載しています。
5. **権限の復旧とアカウント切替（`•••` / トレイ）:** 拒否した**マイク・カメラ・通知権限**を1クリックで再許可し、**キャッシュ削除＆アカウント切替**と地域別 Google 2FA 認証に対応します。

---

## ライセンス (`GPL-3.0-or-later`) と SmartScreen

**[GNU General Public License v3.0 or later (GPL-3.0-or-later)](../LICENSE)** の下で公開されています。[GitHub Actions](../.github/workflows/release-suite.yml) による再現可能ビルドと `SHA256SUMS.txt` を提供しています。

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
  <img src="https://img.shields.io/badge/Version-v2.1.0-5865F2?style=for-the-badge" alt="v2.1.0" />
  <img src="https://img.shields.io/badge/Rust-Tauri%20v2-orange?style=for-the-badge&logo=rust" alt="Rust Tauri v2" />
  <img src="https://img.shields.io/badge/Platform-Windows%2010%2F11-0078D6?style=for-the-badge&logo=windows" alt="Windows 10/11" />
  <img src="https://img.shields.io/badge/License-GPL--3.0--or--later-blue?style=for-the-badge" alt="GPL-3.0-or-later" />
</p>

---

**RustSuite** est un écosystème d'applications de bureau légères pour Windows inspiré de [Pake](https://github.com/tw93/pake), écrit en **Rust + Tauri v2** sur le moteur natif **Microsoft Edge WebView2**. Il remplace les clients Electron lourds par des binaires de **~5 Mo**, une barre de titre intégrée sans bordures, des installateurs animés en 1 clic et des mises à jour automatiques via **GitHub Releases** vérifiées par SHA-256.

---

## Téléchargements — Release unifiée [`v2.1.0`](https://github.com/zetxxs/RustSuite/releases/tag/v2.1.0)

| App | Service | Installateur (1 clic) | Portable | Raccourcis globaux | Source |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **RustCord** | Discord | [`RustCordSetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.1.0/RustCordSetup.exe) | [`RustCord_portable.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.1.0/RustCord_portable.exe) | `Ctrl+Shift+M` / `Ctrl+Shift+D` | [`apps/rustcord`](../apps/rustcord) |
| **Rustify** | Spotify | [`RustifySetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.1.0/RustifySetup.exe) | [`Rustify_portable.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.1.0/Rustify_portable.exe) | `Ctrl+Alt+Espace` / `←` `→` | [`apps/rustify`](../apps/rustify) |
| **RustTube Music** | YouTube Music | [`RustTubeSetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.1.0/RustTubeSetup.exe) | [`RustTube_portable.exe`](https://github.com/zetxxs/RustSuite/releases/download/v2.1.0/RustTube_portable.exe) | `Ctrl+Alt+Espace` / `←` `→` | [`apps/rusttube`](../apps/rusttube) |

---

## Architecture et aperçus

<p align="center"><img src="images/architecture-comparison.png" alt="Comparaison RustSuite vs Electron" width="100%" /></p>
<p align="center"><img src="images/preview-rustcord.png" alt="RustCord" width="100%" /></p>
<p align="center"><img src="images/preview-rustify.png" alt="Rustify" width="100%" /></p>
<p align="center"><img src="images/preview-rusttube.png" alt="RustTube" width="100%" /></p>
<p align="center"><img src="images/preview-installers.png" alt="Installateurs RustSuite" width="100%" /></p>

## Installation et utilisation

1. Téléchargez `*Setup.exe` depuis [Releases (`v2.1.0`)](https://github.com/zetxxs/RustSuite/releases/tag/v2.1.0) et lancez-le (**aucun droit administrateur requis**).
2. L'installateur crée les raccourcis **Menu Démarrer** et **Bureau** (compatible OneDrive), active le **démarrage automatique avec Windows** (`--minimized`) et ouvre l'application.
3. **Zone de notification (`^`) :** fermer avec `×` réduit l'application dans la barre des tâches sans couper la musique ou les appels. Faites un clic droit sur l'icône pour vérifier les mises à jour, modifier `custom.css` ou quitter complètement.
4. **Audio indépendant par app :** chaque app étiquette sa session WASAPI (`SetDisplayName`, `SetIconPath`, `SetGroupingParam`) dans le **Mélangeur de volume classique (`sndvol.exe`)** et intègre son propre curseur **Volume (0–100%) & Muet** dans le menu `•••`.
5. **Permissions et changement de compte en 1 clic (`•••` / zone de notif) :** réactivez **Microphone / Caméra / Notifications** ou utilisez **Vider le cache et changer de compte**, avec prise en charge 2FA Google régionale.

---

## Licence (`GPL-3.0-or-later`) et SmartScreen

Publié sous **[GNU General Public License v3.0 or later (GPL-3.0-or-later)](../LICENSE)**. Compilations reproductibles via [GitHub Actions](../.github/workflows/release-suite.yml) avec `SHA256SUMS.txt`.

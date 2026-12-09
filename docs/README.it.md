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
  <img src="https://img.shields.io/badge/Version-v1.4.0-5865F2?style=for-the-badge" alt="v1.4.0" />
  <img src="https://img.shields.io/badge/Rust-Tauri%20v2-orange?style=for-the-badge&logo=rust" alt="Rust Tauri v2" />
  <img src="https://img.shields.io/badge/Platform-Windows%2010%2F11-0078D6?style=for-the-badge&logo=windows" alt="Windows 10/11" />
  <img src="https://img.shields.io/badge/License-GPL--3.0--or--later-blue?style=for-the-badge" alt="GPL-3.0-or-later" />
</p>

---

**RustSuite** è un ecosistema open-source di app desktop leggere per Windows ispirato a [Pake](https://github.com/tw93/pake), sviluppato in **Rust + Tauri v2** sul motore nativo **Microsoft Edge WebView2**. Sostituisce pesanti app Electron con binari nativi da **~5 MB**, barra superiore integrata senza bordi, installer animati in 1 clic e aggiornamenti automatici da **GitHub Releases** verificati con SHA-256.

---

## Download — Release unificata [`v1.4.0`](https://github.com/zetxxs/RustSuite/releases/tag/v1.4.0)

| App | Servizio | Installer (1 clic) | Portatile | Scorciatoie globali | Codice |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **RustCord** | Discord | [`RustCordSetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v1.4.0/RustCordSetup.exe) | [`RustCord_portable.exe`](https://github.com/zetxxs/RustSuite/releases/download/v1.4.0/RustCord_portable.exe) | `Ctrl+Shift+M` / `Ctrl+Shift+D` | [`apps/rustcord`](../apps/rustcord) |
| **Rustify** | Spotify | [`RustifySetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v1.4.0/RustifySetup.exe) | [`Rustify_portable.exe`](https://github.com/zetxxs/RustSuite/releases/download/v1.4.0/Rustify_portable.exe) | `Ctrl+Alt+Spazio` / `←` `→` | [`apps/rustify`](../apps/rustify) |
| **RustTube Music** | YouTube Music | [`RustTubeSetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v1.4.0/RustTubeSetup.exe) | [`RustTube_portable.exe`](https://github.com/zetxxs/RustSuite/releases/download/v1.4.0/RustTube_portable.exe) | `Ctrl+Alt+Spazio` / `←` `→` | [`apps/rusttube`](../apps/rusttube) |

---

## Architettura e anteprime

<p align="center"><img src="images/architecture-comparison.png" alt="Confronto RustSuite vs Electron" width="100%" /></p>
<p align="center"><img src="images/preview-rustcord.png" alt="RustCord" width="100%" /></p>
<p align="center"><img src="images/preview-rustify.png" alt="Rustify" width="100%" /></p>
<p align="center"><img src="images/preview-rusttube.png" alt="RustTube" width="100%" /></p>
<p align="center"><img src="images/preview-installers.png" alt="Installer RustSuite" width="100%" /></p>

## Installazione e utilizzo

1. Scarica `*Setup.exe` da [Releases (`v1.4.0`)](https://github.com/zetxxs/RustSuite/releases/tag/v1.4.0) e avvialo (**senza privilegi di amministratore**).
2. L'installer crea i collegamenti nel **Menu Start** e sul **Desktop** (compatibile con OneDrive) e attiva l'**avvio automatico con Windows** (`--minimized`).
3. **Area di notifica (`^`):** chiudere con `×` nasconde la finestra nell'area di notifica vicino all'orologio. Fai clic destro sull'icona per controlli rapidi, aggiornamenti, `custom.css` o per uscire.
4. **Audio separato per app:** ogni app etichetta la propria sessione WASAPI (`SetDisplayName`, `SetIconPath`, `SetGroupingParam`) nel **Mixer volume classico (`sndvol.exe`)** e include uno slider **Volume (0–100%) e Muto** indipendente nel menu `•••`.
5. **Permessi e cambio account in 1 clic (`•••` / area di notifica):** riattiva **Microfono / Fotocamera / Notifiche** bloccati o usa **Cancella cache e cambia account**, con supporto 2FA Google regionale.

---

## Licenza (`GPL-3.0-or-later`) e SmartScreen

Distribuito sotto **[GNU General Public License v3.0 or later (GPL-3.0-or-later)](../LICENSE)**. Build riproducibili tramite [GitHub Actions](../.github/workflows/release-suite.yml) con `SHA256SUMS.txt`.

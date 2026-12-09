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
  <img src="https://img.shields.io/badge/Version-v1.4.0-5865F2?style=for-the-badge" alt="v1.4.0" />
  <img src="https://img.shields.io/badge/Rust-Tauri%20v2-orange?style=for-the-badge&logo=rust" alt="Rust Tauri v2" />
  <img src="https://img.shields.io/badge/Platform-Windows%2010%2F11-0078D6?style=for-the-badge&logo=windows" alt="Windows 10/11" />
  <img src="https://img.shields.io/badge/Engine-WebView2-0078D7?style=for-the-badge" alt="WebView2" />
  <img src="https://img.shields.io/badge/License-GPL--3.0--or--later-blue?style=for-the-badge" alt="GPL-3.0-or-later" />
</p>

---

**RustSuite** é um ecossistema de aplicativos desktop leves para Windows estilo [Pake](https://github.com/tw93/pake), feito em **Rust + Tauri v2** sobre o motor nativo **Microsoft Edge WebView2**. Substitui clientes Electron pesados por binários nativos de **~5 MB**, barra superior sem bordas, instaladores animados em 1 clique e atualizações automáticas via **GitHub Releases** verificadas por SHA-256.

---

## Downloads — Release unificado [`v1.4.0`](https://github.com/zetxxs/RustSuite/releases/tag/v1.4.0)

| App | Serviço | Instalador (1 clique) | Portátil | Atalhos globais | Código |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **RustCord** | Discord | [`RustCordSetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v1.4.0/RustCordSetup.exe) | [`RustCord_portable.exe`](https://github.com/zetxxs/RustSuite/releases/download/v1.4.0/RustCord_portable.exe) | `Ctrl+Shift+M` / `Ctrl+Shift+D` | [`apps/rustcord`](../apps/rustcord) |
| **Rustify** | Spotify | [`RustifySetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v1.4.0/RustifySetup.exe) | [`Rustify_portable.exe`](https://github.com/zetxxs/RustSuite/releases/download/v1.4.0/Rustify_portable.exe) | `Ctrl+Alt+Espaço` / `←` `→` | [`apps/rustify`](../apps/rustify) |
| **RustTube Music** | YouTube Music | [`RustTubeSetup.exe`](https://github.com/zetxxs/RustSuite/releases/download/v1.4.0/RustTubeSetup.exe) | [`RustTube_portable.exe`](https://github.com/zetxxs/RustSuite/releases/download/v1.4.0/RustTube_portable.exe) | `Ctrl+Alt+Espaço` / `←` `→` | [`apps/rusttube`](../apps/rusttube) |

---

## Arquitetura e eficiência

<p align="center"><img src="images/architecture-comparison.png" alt="Comparação RustSuite vs Electron" width="100%" /></p>

## Prévia dos aplicativos

<p align="center"><img src="images/preview-rustcord.png" alt="RustCord" width="100%" /></p>
<p align="center"><img src="images/preview-rustify.png" alt="Rustify" width="100%" /></p>
<p align="center"><img src="images/preview-rusttube.png" alt="RustTube" width="100%" /></p>

## Instaladores animados em 1 clique

<p align="center"><img src="images/preview-installers.png" alt="Instaladores RustSuite" width="100%" /></p>

1. Baixe o `*Setup.exe` em [Releases (`v1.4.0`)](https://github.com/zetxxs/RustSuite/releases/tag/v1.4.0) e execute com duplo clique (**sem pedir administrador**).
2. O instalador cria atalhos no **Menu Iniciar** e **Área de Trabalho** (compatível com OneDrive), ativa **Iniciar com o Windows** (`--minimized`) e abre o aplicativo automaticamente.
3. **Bandeja (`^`):** fechar com `×` minimiza para a bandeja sem cortar músicas ou chamadas. Clique direito para controles, **Buscar atualizações**, **Abrir pasta CSS** e **Sair**.
4. **Áudio separado por app:** cada app identifica sua sessão WASAPI (`SetDisplayName`, `SetIconPath`, `SetGroupingParam`) no **Mixer de volume clássico (`sndvol.exe`)** e traz controle próprio de **Volume (0–100%) e Mudo** no menu `•••`.
5. **Permissões e troca de conta em 1 clique (`•••` / bandeja):** reative **Microfone / Câmera / Notificações** bloqueados ou use **Limpar cache e trocar conta**, com suporte completo a login 2FA regional do Google.

---

## Licença (`GPL-3.0-or-later`) e SmartScreen

Licenciado sob **[GNU General Public License v3.0 or later (GPL-3.0-or-later)](../LICENSE)**. Compilações reprodutíveis via [GitHub Actions](../.github/workflows/release-suite.yml) com `SHA256SUMS.txt`; projetos GPL no GitHub podem usar assinatura gratuita via [SignPath.io](https://signpath.io/).

<p align="center">
  <img src="images/banner.png" alt="RustSuite Banner" width="100%" />
</p>

<p align="center">
  <a href="../README.md">🇪🇸 Español</a> &nbsp;|&nbsp;
  <a href="README.en.md">🇺🇸 English</a> &nbsp;|&nbsp;
  <strong>🇧🇷 Português</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Rust-Tauri%20v2-orange?style=for-the-badge&logo=rust" alt="Rust Tauri v2" />
  <img src="https://img.shields.io/badge/Platform-Windows%2010%2F11-0078D6?style=for-the-badge&logo=windows" alt="Windows 10/11" />
  <img src="https://img.shields.io/badge/Engine-WebView2-0078D7?style=for-the-badge" alt="WebView2" />
  <img src="https://img.shields.io/badge/License-GPL--3.0--or--later-blue?style=for-the-badge" alt="GPL-3.0-or-later" />
</p>

---

**RustSuite** é um ecossistema de aplicativos leves para desktop no Windows estilo [Pake](https://github.com/tw93/pake), construído em **Rust + Tauri v2** usando o motor nativo **Microsoft Edge WebView2**. Cada aplicativo substitui clientes Electron pesados por um binário de **~5 MB**, barra superior integrada sem bordas, instalador animado em 1 clique e atualizações automáticas via **GitHub Releases**.

---

## Aplicativos do ecossistema

| App | Plataforma | Versão | Atalhos globais | Download |
| :--- | :--- | :--- | :--- | :--- |
| **RustCord** | Discord | `v1.1.0` | `Ctrl+Shift+M` (Mutar) / `Ctrl+Shift+D` (Ensurdecer) | [`RustCordSetup.exe`](https://github.com/zetxxs/RustSuite/releases/tag/rustcord-v1.1.0) |
| **Rustify** | Spotify | `v1.0.0` | `Ctrl+Alt+Espaço` (Play/Pausa) / `Ctrl+Alt+←` `→` | [`RustifySetup.exe`](https://github.com/zetxxs/RustSuite/releases/tag/rustify-v1.0.0) |
| **RustTube** | YouTube Music | `v1.0.0` | `Ctrl+Alt+Espaço` (Play/Pausa) / `Ctrl+Alt+←` `→` | [`RustTubeSetup.exe`](https://github.com/zetxxs/RustSuite/releases/tag/rusttube-v1.0.0) |

---

## Recursos incluídos em todos os apps

<p align="center">
  <img src="images/preview-desktop.png" alt="Prévia da interface sem bordas e bandeja" width="100%" />
</p>

- **Barra superior integrada sem bordas:** botões nativos (`—`, `□`, `×`) dentro da própria interface do Discord, Spotify ou YouTube Music, com arraste pelo topo e clique duplo para maximizar.
- **Instalador animado em 1 clique (`*Setup.exe`):** instala em `%LOCALAPPDATA%\<App>`, cria atalhos no **Menu Iniciar** e **Área de Trabalho** (compatível com OneDrive), ativa **Iniciar com o Windows** (`--minimized`) e abre o app automaticamente.
- **Atualizações automáticas (GitHub):** verifica os releases em `zetxxs/RustSuite` ao iniciar (e a cada 6 horas) ou pela bandeja, validando `SHA256SUMS.txt`.
- **Bandeja do sistema (System Tray):** fechar com `×` minimiza para a bandeja (dentro de **`^`**) sem interromper chamadas ou músicas; clique direito oferece controles rápidos e **Sair**.
- **Notificações nativas, links externos e CSS personalizado:** notificações Toast no Windows, links no navegador padrão e `custom.css`.

---

## Licença (`GPL-3.0-or-later`) e Antivírus / SmartScreen

O ecossistema **RustSuite** usa a licença **[GNU General Public License v3.0 or later (GPL-3.0-or-later)](../LICENSE)**.

> **Nota sobre Windows SmartScreen e antivírus:**  
> `GPL-3.0-or-later` é uma licença de código aberto, não um certificado digital Authenticode. Executáveis novos sem assinatura comercial podem exibir o aviso do SmartScreen até ganhar reputação.  
> Todo o código é aberto, compilado no **GitHub Actions** (`.github/workflows/release-*.yml`) com **`SHA256SUMS.txt`**, e projetos GPL no GitHub podem usar assinatura gratuita via [SignPath.io](https://signpath.io/).

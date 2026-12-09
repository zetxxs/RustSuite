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

**RustSuite** é um ecossistema de aplicativos leves para desktop no Windows estilo [Pake](https://github.com/tw93/pake), construído em **Rust + Tauri v2** usando o motor nativo **Microsoft Edge WebView2**. Cada app substitui clientes Electron pesados por um binário de **~5 MB**, barra superior integrada sem bordas, instalador animado em 1 clique e atualizações automáticas via **GitHub Releases**.

---

## Aplicativos do ecossistema

| App | Plataforma | Status | Pasta | Download |
| :--- | :--- | :--- | :--- | :--- |
| **RustCord** | Discord | **Disponível (`v1.1.0`)** | [`apps/rustcord`](../apps/rustcord) | [Releases (`RustCordSetup.exe`)](https://github.com/zetxxs/RustSuite/releases) |
| **Rustify** | Spotify | Em breve | [`apps/rustify`](../apps/rustify) | — |
| **RustTube** | YouTube Music | Em breve | [`apps/rusttube`](../apps/rusttube) | — |

---

## RustCord (Discord) — Prévia

<p align="center">
  <img src="images/preview-desktop.png" alt="Prévia do RustCord sem bordas e bandeja do sistema" width="100%" />
</p>

### Principais recursos
- **Barra superior integrada sem bordas:** botões nativos (`—`, `□`, `×`) integrados diretamente na barra do Discord, com arraste pelo topo e clique duplo para maximizar.
- **Instalador animado em 1 clique (`RustCordSetup.exe`):** tela animada estilo Discord que instala em `%LOCALAPPDATA%\RustCord`, cria atalhos no **Menu Iniciar** e **Área de Trabalho**, ativa **Iniciar com o Windows** (`--minimized`) e abre o RustCord automaticamente.
- **Atualizações automáticas (GitHub):** verifica o GitHub Releases ao iniciar (e a cada 6 horas) ou pelo menu da bandeja, validando o checksum em `SHA256SUMS.txt`.
- **Notificações nativas do Windows:** encaminha `window.Notification` para notificações Toast nativas com alerta na barra de tarefas.
- **Bandeja do sistema (System Tray):** fechar com `×` oculta a janela sem sair da chamada de voz; o tooltip exibe mensagens não lidas.
- **Atalhos globais (em jogos):** `Ctrl + Shift + M` silencia o microfone e `Ctrl + Shift + D` ensurdece o áudio mesmo em tela cheia.
- **Links externos e CSS personalizado:** abre links no navegador padrão e carrega estilos de `%LOCALAPPDATA%\com.zetxxs.rustcord\custom.css`.

---

## Instalação rápida (RustCord)

<p align="center">
  <img src="images/preview-installer.png" alt="Instalador animado do RustCord" width="760" />
</p>

1. Baixe **`RustCordSetup.exe`** (ou **`RustCord_portable.exe`**) em [GitHub Releases](https://github.com/zetxxs/RustSuite/releases).
2. Execute **`RustCordSetup.exe`** — **não requer permissões de administrador**.
3. Ao concluir a barra animada, o **RustCord** inicia automaticamente com atalhos e inicialização automática prontos.

---

## Licença (`GPL-3.0-or-later`) e Antivírus / SmartScreen

O ecossistema **RustSuite** usa a licença **[GNU General Public License v3.0 or later (GPL-3.0-or-later)](../LICENSE)**.

> **Nota sobre Windows SmartScreen e antivírus:**  
> `GPL-3.0-or-later` é uma licença de código aberto, não um certificado digital Authenticode. Executáveis novos sem assinatura comercial podem exibir o aviso do SmartScreen até ganhar reputação.  
> Todo o código é aberto sob `GPL-3.0-or-later`, compilado de forma reprodutível no **GitHub Actions** ([`.github/workflows/release-rustcord.yml`](../.github/workflows/release-rustcord.yml)) com `SHA256SUMS.txt`, e projetos GPL no GitHub podem obter assinatura gratuita via [SignPath.io](https://signpath.io/).

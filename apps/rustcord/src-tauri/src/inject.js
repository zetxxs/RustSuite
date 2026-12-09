(function () {
  if (window.__RUSTCORD_INIT__) return;
  window.__RUSTCORD_INIT__ = true;

  function invoke(cmd, args) {
    try {
      if (window.__TAURI_INTERNALS__ && typeof window.__TAURI_INTERNALS__.invoke === 'function') {
        return window.__TAURI_INTERNALS__.invoke(cmd, args || {});
      }
      if (window.__TAURI__ && window.__TAURI__.core && typeof window.__TAURI__.core.invoke === 'function') {
        return window.__TAURI__.core.invoke(cmd, args || {});
      }
    } catch (_) {}
    return Promise.resolve();
  }

  // Bridge HTML5 Notification API to native Windows Toast notifications via Rust
  class RustCordNotification extends EventTarget {
    static get permission() {
      return 'granted';
    }

    static requestPermission(cb) {
      if (typeof cb === 'function') {
        try { cb('granted'); } catch (_) {}
      }
      return Promise.resolve('granted');
    }

    constructor(title, options = {}) {
      super();
      this.title = String(title || 'Discord');
      this.body = String(options.body || '');
      this.icon = options.icon || '';
      this.tag = options.tag || '';
      this.data = options.data;
      invoke('notify_discord', {
        title: this.title,
        body: this.body
      });
    }

    close() {}
  }

  try {
    Object.defineProperty(window, 'Notification', {
      value: RustCordNotification,
      configurable: true,
      writable: true
    });
  } catch (_) {
    window.Notification = RustCordNotification;
  }

  // Global shortcut DOM triggers for Mute / Deafen
  function findVoiceButton(includeTerms, excludeTerms) {
    const scope =
      document.querySelector('section[aria-label*="User"], section[aria-label*="Usuario"], section[aria-label]') ||
      document;
    const scopedButtons = Array.from(scope.querySelectorAll('button[aria-label]'));
    const allButtons = scopedButtons.length > 0 ? scopedButtons : Array.from(document.querySelectorAll('button[aria-label]'));

    for (const btn of allButtons) {
      const label = (btn.getAttribute('aria-label') || '').toLowerCase();
      if (!label) continue;
      if (excludeTerms.some((ex) => label.includes(ex))) continue;
      if (includeTerms.some((inc) => label.includes(inc))) {
        return btn;
      }
    }
    return null;
  }

  window.__rustcord_toggle_mute = function () {
    const btn = findVoiceButton(
      ['mute', 'unmute', 'silenciar', 'desilenciar', 'micrófono'],
      ['deafen', 'ensordecer', 'server', 'servidor']
    );
    if (btn) btn.click();
  };

  window.__rustcord_toggle_deafen = function () {
    const btn = findVoiceButton(
      ['deafen', 'undeafen', 'ensordecer', 'audio'],
      ['server', 'servidor', 'micrófono']
    );
    if (btn) btn.click();
  };

  // Sync unread badge in tray tooltip from document.title
  let lastTitle = '';
  function syncTitle() {
    const current = document.title || '';
    if (current !== lastTitle) {
      lastTitle = current;
      invoke('update_title_badge', { title: current });
    }
  }

  // Discord-like integrated frameless window controls
  const MAXIMIZE_SVG =
    '<svg width="10" height="10" viewBox="0 0 10 10" fill="none"><rect x="1" y="1" width="8" height="8" stroke="currentColor" stroke-width="1.1"/></svg>';
  const RESTORE_SVG =
    '<svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M2.5 2.5V1H9V7.5H7.5" stroke="currentColor" stroke-width="1.1"/><rect x="1" y="2.5" width="6.5" height="6.5" stroke="currentColor" stroke-width="1.1"/></svg>';

  function updateMaximizeIcon(isMax) {
    const btn = document.getElementById('rustcord-btn-max');
    if (btn) {
      btn.innerHTML = isMax ? RESTORE_SVG : MAXIMIZE_SVG;
      btn.setAttribute('aria-label', isMax ? 'Restaurar' : 'Maximizar');
    }
  }

  function syncMaximizeState() {
    invoke('win_is_maximized').then((isMax) => {
      if (typeof isMax === 'boolean') {
        updateMaximizeIcon(isMax);
      }
    });
  }

  function isInteractiveTarget(target) {
    if (!target || typeof target.closest !== 'function') return false;
    return Boolean(
      target.closest(
        '#rustcord-win-controls, button, a, input, textarea, select, [role="button"], [role="menuitem"], [contenteditable="true"]'
      )
    );
  }

  function mountWindowControls() {
    if (!document.body || document.getElementById('rustcord-win-controls')) return;

    const bar = document.createElement('div');
    bar.id = 'rustcord-win-controls';

    const btnMin = document.createElement('button');
    btnMin.id = 'rustcord-btn-min';
    btnMin.type = 'button';
    btnMin.setAttribute('aria-label', 'Minimizar');
    btnMin.innerHTML =
      '<svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M1 5H9" stroke="currentColor" stroke-width="1.2"/></svg>';
    btnMin.addEventListener('click', (e) => {
      e.stopPropagation();
      invoke('win_minimize');
    });

    const btnMax = document.createElement('button');
    btnMax.id = 'rustcord-btn-max';
    btnMax.type = 'button';
    btnMax.setAttribute('aria-label', 'Maximizar');
    btnMax.innerHTML = MAXIMIZE_SVG;
    btnMax.addEventListener('click', (e) => {
      e.stopPropagation();
      invoke('win_toggle_maximize').then((isMax) => {
        if (typeof isMax === 'boolean') updateMaximizeIcon(isMax);
      });
    });

    const btnClose = document.createElement('button');
    btnClose.id = 'rustcord-btn-close';
    btnClose.type = 'button';
    btnClose.setAttribute('aria-label', 'Cerrar');
    btnClose.innerHTML =
      '<svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M1.5 1.5L8.5 8.5M8.5 1.5L1.5 8.5" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>';
    btnClose.addEventListener('click', (e) => {
      e.stopPropagation();
      invoke('win_close');
    });

    bar.appendChild(btnMin);
    bar.appendChild(btnMax);
    bar.appendChild(btnClose);
    document.body.appendChild(bar);
    syncMaximizeState();
  }

  function setupTopDragArea() {
    if (window.__RUSTCORD_DRAG_BOUND__) return;
    window.__RUSTCORD_DRAG_BOUND__ = true;

    document.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      if (e.clientY > 34) return;
      if (isInteractiveTarget(e.target)) return;
      invoke('win_start_dragging');
    });

    document.addEventListener('dblclick', (e) => {
      if (e.button !== 0) return;
      if (e.clientY > 34) return;
      if (isInteractiveTarget(e.target)) return;
      invoke('win_toggle_maximize').then((isMax) => {
        if (typeof isMax === 'boolean') updateMaximizeIcon(isMax);
      });
    });

    let resizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(syncMaximizeState, 120);
    });
  }

  function injectStyles() {
    if (!document.getElementById('rustcord-base-css')) {
      const baseStyle = document.createElement('style');
      baseStyle.id = 'rustcord-base-css';
      baseStyle.textContent = `
        /* Ocultar banners promocionales de descarga de app de escritorio en Discord Web */
        div[class*="notice_"] a[href*="/download"],
        div[class*="mobileAppBanner"] {
          display: none !important;
        }
        /* Dejar espacio en la barra superior de Discord para los botones de ventana */
        div[class*="bar_"] div[class*="trailing_"],
        div[class*="titleBar_"] {
          padding-right: 126px !important;
        }
        #rustcord-win-controls {
          position: fixed;
          top: 0;
          right: 0;
          height: 32px;
          display: flex;
          align-items: stretch;
          z-index: 2147483647;
          user-select: none;
          -webkit-user-select: none;
        }
        #rustcord-win-controls button {
          width: 40px;
          height: 32px;
          border: none;
          margin: 0;
          padding: 0;
          background: transparent;
          color: #b5bac1;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          outline: none;
          transition: background-color 0.12s ease, color 0.12s ease;
        }
        #rustcord-win-controls button:hover {
          background-color: rgba(255, 255, 255, 0.08);
          color: #ffffff;
        }
        #rustcord-win-controls #rustcord-btn-close:hover {
          background-color: #da373c;
          color: #ffffff;
        }
        ::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        ::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.16);
          border-radius: 4px;
        }
        ::-webkit-scrollbar-track {
          background: transparent;
        }
      `;
      (document.head || document.documentElement).appendChild(baseStyle);
    }

    invoke('get_custom_css').then((css) => {
      if (typeof css === 'string' && css.trim().length > 0 && !document.getElementById('rustcord-custom-css')) {
        const customStyle = document.createElement('style');
        customStyle.id = 'rustcord-custom-css';
        customStyle.textContent = css;
        (document.head || document.documentElement).appendChild(customStyle);
      }
    });
  }

  function onReady() {
    injectStyles();
    mountWindowControls();
    setupTopDragArea();
    syncTitle();

    // Ensure window controls stay mounted if Discord replaces document.body
    if (document.body) {
      const bodyObserver = new MutationObserver(() => {
        if (!document.getElementById('rustcord-win-controls')) {
          mountWindowControls();
        }
      });
      bodyObserver.observe(document.documentElement, { childList: true, subtree: false });
    }

    const titleEl = document.querySelector('title');
    if (titleEl) {
      const titleObserver = new MutationObserver(syncTitle);
      titleObserver.observe(titleEl, { childList: true, characterData: true, subtree: true });
    } else if (document.head) {
      const headObserver = new MutationObserver(() => {
        const el = document.querySelector('title');
        if (el) {
          syncTitle();
          new MutationObserver(syncTitle).observe(el, { childList: true, characterData: true, subtree: true });
          headObserver.disconnect();
        }
      });
      headObserver.observe(document.head, { childList: true });
    }

    setInterval(syncTitle, 3000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', onReady, { once: true });
  } else {
    onReady();
  }
})();

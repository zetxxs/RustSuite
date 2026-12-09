(function () {
  if (window.__RUSTTUBE_INIT__) return;
  window.__RUSTTUBE_INIT__ = true;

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

  class RustTubeNotification extends EventTarget {
    static get permission() { return 'granted'; }
    static requestPermission(cb) {
      if (typeof cb === 'function') { try { cb('granted'); } catch (_) {} }
      return Promise.resolve('granted');
    }
    constructor(title, options = {}) {
      super();
      this.title = String(title || 'YouTube Music');
      this.body = String(options.body || '');
      invoke('notify_app', { title: this.title, body: this.body });
    }
    close() {}
  }

  try {
    Object.defineProperty(window, 'Notification', {
      value: RustTubeNotification,
      configurable: true,
      writable: true
    });
  } catch (_) {
    window.Notification = RustTubeNotification;
  }

  window.__rusttube_play_pause = function () {
    const btn = document.querySelector('#play-pause-button');
    if (btn) btn.click();
  };

  window.__rusttube_next = function () {
    const btn = document.querySelector('.next-button');
    if (btn) btn.click();
  };

  window.__rusttube_prev = function () {
    const btn = document.querySelector('.previous-button');
    if (btn) btn.click();
  };

  let lastTitle = '';
  function syncTitle() {
    const current = document.title || '';
    if (current !== lastTitle) {
      lastTitle = current;
      invoke('update_title_badge', { title: current });
    }
  }

  const MAXIMIZE_SVG =
    '<svg width="10" height="10" viewBox="0 0 10 10" fill="none"><rect x="1" y="1" width="8" height="8" stroke="currentColor" stroke-width="1.1"/></svg>';
  const RESTORE_SVG =
    '<svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M2.5 2.5V1H9V7.5H7.5" stroke="currentColor" stroke-width="1.1"/><rect x="1" y="2.5" width="6.5" height="6.5" stroke="currentColor" stroke-width="1.1"/></svg>';

  function updateMaximizeIcon(isMax) {
    const btn = document.getElementById('rusttube-btn-max');
    if (btn) {
      btn.innerHTML = isMax ? RESTORE_SVG : MAXIMIZE_SVG;
      btn.setAttribute('aria-label', isMax ? 'Restaurar' : 'Maximizar');
    }
  }

  function syncMaximizeState() {
    invoke('win_is_maximized').then((isMax) => {
      if (typeof isMax === 'boolean') updateMaximizeIcon(isMax);
    });
  }

  function isInteractiveTarget(target) {
    if (!target || typeof target.closest !== 'function') return false;
    return Boolean(
      target.closest(
        '#rusttube-win-controls, button, a, input, textarea, select, tp-yt-paper-icon-button, yt-icon-button, [role="button"], [role="menuitem"], [contenteditable="true"]'
      )
    );
  }

  function mountWindowControls() {
    if (!document.body || document.getElementById('rusttube-win-controls')) return;

    const bar = document.createElement('div');
    bar.id = 'rusttube-win-controls';

    const btnMin = document.createElement('button');
    btnMin.id = 'rusttube-btn-min';
    btnMin.type = 'button';
    btnMin.setAttribute('aria-label', 'Minimizar');
    btnMin.innerHTML =
      '<svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M1 5H9" stroke="currentColor" stroke-width="1.2"/></svg>';
    btnMin.addEventListener('click', (e) => { e.stopPropagation(); invoke('win_minimize'); });

    const btnMax = document.createElement('button');
    btnMax.id = 'rusttube-btn-max';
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
    btnClose.id = 'rusttube-btn-close';
    btnClose.type = 'button';
    btnClose.setAttribute('aria-label', 'Cerrar');
    btnClose.innerHTML =
      '<svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M1.5 1.5L8.5 8.5M8.5 1.5L1.5 8.5" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>';
    btnClose.addEventListener('click', (e) => { e.stopPropagation(); invoke('win_close'); });

    bar.appendChild(btnMin);
    bar.appendChild(btnMax);
    bar.appendChild(btnClose);
    document.body.appendChild(bar);
    syncMaximizeState();
  }

  function setupTopDragArea() {
    if (window.__RUSTTUBE_DRAG_BOUND__) return;
    window.__RUSTTUBE_DRAG_BOUND__ = true;

    document.addEventListener('mousedown', (e) => {
      if (e.button !== 0 || e.clientY > 44 || isInteractiveTarget(e.target)) return;
      invoke('win_start_dragging');
    });

    document.addEventListener('dblclick', (e) => {
      if (e.button !== 0 || e.clientY > 44 || isInteractiveTarget(e.target)) return;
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
    if (!document.getElementById('rusttube-base-css')) {
      const baseStyle = document.createElement('style');
      baseStyle.id = 'rusttube-base-css';
      baseStyle.textContent = `
        ytmusic-nav-bar #right-content,
        .right-content.ytmusic-nav-bar {
          padding-right: 132px !important;
        }
        #rusttube-win-controls {
          position: fixed;
          top: 0;
          right: 0;
          height: 36px;
          display: flex;
          align-items: stretch;
          z-index: 2147483647;
          user-select: none;
          -webkit-user-select: none;
        }
        #rusttube-win-controls button {
          width: 42px;
          height: 36px;
          border: none;
          margin: 0;
          padding: 0;
          background: transparent;
          color: #aaaaaa;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          outline: none;
          transition: background-color 0.12s ease, color 0.12s ease;
        }
        #rusttube-win-controls button:hover {
          background-color: rgba(255, 255, 255, 0.08);
          color: #ffffff;
        }
        #rusttube-win-controls #rusttube-btn-close:hover {
          background-color: #da373c;
          color: #ffffff;
        }
        ::-webkit-scrollbar { width: 8px; height: 8px; }
        ::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.16); border-radius: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
      `;
      (document.head || document.documentElement).appendChild(baseStyle);
    }

    invoke('get_custom_css').then((css) => {
      if (typeof css === 'string' && css.trim().length > 0 && !document.getElementById('rusttube-custom-css')) {
        const customStyle = document.createElement('style');
        customStyle.id = 'rusttube-custom-css';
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

    if (document.body) {
      new MutationObserver(() => {
        if (!document.getElementById('rusttube-win-controls')) mountWindowControls();
      }).observe(document.documentElement, { childList: true, subtree: false });
    }

    const titleEl = document.querySelector('title');
    if (titleEl) {
      new MutationObserver(syncTitle).observe(titleEl, { childList: true, characterData: true, subtree: true });
    }
    setInterval(syncTitle, 3000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', onReady, { once: true });
  } else {
    onReady();
  }
})();

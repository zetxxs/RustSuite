(function () {
  if (window.__RUSTIFY_INIT__) return;
  window.__RUSTIFY_INIT__ = true;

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

  class RustifyNotification extends EventTarget {
    static get permission() { return 'granted'; }
    static requestPermission(cb) {
      if (typeof cb === 'function') { try { cb('granted'); } catch (_) {} }
      return Promise.resolve('granted');
    }
    constructor(title, options = {}) {
      super();
      this.title = String(title || 'Spotify');
      this.body = String(options.body || '');
      invoke('notify_app', { title: this.title, body: this.body });
    }
    close() {}
  }

  try {
    Object.defineProperty(window, 'Notification', {
      value: RustifyNotification,
      configurable: true,
      writable: true
    });
  } catch (_) {
    window.Notification = RustifyNotification;
  }

  window.__rustify_play_pause = function () {
    const btn = document.querySelector('[data-testid="control-button-playpause"]');
    if (btn) btn.click();
  };

  window.__rustify_next = function () {
    const btn = document.querySelector('[data-testid="control-button-skip-forward"]');
    if (btn) btn.click();
  };

  window.__rustify_prev = function () {
    const btn = document.querySelector('[data-testid="control-button-skip-back"]');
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

  function svgEl(tag, attrs) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    return el;
  }

  function makeSvgIcon(kind) {
    const svg = svgEl('svg', { width: '11', height: '11', viewBox: '0 0 10 10', fill: 'none' });
    if (kind === 'menu') {
      svg.appendChild(svgEl('circle', { cx: '2', cy: '5', r: '1', fill: 'currentColor' }));
      svg.appendChild(svgEl('circle', { cx: '5', cy: '5', r: '1', fill: 'currentColor' }));
      svg.appendChild(svgEl('circle', { cx: '8', cy: '5', r: '1', fill: 'currentColor' }));
    } else if (kind === 'min') {
      svg.appendChild(svgEl('path', { d: 'M1 5H9', stroke: 'currentColor', 'stroke-width': '1.2' }));
    } else if (kind === 'max') {
      svg.appendChild(svgEl('rect', { x: '1', y: '1', width: '8', height: '8', stroke: 'currentColor', 'stroke-width': '1.1' }));
    } else if (kind === 'restore') {
      svg.appendChild(svgEl('path', { d: 'M2.5 2.5V1H9V7.5H7.5', stroke: 'currentColor', 'stroke-width': '1.1' }));
      svg.appendChild(svgEl('rect', { x: '1', y: '2.5', width: '6.5', height: '6.5', stroke: 'currentColor', 'stroke-width': '1.1' }));
    } else if (kind === 'close') {
      svg.appendChild(svgEl('path', { d: 'M1.5 1.5L8.5 8.5M8.5 1.5L1.5 8.5', stroke: 'currentColor', 'stroke-width': '1.2', 'stroke-linecap': 'round' }));
    }
    return svg;
  }

  function updateMaximizeIcon(isMax) {
    const btn = document.getElementById('rustify-btn-max');
    if (btn) {
      btn.replaceChildren(makeSvgIcon(isMax ? 'restore' : 'max'));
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
        '#rustify-win-controls, #rustify-quick-menu, button, a, input, textarea, select, [role="button"], [role="menuitem"], [contenteditable="true"]'
      )
    );
  }

  function makeMenuItem(label, shortcut, onClick, isDanger) {
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'rustsuite-menu-item' + (isDanger ? ' danger' : '');
    const left = document.createElement('span');
    left.textContent = label;
    item.appendChild(left);
    if (shortcut) {
      const right = document.createElement('span');
      right.className = 'rustsuite-menu-hint';
      right.textContent = shortcut;
      item.appendChild(right);
    }
    item.addEventListener('click', (e) => {
      e.stopPropagation();
      closeQuickMenu();
      onClick();
    });
    return item;
  }

  function makeSep() {
    const sep = document.createElement('div');
    sep.className = 'rustsuite-menu-sep';
    return sep;
  }

  function closeQuickMenu() {
    const m = document.getElementById('rustify-quick-menu');
    if (m) m.style.display = 'none';
  }

  function toggleQuickMenu() {
    const menu = document.getElementById('rustify-quick-menu');
    if (!menu) return;
    if (menu.style.display === 'flex') {
      menu.style.display = 'none';
      return;
    }
    const autoBtn = document.getElementById('rustify-auto-btn');
    if (autoBtn) {
      invoke('is_autostart_enabled').then((enabled) => {
        const span = autoBtn.querySelector('span');
        if (span) span.textContent = (enabled ? '✓ ' : '') + 'Iniciar con Windows';
      });
    }
    menu.style.display = 'flex';
  }

  function mountWindowControls() {
    const root = document.documentElement;
    if (!root) return;

    if (!document.getElementById('rustify-win-controls')) {
      const bar = document.createElement('div');
      bar.id = 'rustify-win-controls';

      const btnMenu = document.createElement('button');
      btnMenu.id = 'rustify-btn-menu';
      btnMenu.type = 'button';
      btnMenu.title = 'Menú Rustify';
      btnMenu.setAttribute('aria-label', 'Menú Rustify');
      btnMenu.appendChild(makeSvgIcon('menu'));
      btnMenu.addEventListener('click', (e) => { e.stopPropagation(); toggleQuickMenu(); });

      const btnMin = document.createElement('button');
      btnMin.id = 'rustify-btn-min';
      btnMin.type = 'button';
      btnMin.title = 'Minimizar';
      btnMin.setAttribute('aria-label', 'Minimizar');
      btnMin.appendChild(makeSvgIcon('min'));
      btnMin.addEventListener('click', (e) => { e.stopPropagation(); closeQuickMenu(); invoke('win_minimize'); });

      const btnMax = document.createElement('button');
      btnMax.id = 'rustify-btn-max';
      btnMax.type = 'button';
      btnMax.title = 'Maximizar';
      btnMax.setAttribute('aria-label', 'Maximizar');
      btnMax.appendChild(makeSvgIcon('max'));
      btnMax.addEventListener('click', (e) => {
        e.stopPropagation();
        closeQuickMenu();
        invoke('win_toggle_maximize').then((isMax) => {
          if (typeof isMax === 'boolean') updateMaximizeIcon(isMax);
        });
      });

      const btnClose = document.createElement('button');
      btnClose.id = 'rustify-btn-close';
      btnClose.type = 'button';
      btnClose.title = 'Ocultar a la bandeja (usa ••• para salir)';
      btnClose.setAttribute('aria-label', 'Cerrar');
      btnClose.appendChild(makeSvgIcon('close'));
      btnClose.addEventListener('click', (e) => { e.stopPropagation(); closeQuickMenu(); invoke('win_close'); });

      bar.appendChild(btnMenu);
      bar.appendChild(btnMin);
      bar.appendChild(btnMax);
      bar.appendChild(btnClose);
      root.appendChild(bar);
      syncMaximizeState();
    }

    if (!document.getElementById('rustify-quick-menu')) {
      const menu = document.createElement('div');
      menu.id = 'rustify-quick-menu';
      menu.style.display = 'none';

      const header = document.createElement('div');
      header.className = 'rustsuite-menu-head';
      header.textContent = 'Rustify v1.1.0';
      menu.appendChild(header);

      menu.appendChild(makeMenuItem('Reproducir / Pausar', 'Ctrl+Alt+Espacio', () => window.__rustify_play_pause?.()));
      menu.appendChild(makeMenuItem('Siguiente canción', 'Ctrl+Alt+→', () => window.__rustify_next?.()));
      menu.appendChild(makeMenuItem('Canción anterior', 'Ctrl+Alt+←', () => window.__rustify_prev?.()));
      menu.appendChild(makeSep());

      const autoBtn = makeMenuItem('✓ Iniciar con Windows', '', () => invoke('toggle_autostart'));
      autoBtn.id = 'rustify-auto-btn';
      menu.appendChild(autoBtn);

      menu.appendChild(makeMenuItem('Buscar actualizaciones', '', () => invoke('check_updates_now')));
      menu.appendChild(makeMenuItem('Recargar Spotify', '', () => window.location.reload()));
      menu.appendChild(makeMenuItem('Abrir carpeta CSS', '', () => invoke('open_config_dir')));
      menu.appendChild(makeSep());
      menu.appendChild(makeMenuItem('Salir completamente', '', () => invoke('app_quit'), true));

      root.appendChild(menu);
    }
  }

  function setupTopDragArea() {
    if (window.__RUSTIFY_DRAG_BOUND__) return;
    window.__RUSTIFY_DRAG_BOUND__ = true;

    document.addEventListener('mousedown', (e) => {
      if (!e.target || !e.target.closest('#rustify-quick-menu, #rustify-btn-menu')) closeQuickMenu();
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
    const targetParent = document.head || document.documentElement;
    if (targetParent && !document.getElementById('rustify-base-css')) {
      const baseStyle = document.createElement('style');
      baseStyle.id = 'rustify-base-css';
      baseStyle.textContent = `
        a[href="/download"], [data-testid="upgrade-button"] { display: none !important; }
        [data-testid="global-nav-bar"], header[data-testid="topbar"] { padding-right: 164px !important; }
        #rustify-win-controls {
          position: fixed; top: 0; right: 0; height: 34px;
          display: flex; align-items: stretch; z-index: 2147483647;
          background: rgba(18, 18, 18, 0.82);
          backdrop-filter: blur(8px);
          border-bottom-left-radius: 8px;
          border-left: 1px solid rgba(255,255,255,0.08);
          border-bottom: 1px solid rgba(255,255,255,0.08);
          user-select: none; -webkit-user-select: none;
        }
        #rustify-win-controls button {
          width: 38px; height: 34px; border: none; margin: 0; padding: 0;
          background: transparent; color: #c9cdd3;
          display: inline-flex; align-items: center; justify-content: center;
          cursor: pointer; outline: none;
          transition: background-color 0.12s ease, color 0.12s ease;
        }
        #rustify-win-controls button:hover { background-color: rgba(255,255,255,0.1); color: #ffffff; }
        #rustify-win-controls #rustify-btn-close:hover { background-color: #da373c; color: #ffffff; }
        #rustify-quick-menu {
          position: fixed; top: 40px; right: 8px; width: 266px;
          padding: 8px; border-radius: 12px; z-index: 2147483647;
          background: #161716; color: #e5e7eb;
          border: 1px solid rgba(255,255,255,0.12);
          box-shadow: 0 18px 44px rgba(0,0,0,0.65);
          flex-direction: column; gap: 2px;
          font-family: "Segoe UI", system-ui, sans-serif;
        }
        .rustsuite-menu-head {
          padding: 6px 10px; font-size: 11px; font-weight: 700;
          letter-spacing: 0.06em; text-transform: uppercase; color: #4ee481;
        }
        .rustsuite-menu-item {
          width: 100%; border: none; border-radius: 7px; padding: 7px 10px;
          background: transparent; color: #e5e5e5; font-size: 12.5px;
          display: flex; align-items: center; justify-content: space-between;
          cursor: pointer; text-align: left;
        }
        .rustsuite-menu-item:hover { background: #1db954; color: #05210e; font-weight: 600; }
        .rustsuite-menu-item.danger { color: #f38688; }
        .rustsuite-menu-item.danger:hover { background: #da373c; color: #ffffff; font-weight: 400; }
        .rustsuite-menu-hint { font-size: 11px; opacity: 0.72; }
        .rustsuite-menu-sep { height: 1px; background: rgba(255,255,255,0.08); margin: 4px 6px; }
        ::-webkit-scrollbar { width: 8px; height: 8px; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.16); border-radius: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
      `;
      targetParent.appendChild(baseStyle);
    }

    if (targetParent && !document.getElementById('rustify-custom-css')) {
      invoke('get_custom_css').then((css) => {
        if (typeof css === 'string' && css.trim().length > 0 && !document.getElementById('rustify-custom-css')) {
          const customStyle = document.createElement('style');
          customStyle.id = 'rustify-custom-css';
          customStyle.textContent = css;
          (document.head || document.documentElement).appendChild(customStyle);
        }
      });
    }
  }

  function ensureMounted() {
    injectStyles();
    mountWindowControls();
    setupTopDragArea();
    syncTitle();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ensureMounted, { once: true });
  } else {
    ensureMounted();
  }
  setInterval(ensureMounted, 1500);
})();

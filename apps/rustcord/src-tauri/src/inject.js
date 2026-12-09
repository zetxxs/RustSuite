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

  const isGoogleAuthPage =
    /(^|\.)(accounts|myaccount|consent|gds)\.google(\.[a-z]{2,3}){1,2}$/i.test(location.hostname) ||
    location.hostname === 'accounts.youtube.com';

  // Independent per-app volume & mute control layered cleanly over HTMLMediaElement
  const nativeVolDesc = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'volume');
  const nativeMuteDesc = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'muted');
  const origMediaPlay = HTMLMediaElement.prototype.play;
  const trackedMedia = new Set();
  const trackedAudioContexts = new Set();
  let appVolume = 1.0;
  let appMuted = false;
  let appOutputId = '';
  let audioSaveTimer = null;
  let deviceChangeBound = false;

  if (!isGoogleAuthPage) {
    try {
      const OrigAC = window.AudioContext || window.webkitAudioContext;
      if (typeof OrigAC === 'function' && OrigAC.prototype && typeof OrigAC.prototype.setSinkId === 'function') {
        const WrappedAC = function (...args) {
          const ctx = new OrigAC(...args);
          trackedAudioContexts.add(ctx);
          if (appOutputId) {
            ctx.setSinkId(appOutputId).then(() => { ctx.__rsSinkId = appOutputId; }).catch(() => {});
          }
          return ctx;
        };
        WrappedAC.prototype = OrigAC.prototype;
        Object.setPrototypeOf(WrappedAC, OrigAC);
        if (window.AudioContext) window.AudioContext = WrappedAC;
        if (window.webkitAudioContext) window.webkitAudioContext = WrappedAC;
      }
    } catch (_) {}
  }

  function clampVol(v) {
    const n = Number(v);
    if (!Number.isFinite(n)) return 1.0;
    return Math.min(1.0, Math.max(0.0, n));
  }

  function applyAudioToElement(el) {
    if (isGoogleAuthPage || !el) return;
    trackedMedia.add(el);
    try {
      if (nativeVolDesc && nativeVolDesc.get && nativeVolDesc.set) {
        if (el.__rsSiteVol === undefined) {
          el.__rsSiteVol = clampVol(nativeVolDesc.get.call(el));
        }
        nativeVolDesc.set.call(el, clampVol(el.__rsSiteVol * appVolume));
      }
      if (nativeMuteDesc && nativeMuteDesc.get && nativeMuteDesc.set) {
        if (el.__rsSiteMuted === undefined) {
          el.__rsSiteMuted = Boolean(nativeMuteDesc.get.call(el));
        }
        nativeMuteDesc.set.call(el, appMuted || el.__rsSiteMuted);
      }
      if (typeof el.setSinkId === 'function') {
        const targetSink = appOutputId || '';
        if (el.__rsSinkId !== targetSink) {
          el.setSinkId(targetSink).then(() => { el.__rsSinkId = targetSink; }).catch(() => {});
        }
      }
    } catch (_) {}
  }

  function applyAudioToAll() {
    if (isGoogleAuthPage) return;
    document.querySelectorAll('audio, video').forEach((el) => applyAudioToElement(el));
    trackedMedia.forEach((el) => {
      if (!el.isConnected && el.paused) {
        trackedMedia.delete(el);
      } else {
        applyAudioToElement(el);
      }
    });
    const targetSink = appOutputId || '';
    trackedAudioContexts.forEach((ctx) => {
      if (!ctx || ctx.state === 'closed') {
        trackedAudioContexts.delete(ctx);
      } else if (typeof ctx.setSinkId === 'function' && ctx.__rsSinkId !== targetSink) {
        ctx.setSinkId(targetSink).then(() => { ctx.__rsSinkId = targetSink; }).catch(() => {});
      }
    });
  }

  if (!isGoogleAuthPage) {
    try {
      if (nativeVolDesc && nativeVolDesc.get && nativeVolDesc.set) {
        Object.defineProperty(HTMLMediaElement.prototype, 'volume', {
          configurable: true,
          get() {
            return this.__rsSiteVol !== undefined ? this.__rsSiteVol : nativeVolDesc.get.call(this);
          },
          set(val) {
            const v = clampVol(val);
            this.__rsSiteVol = v;
            trackedMedia.add(this);
            nativeVolDesc.set.call(this, clampVol(v * appVolume));
          }
        });
      }
      if (nativeMuteDesc && nativeMuteDesc.get && nativeMuteDesc.set) {
        Object.defineProperty(HTMLMediaElement.prototype, 'muted', {
          configurable: true,
          get() {
            return this.__rsSiteMuted !== undefined ? this.__rsSiteMuted : nativeMuteDesc.get.call(this);
          },
          set(val) {
            const m = Boolean(val);
            this.__rsSiteMuted = m;
            trackedMedia.add(this);
            nativeMuteDesc.set.call(this, appMuted || m);
          }
        });
      }
      if (typeof origMediaPlay === 'function') {
        HTMLMediaElement.prototype.play = function () {
          applyAudioToElement(this);
          return origMediaPlay.apply(this, arguments);
        };
      }
    } catch (_) {}

    document.addEventListener('play', (e) => {
      if (e.target && (e.target.tagName === 'AUDIO' || e.target.tagName === 'VIDEO')) {
        applyAudioToElement(e.target);
      }
    }, true);

    document.addEventListener('loadedmetadata', (e) => {
      if (e.target && (e.target.tagName === 'AUDIO' || e.target.tagName === 'VIDEO')) {
        applyAudioToElement(e.target);
      }
    }, true);
  }

  function saveAudioSettingsDebounced() {
    clearTimeout(audioSaveTimer);
    audioSaveTimer = setTimeout(() => {
      invoke('set_audio_settings', { volume: appVolume, muted: appMuted, audioOutputId: appOutputId });
    }, 150);
  }

  function refreshOutputDevices() {
    const sel = document.getElementById('rustcord-audio-output');
    const unlockBtn = document.getElementById('rustcord-output-unlock');
    if (!sel || !navigator.mediaDevices || typeof navigator.mediaDevices.enumerateDevices !== 'function') {
      if (sel) {
        sel.replaceChildren();
        const opt = document.createElement('option');
        opt.value = '';
        opt.textContent = 'Salida: Predeterminada';
        sel.appendChild(opt);
      }
      if (unlockBtn) unlockBtn.style.display = 'none';
      return;
    }
    if (!deviceChangeBound) {
      deviceChangeBound = true;
      try { navigator.mediaDevices.addEventListener('devicechange', refreshOutputDevices); } catch (_) {}
    }
    navigator.mediaDevices.enumerateDevices().then((devices) => {
      const outputs = devices.filter((d) => d.kind === 'audiooutput');
      const realOutputs = outputs.filter((d) => d.deviceId && d.deviceId !== 'default');
      const needsUnlock = realOutputs.length === 0 || realOutputs.some((d) => !d.label);
      sel.replaceChildren();
      const defOpt = document.createElement('option');
      defOpt.value = '';
      defOpt.textContent = 'Salida: Predeterminado del sistema';
      sel.appendChild(defOpt);
      let idx = 1;
      let foundSaved = appOutputId === '';
      realOutputs.forEach((d) => {
        const opt = document.createElement('option');
        opt.value = d.deviceId;
        opt.textContent = d.label || (d.deviceId === 'communications' ? 'Dispositivo de comunicaciones' : 'Dispositivo de audio ' + idx++);
        if (d.deviceId === appOutputId) foundSaved = true;
        sel.appendChild(opt);
      });
      if (!foundSaved && appOutputId) {
        const savedOpt = document.createElement('option');
        savedOpt.value = appOutputId;
        savedOpt.textContent = 'Dispositivo guardado';
        sel.appendChild(savedOpt);
      }
      sel.value = appOutputId || '';
      if (unlockBtn) unlockBtn.style.display = needsUnlock ? 'inline-flex' : 'none';
      if (needsUnlock && !window.__rsAutoUnlocked && navigator.permissions && navigator.permissions.query) {
        navigator.permissions.query({ name: 'microphone' }).then((st) => {
          if (st && st.state === 'granted' && !window.__rsAutoUnlocked) {
            window.__rsAutoUnlocked = true;
            navigator.mediaDevices.getUserMedia({ audio: true }).then((stream) => {
              stream.getTracks().forEach((t) => t.stop());
              refreshOutputDevices();
            }).catch(() => {});
          }
        }).catch(() => {});
      }
    }).catch(() => {});
  }

  function syncAudioUi() {
    const slider = document.getElementById('rustcord-audio-slider');
    const valEl = document.getElementById('rustcord-audio-val');
    const muteBtn = document.getElementById('rustcord-audio-mute');
    const pct = Math.round(appVolume * 100);
    if (slider) slider.value = String(pct);
    if (valEl) valEl.textContent = appMuted ? 'Silencio' : pct + '%';
    if (muteBtn) {
      muteBtn.replaceChildren(makeSvgIcon(appMuted || pct === 0 ? 'muted' : 'vol'));
      muteBtn.title = appMuted ? 'Activar sonido de RustCord' : 'Silenciar RustCord';
      muteBtn.setAttribute('aria-label', muteBtn.title);
    }
  }

  invoke('get_audio_settings').then((cfg) => {
    if (cfg && typeof cfg.volume === 'number') {
      appVolume = clampVol(cfg.volume);
      appMuted = Boolean(cfg.muted);
      appOutputId = typeof cfg.audio_output_id === 'string' ? cfg.audio_output_id : '';
      applyAudioToAll();
      syncAudioUi();
      refreshOutputDevices();
    }
  });

  class RustCordNotification extends EventTarget {
    static get permission() { return 'granted'; }
    static requestPermission(cb) {
      if (typeof cb === 'function') { try { cb('granted'); } catch (_) {} }
      return Promise.resolve('granted');
    }
    constructor(title, options = {}) {
      super();
      this.title = String(title || 'Discord');
      this.body = String(options.body || '');
      invoke('notify_discord', { title: this.title, body: this.body });
    }
    close() {}
  }

  if (!isGoogleAuthPage) {
    try {
      Object.defineProperty(window, 'Notification', {
        value: RustCordNotification,
        configurable: true,
        writable: true
      });
    } catch (_) {
      window.Notification = RustCordNotification;
    }
  }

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
      if (includeTerms.some((inc) => label.includes(inc))) return btn;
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
    } else if (kind === 'vol') {
      svg.appendChild(svgEl('path', { d: 'M1.5 3.6H3.4L5.8 1.6V8.4L3.4 6.4H1.5V3.6Z', fill: 'currentColor' }));
      svg.appendChild(svgEl('path', { d: 'M7 3.1C7.8 3.7 8.2 4.3 8.2 5C8.2 5.7 7.8 6.3 7 6.9', stroke: 'currentColor', 'stroke-width': '1.15', 'stroke-linecap': 'round' }));
    } else if (kind === 'muted') {
      svg.appendChild(svgEl('path', { d: 'M1.5 3.6H3.4L5.8 1.6V8.4L3.4 6.4H1.5V3.6Z', fill: 'currentColor' }));
      svg.appendChild(svgEl('path', { d: 'M6.8 3.4L9 6.6M9 3.4L6.8 6.6', stroke: '#f38688', 'stroke-width': '1.2', 'stroke-linecap': 'round' }));
    }
    return svg;
  }

  function updateMaximizeIcon(isMax) {
    const btn = document.getElementById('rustcord-btn-max');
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
        '#rustcord-win-controls, #rustcord-quick-menu, button, a, input, textarea, select, [role="button"], [role="menuitem"], [contenteditable="true"]'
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

  let clearArmed = false;
  let clearArmTimer = null;

  function resetClearConfirm() {
    clearArmed = false;
    clearTimeout(clearArmTimer);
    const btn = document.getElementById('rustcord-clear-cache-btn');
    if (btn) {
      btn.classList.remove('danger');
      const span = btn.querySelector('span');
      if (span) span.textContent = 'Borrar caché y cambiar cuenta';
    }
  }

  function closeQuickMenu() {
    resetClearConfirm();
    const m = document.getElementById('rustcord-quick-menu');
    if (m) m.style.display = 'none';
  }

  function toggleQuickMenu() {
    let menu = document.getElementById('rustcord-quick-menu');
    if (!menu) return;
    const isOpen = menu.style.display === 'flex';
    if (isOpen) {
      menu.style.display = 'none';
      return;
    }
    const autoBtn = document.getElementById('rustcord-auto-btn');
    if (autoBtn) {
      invoke('is_autostart_enabled').then((enabled) => {
        const span = autoBtn.querySelector('span');
        if (span) span.textContent = (enabled ? '✓ ' : '') + 'Iniciar con Windows';
      });
    }
    syncAudioUi();
    refreshOutputDevices();
    menu.style.display = 'flex';
  }

  function mountWindowControls() {
    const root = document.documentElement;
    if (!root) return;

    if (!document.getElementById('rustcord-win-controls')) {
      const bar = document.createElement('div');
      bar.id = 'rustcord-win-controls';

      const btnMenu = document.createElement('button');
      btnMenu.id = 'rustcord-btn-menu';
      btnMenu.type = 'button';
      btnMenu.title = 'Menú RustCord';
      btnMenu.setAttribute('aria-label', 'Menú RustCord');
      btnMenu.appendChild(makeSvgIcon('menu'));
      btnMenu.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleQuickMenu();
      });

      const btnMin = document.createElement('button');
      btnMin.id = 'rustcord-btn-min';
      btnMin.type = 'button';
      btnMin.title = 'Minimizar';
      btnMin.setAttribute('aria-label', 'Minimizar');
      btnMin.appendChild(makeSvgIcon('min'));
      btnMin.addEventListener('click', (e) => {
        e.stopPropagation();
        closeQuickMenu();
        invoke('win_minimize');
      });

      const btnMax = document.createElement('button');
      btnMax.id = 'rustcord-btn-max';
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
      btnClose.id = 'rustcord-btn-close';
      btnClose.type = 'button';
      btnClose.title = 'Ocultar a la bandeja (usa el menú ••• para salir)';
      btnClose.setAttribute('aria-label', 'Cerrar');
      btnClose.appendChild(makeSvgIcon('close'));
      btnClose.addEventListener('click', (e) => {
        e.stopPropagation();
        closeQuickMenu();
        invoke('win_close');
      });

      bar.appendChild(btnMenu);
      bar.appendChild(btnMin);
      bar.appendChild(btnMax);
      bar.appendChild(btnClose);
      root.appendChild(bar);
      syncMaximizeState();
    }

    if (!document.getElementById('rustcord-quick-menu')) {
      const menu = document.createElement('div');
      menu.id = 'rustcord-quick-menu';
      menu.style.display = 'none';

      const header = document.createElement('div');
      header.className = 'rustsuite-menu-head';
      header.textContent = 'RustCord v2.1.1';
      menu.appendChild(header);

      const audioRow = document.createElement('div');
      audioRow.className = 'rustsuite-audio-row';
      audioRow.addEventListener('click', (e) => e.stopPropagation());

      const muteBtn = document.createElement('button');
      muteBtn.id = 'rustcord-audio-mute';
      muteBtn.type = 'button';
      muteBtn.className = 'rustsuite-audio-mute';
      muteBtn.appendChild(makeSvgIcon('vol'));
      muteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        appMuted = !appMuted;
        applyAudioToAll();
        syncAudioUi();
        saveAudioSettingsDebounced();
      });

      const slider = document.createElement('input');
      slider.id = 'rustcord-audio-slider';
      slider.type = 'range';
      slider.min = '0';
      slider.max = '100';
      slider.step = '1';
      slider.value = String(Math.round(appVolume * 100));
      slider.className = 'rustsuite-audio-slider';
      slider.addEventListener('input', (e) => {
        e.stopPropagation();
        appVolume = clampVol(Number(slider.value) / 100);
        if (appVolume > 0 && appMuted) appMuted = false;
        applyAudioToAll();
        syncAudioUi();
        saveAudioSettingsDebounced();
      });

      const valEl = document.createElement('span');
      valEl.id = 'rustcord-audio-val';
      valEl.className = 'rustsuite-audio-val';
      valEl.textContent = Math.round(appVolume * 100) + '%';

      audioRow.appendChild(muteBtn);
      audioRow.appendChild(slider);
      audioRow.appendChild(valEl);
      menu.appendChild(audioRow);
      syncAudioUi();

      const outputRow = document.createElement('div');
      outputRow.className = 'rustsuite-output-row';
      outputRow.addEventListener('click', (e) => e.stopPropagation());

      const outputSelect = document.createElement('select');
      outputSelect.id = 'rustcord-audio-output';
      outputSelect.className = 'rustsuite-output-select';
      outputSelect.title = 'Elegir dispositivo de salida de audio';
      outputSelect.addEventListener('change', (e) => {
        e.stopPropagation();
        appOutputId = outputSelect.value || '';
        applyAudioToAll();
        saveAudioSettingsDebounced();
      });

      const unlockBtn = document.createElement('button');
      unlockBtn.id = 'rustcord-output-unlock';
      unlockBtn.type = 'button';
      unlockBtn.className = 'rustsuite-output-unlock';
      unlockBtn.textContent = 'Detectar';
      unlockBtn.title = 'Detectar dispositivos de salida de audio';
      unlockBtn.style.display = 'none';
      unlockBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === 'function') {
          navigator.mediaDevices.getUserMedia({ audio: true }).then((stream) => {
            stream.getTracks().forEach((t) => t.stop());
            refreshOutputDevices();
          }).catch(() => {
            invoke('reset_permissions');
          });
        }
      });

      outputRow.appendChild(outputSelect);
      outputRow.appendChild(unlockBtn);
      menu.appendChild(outputRow);
      refreshOutputDevices();
      menu.appendChild(makeSep());

      menu.appendChild(makeMenuItem('Silenciar micrófono', 'Ctrl+Shift+M', () => window.__rustcord_toggle_mute?.()));
      menu.appendChild(makeMenuItem('Ensordecer', 'Ctrl+Shift+D', () => window.__rustcord_toggle_deafen?.()));
      menu.appendChild(makeSep());

      const autoBtn = makeMenuItem('✓ Iniciar con Windows', '', () => {
        invoke('toggle_autostart');
      });
      autoBtn.id = 'rustcord-auto-btn';
      menu.appendChild(autoBtn);

      menu.appendChild(makeMenuItem('Buscar actualizaciones', '', () => invoke('check_updates_now')));
      menu.appendChild(makeMenuItem('Recargar Discord', '', () => window.location.reload()));
      menu.appendChild(makeMenuItem('Abrir carpeta CSS', '', () => invoke('open_config_dir')));
      menu.appendChild(makeMenuItem('Mezclador de volumen (Windows)', '', () => invoke('open_volume_mixer')));
      menu.appendChild(makeMenuItem('Activar permisos (Micrófono / Cámara)', '', () => invoke('reset_permissions')));

      const clearBtn = document.createElement('button');
      clearBtn.id = 'rustcord-clear-cache-btn';
      clearBtn.type = 'button';
      clearBtn.className = 'rustsuite-menu-item';
      const clearSpan = document.createElement('span');
      clearSpan.textContent = 'Borrar caché y cambiar cuenta';
      clearBtn.appendChild(clearSpan);
      clearBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!clearArmed) {
          clearArmed = true;
          clearBtn.classList.add('danger');
          clearSpan.textContent = '¿Confirmar? Clic para borrar sesión';
          clearTimeout(clearArmTimer);
          clearArmTimer = setTimeout(resetClearConfirm, 5000);
          return;
        }
        resetClearConfirm();
        closeQuickMenu();
        invoke('clear_browsing_data');
      });
      menu.appendChild(clearBtn);

      menu.appendChild(makeSep());
      menu.appendChild(makeMenuItem('Salir completamente', '', () => invoke('app_quit'), true));

      root.appendChild(menu);
    }
  }

  function setupTopDragArea() {
    if (window.__RUSTCORD_DRAG_BOUND__) return;
    window.__RUSTCORD_DRAG_BOUND__ = true;

    document.addEventListener('mousedown', (e) => {
      if (!e.target || !e.target.closest('#rustcord-quick-menu, #rustcord-btn-menu')) {
        closeQuickMenu();
      }
      if (e.button !== 0 || e.clientY > 36 || isInteractiveTarget(e.target)) return;
      invoke('win_start_dragging');
    });

    document.addEventListener('dblclick', (e) => {
      if (e.button !== 0 || e.clientY > 36 || isInteractiveTarget(e.target)) return;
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
    if (targetParent && !document.getElementById('rustcord-base-css')) {
      const baseStyle = document.createElement('style');
      baseStyle.id = 'rustcord-base-css';
      baseStyle.textContent = `
        div[class*="notice_"] a[href*="/download"],
        div[class*="mobileAppBanner"] { display: none !important; }
        div[class*="bar_"] div[class*="trailing_"],
        div[class*="titleBar_"] { padding-right: 148px !important; }
        #rustcord-win-controls {
          position: fixed; top: 0; right: 0; height: 32px;
          display: flex; align-items: stretch; z-index: 2147483647;
          background: transparent;
          user-select: none; -webkit-user-select: none;
        }
        #rustcord-win-controls button {
          width: 36px; height: 32px; border: none; margin: 0; padding: 0;
          background: transparent; color: #b5bac1;
          display: inline-flex; align-items: center; justify-content: center;
          cursor: pointer; outline: none;
          transition: background-color 0.12s ease, color 0.12s ease;
        }
        #rustcord-win-controls button:hover { background-color: rgba(255,255,255,0.1); color: #ffffff; }
        #rustcord-win-controls #rustcord-btn-close:hover { background-color: #da373c; color: #ffffff; }
        #rustcord-quick-menu {
          position: fixed; top: 36px; right: 8px; width: 256px;
          padding: 8px; border-radius: 12px; z-index: 2147483647;
          background: #1a1b1e; color: #e5e7eb;
          border: 1px solid rgba(255,255,255,0.12);
          box-shadow: 0 18px 44px rgba(0,0,0,0.65);
          flex-direction: column; gap: 2px;
          font-family: "Segoe UI", system-ui, sans-serif;
        }
        .rustsuite-menu-head {
          padding: 6px 10px; font-size: 11px; font-weight: 700;
          letter-spacing: 0.06em; text-transform: uppercase; color: #949ef7;
        }
        .rustsuite-menu-item {
          width: 100%; border: none; border-radius: 7px; padding: 7px 10px;
          background: transparent; color: #dbdee1; font-size: 12.5px;
          display: flex; align-items: center; justify-content: space-between;
          cursor: pointer; text-align: left;
        }
        .rustsuite-menu-item:hover { background: #5865f2; color: #ffffff; }
        .rustsuite-menu-item.danger { color: #f38688; }
        .rustsuite-menu-item.danger:hover { background: #da373c; color: #ffffff; }
        .rustsuite-menu-hint { font-size: 11px; opacity: 0.72; }
        .rustsuite-menu-sep { height: 1px; background: rgba(255,255,255,0.08); margin: 4px 6px; }
        .rustsuite-audio-row {
          display: flex; align-items: center; gap: 8px; padding: 6px 8px;
          border-radius: 8px; background: rgba(255,255,255,0.04); margin: 2px 2px 4px;
        }
        .rustsuite-audio-mute {
          width: 26px; height: 26px; border: none; border-radius: 6px; padding: 0;
          background: rgba(255,255,255,0.08); color: #e5e7eb; cursor: pointer;
          display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;
        }
        .rustsuite-audio-mute:hover { background: #5865f2; color: #ffffff; }
        .rustsuite-audio-slider {
          flex: 1; min-width: 0; height: 4px; accent-color: #5865f2; cursor: pointer;
        }
        .rustsuite-audio-val {
          min-width: 44px; text-align: right; font-size: 11px; color: #b5bac1; font-variant-numeric: tabular-nums;
        }
        .rustsuite-output-row {
          display: flex; align-items: center; gap: 6px; padding: 4px 6px 6px; margin: 0 2px 2px;
        }
        .rustsuite-output-select {
          flex: 1; min-width: 0; height: 28px; border-radius: 6px; padding: 0 8px;
          background: rgba(255,255,255,0.07); color: #e5e7eb;
          border: 1px solid rgba(255,255,255,0.12); font-size: 11.5px; outline: none; cursor: pointer;
        }
        .rustsuite-output-select option { background: #1a1b1e; color: #e5e7eb; }
        .rustsuite-output-unlock {
          height: 28px; border: none; border-radius: 6px; padding: 0 8px;
          background: rgba(88,101,242,0.22); color: #e5e7eb; cursor: pointer;
          display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; font-size: 11px; font-weight: 600;
        }
        .rustsuite-output-unlock:hover { background: #5865f2; color: #ffffff; }
        ::-webkit-scrollbar { width: 8px; height: 8px; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.16); border-radius: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
      `;
      targetParent.appendChild(baseStyle);
    }

    if (targetParent && !document.getElementById('rustcord-custom-css')) {
      invoke('get_custom_css').then((css) => {
        if (typeof css === 'string' && css.trim().length > 0 && !document.getElementById('rustcord-custom-css')) {
          const customStyle = document.createElement('style');
          customStyle.id = 'rustcord-custom-css';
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
    applyAudioToAll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ensureMounted, { once: true });
  } else {
    ensureMounted();
  }
  setInterval(ensureMounted, 1500);
})();

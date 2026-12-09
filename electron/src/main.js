const fs = require('fs');
const path = require('path');
const { spawn, execFileSync } = require('child_process');
const {
  app,
  BrowserWindow,
  Tray,
  Menu,
  Notification,
  globalShortcut,
  ipcMain,
  shell,
  session,
  screen,
  components,
} = require('electron');
const { isInternalUrl, isPopupAllowed, isGoogleAuthHost } = require('./urls');
const updater = require('./updater');

const cfg = JSON.parse(fs.readFileSync(path.join(__dirname, 'app.config.json'), 'utf8'));
const injectSource = fs.readFileSync(path.join(__dirname, 'inject.js'), 'utf8');

const localAppData = process.env.LOCALAPPDATA || app.getPath('appData');
const installDir = path.join(localAppData, 'RustSuite', cfg.folder);
const profileDir = path.join(installDir, 'profile');
const configPath = path.join(installDir, 'config.json');
const customCssPath = path.join(installDir, 'custom.css');
const windowStatePath = path.join(installDir, 'window-state.json');

fs.mkdirSync(installDir, { recursive: true });
fs.mkdirSync(profileDir, { recursive: true });

app.setAppUserModelId(cfg.appUserModelId);
app.setPath('userData', profileDir);

// Memory & footprint tuning: keep per-app Chromium lean while preserving audio/DRM
app.commandLine.appendSwitch('js-flags', '--max-old-space-size=192');
app.commandLine.appendSwitch('renderer-process-limit', '2');
app.commandLine.appendSwitch('process-per-site');
app.commandLine.appendSwitch('disk-cache-size', String(64 * 1024 * 1024));
app.commandLine.appendSwitch('media-cache-size', String(32 * 1024 * 1024));
app.commandLine.appendSwitch(
  'disable-features',
  'MediaRouter,DialMediaRouteProvider,OptimizationHints,AutofillServerCommunication,Translate'
);
app.commandLine.appendSwitch('enable-features', 'QuickIntensiveWakeUpThrottlingAfterLoading');

// Remove Electron/<ver> and app tokens so Google sign-in sees standard Chromium UA matching Sec-CH-UA
app.userAgentFallback = app.userAgentFallback
  .replace(/\s*Electron\/[^\s]+/g, '')
  .replace(/\s*RustCord\/[^\s]+/gi, '')
  .replace(/\s*Rustify\/[^\s]+/gi, '')
  .replace(/\s*RustTube(?:\s*Music)?\/[^\s]+/gi, '');

function handleUninstallIfRequested() {
  if (!process.argv.includes('--uninstall')) return false;

  const runReg = 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run';
  const uninstReg = `HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\${cfg.uninstallKey}`;
  try { execFileSync('reg', ['delete', runReg, '/v', cfg.runKeyName, '/f'], { windowsHide: true }); } catch {}
  try { execFileSync('reg', ['delete', uninstReg, '/f'], { windowsHide: true }); } catch {}
  if (cfg.legacyUninstallKey) {
    try { execFileSync('reg', ['delete', runReg, '/v', cfg.legacyRunKeyName || cfg.legacyUninstallKey, '/f'], { windowsHide: true }); } catch {}
    try { execFileSync('reg', ['delete', `HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\${cfg.legacyUninstallKey}`, '/f'], { windowsHide: true }); } catch {}
  }

  const shortcutNames = [cfg.productName, ...(cfg.legacyShortcutNames || [])];
  if (process.env.APPDATA) {
    const startDir = path.join(process.env.APPDATA, 'Microsoft', 'Windows', 'Start Menu', 'Programs');
    for (const name of shortcutNames) {
      try { fs.unlinkSync(path.join(startDir, `${name}.lnk`)); } catch {}
    }
  }
  for (const envKey of ['USERPROFILE', 'OneDrive', 'OneDriveConsumer']) {
    if (process.env[envKey]) {
      const deskDir = path.join(process.env[envKey], 'Desktop');
      for (const name of shortcutNames) {
        try { fs.unlinkSync(path.join(deskDir, `${name}.lnk`)); } catch {}
      }
    }
  }

  const legacyDir = path.join(localAppData, cfg.legacyFolder || cfg.folder);
  const cmdStr = `ping 127.0.0.1 -n 3 >NUL & rmdir /S /Q "${installDir}" & rmdir /S /Q "${legacyDir}"`;
  try {
    const child = spawn('cmd.exe', ['/C', cmdStr], {
      detached: true,
      stdio: 'ignore',
      windowsHide: true,
    });
    child.unref();
  } catch {}

  app.exit(0);
  process.exit(0);
  return true;
}

if (handleUninstallIfRequested()) {
  // Process exits cleanly
}

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
  process.exit(0);
}

let mainWindow = null;
let tray = null;
let isQuitting = false;
let dragTimer = null;
let autostartMenuItem = null;

function readConfig() {
  const defaults = {
    autostart_initialized: false,
    auto_update: true,
    update_repo: updater.DEFAULT_UPDATE_REPO,
    volume: 1.0,
    muted: false,
  };
  try {
    const parsed = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    return {
      ...defaults,
      ...parsed,
      volume: Math.min(1.0, Math.max(0.0, Number(parsed.volume ?? 1.0))),
      muted: Boolean(parsed.muted),
    };
  } catch {
    return defaults;
  }
}

function writeConfig(next) {
  try {
    fs.writeFileSync(configPath, JSON.stringify(next, null, 2), 'utf8');
  } catch {}
}

function isAutostartEnabled() {
  try {
    const settings = app.getLoginItemSettings({
      path: process.execPath,
      args: ['--minimized'],
    });
    return Boolean(settings.openAtLogin);
  } catch {
    return false;
  }
}

function setAutostartEnabled(enable) {
  try {
    app.setLoginItemSettings({
      openAtLogin: Boolean(enable),
      path: process.execPath,
      args: ['--minimized'],
      name: cfg.runKeyName,
    });
    return true;
  } catch {
    return false;
  }
}

function ensureConfigFiles() {
  if (!fs.existsSync(customCssPath)) {
    try {
      fs.writeFileSync(
        customCssPath,
        `/* ${cfg.productName} - CSS Personalizado\n * Añade aquí tus reglas CSS y recarga la app desde el menú o bandeja.\n */\n`,
        'utf8'
      );
    } catch {}
  }

  const data = readConfig();
  if (!data.autostart_initialized) {
    setAutostartEnabled(true);
    data.autostart_initialized = true;
  } else if (isAutostartEnabled()) {
    setAutostartEnabled(true);
  }
  writeConfig(data);
  return data;
}

function loadWindowState() {
  try {
    const g = JSON.parse(fs.readFileSync(windowStatePath, 'utf8'));
    if (Number(g.width) >= 400 && Number(g.height) >= 300) {
      return {
        x: Math.round(Number(g.x)),
        y: Math.round(Number(g.y)),
        width: Math.round(Number(g.width)),
        height: Math.round(Number(g.height)),
        maximized: Boolean(g.maximized),
      };
    }
  } catch {}
  return null;
}

function saveWindowState() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  const maximized = mainWindow.isMaximized();
  const prev = loadWindowState() || { x: 100, y: 100, width: 1280, height: 800, maximized: false };
  prev.maximized = maximized;
  if (!maximized) {
    const b = mainWindow.getBounds();
    if (b.width >= 400 && b.height >= 300) {
      prev.x = b.x;
      prev.y = b.y;
      prev.width = b.width;
      prev.height = b.height;
    }
  }
  try {
    fs.writeFileSync(windowStatePath, JSON.stringify(prev, null, 2), 'utf8');
  } catch {}
}

function showAndFocusMain() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  if (mainWindow.isMinimized()) mainWindow.restore();
  mainWindow.show();
  mainWindow.focus();
}

function showNotification(title, body) {
  try {
    const n = new Notification({
      title: String(title || cfg.productName),
      body: String(body || ''),
      icon: path.join(__dirname, 'icon.ico'),
    });
    n.on('click', () => showAndFocusMain());
    n.show();
  } catch {}
}

function formatTrayTooltip(title) {
  const trimmed = String(title || '').trim();
  if (cfg.slug === 'rustcord') {
    const m = trimmed.match(/^\((\d+)\)/);
    if (m) return `RustCord — (${m[1]}) mensajes sin leer`;
    if (trimmed.startsWith('•')) return 'RustCord — Actividad sin leer';
    return 'RustCord';
  }
  const baseName = cfg.serviceName || cfg.productName;
  if (!trimmed || trimmed.toLowerCase() === baseName.toLowerCase()) {
    return cfg.productName;
  }
  return `${cfg.productName} — ${trimmed}`;
}

function stopWindowDrag() {
  if (dragTimer) {
    clearInterval(dragTimer);
    dragTimer = null;
  }
}

function startWindowDrag() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  stopWindowDrag();

  const cursor = screen.getCursorScreenPoint();
  if (mainWindow.isMaximized()) {
    mainWindow.unmaximize();
    const b = mainWindow.getBounds();
    mainWindow.setPosition(
      Math.round(cursor.x - b.width / 2),
      Math.max(0, Math.round(cursor.y - 16))
    );
  }
  const bounds = mainWindow.getBounds();
  const offsetX = cursor.x - bounds.x;
  const offsetY = cursor.y - bounds.y;
  const startedAt = Date.now();

  dragTimer = setInterval(() => {
    if (!mainWindow || mainWindow.isDestroyed() || Date.now() - startedAt > 30000) {
      stopWindowDrag();
      return;
    }
    const cur = screen.getCursorScreenPoint();
    mainWindow.setPosition(Math.round(cur.x - offsetX), Math.round(cur.y - offsetY));
  }, 10);
}

function isOriginPermitted(originUrl) {
  try {
    const u = new URL(String(originUrl));
    const origin = `${u.protocol}//${u.host}`.toLowerCase();
    if ((cfg.origins || []).some((o) => o.toLowerCase() === origin)) return true;
    return isGoogleAuthHost(u.hostname);
  } catch {
    return false;
  }
}

function configurePermissions() {
  const allowedPerms = new Set([
    'media',
    'mediaKeySystem',
    'notifications',
    'clipboard-read',
    'clipboard-sanitized-write',
    'fullscreen',
    'display-capture',
    'openExternal',
  ]);
  session.defaultSession.setPermissionRequestHandler((webContents, permission, callback, details) => {
    const origin = (details && (details.requestingUrl || details.securityOrigin)) || webContents.getURL();
    callback(allowedPerms.has(permission) && isOriginPermitted(origin));
  });
  session.defaultSession.setPermissionCheckHandler((_webContents, permission, requestingOrigin) => {
    return allowedPerms.has(permission) && isOriginPermitted(requestingOrigin);
  });
}

function openClassicVolumeMixer() {
  try {
    const child = spawn('sndvol.exe', [], {
      detached: true,
      stdio: 'ignore',
      windowsHide: false,
    });
    child.unref();
  } catch {}
}

function resetPermissionsAction() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  mainWindow.webContents.reload();
  showNotification(`${cfg.productName} — Permisos activados`, 'Micrófono, cámara y notificaciones habilitados.');
}

async function clearBrowsingDataAction() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  try {
    await session.defaultSession.clearStorageData();
    await session.defaultSession.clearCache();
  } catch {}
  mainWindow.loadURL(cfg.homeUrl);
  showNotification(`${cfg.productName} — Caché y sesión borradas`, 'Ya puedes iniciar sesión con otra cuenta.');
}

function setupTray(appCfg) {
  tray = new Tray(path.join(__dirname, 'tray.png'));
  tray.setToolTip(cfg.productName);

  const controlItems = (cfg.trayControls || []).map((ctrl) => ({
    label: ctrl.label,
    click: () => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.executeJavaScript(ctrl.js).catch(() => {});
      }
    },
  }));

  const template = [
    { label: `Abrir ${cfg.productName}`, click: () => showAndFocusMain() },
    { type: 'separator' },
    ...controlItems,
    { type: 'separator' },
    {
      id: 'autostart',
      label: 'Iniciar con Windows',
      type: 'checkbox',
      checked: isAutostartEnabled(),
      click: (item) => {
        const next = !isAutostartEnabled();
        if (setAutostartEnabled(next)) {
          item.checked = next;
        } else {
          item.checked = !next;
        }
      },
    },
    {
      label: 'Buscar actualizaciones',
      click: () =>
        updater.checkForUpdates({
          app,
          cfg,
          repo: readConfig().update_repo,
          notifyIfCurrent: true,
          notifyFn: showNotification,
        }),
    },
    {
      label: `Recargar ${cfg.serviceName || cfg.productName}`,
      click: () => {
        if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.reload();
      },
    },
    {
      label: 'Abrir carpeta de configuración (CSS)',
      click: () => shell.openPath(installDir),
    },
    {
      label: 'Mezclador de volumen (Windows)',
      click: () => openClassicVolumeMixer(),
    },
    {
      label: 'Activar permisos (Micrófono / Cámara)',
      click: () => {
        showAndFocusMain();
        resetPermissionsAction();
      },
    },
    {
      label: 'Borrar caché y cambiar cuenta',
      click: () => {
        showAndFocusMain();
        clearBrowsingDataAction();
      },
    },
    { type: 'separator' },
    {
      label: `Salir de ${cfg.productName}`,
      click: () => {
        isQuitting = true;
        saveWindowState();
        app.quit();
      },
    },
  ];

  const menu = Menu.buildFromTemplate(template);
  autostartMenuItem = menu.getMenuItemById('autostart');
  tray.setContextMenu(menu);

  tray.on('click', () => {
    if (!mainWindow || mainWindow.isDestroyed()) return;
    if (!mainWindow.isVisible() || mainWindow.isMinimized()) {
      showAndFocusMain();
    } else if (mainWindow.isFocused()) {
      mainWindow.hide();
    } else {
      mainWindow.focus();
    }
  });
}

function setupGlobalShortcuts() {
  for (const sc of cfg.shortcuts || []) {
    try {
      globalShortcut.register(sc.accelerator, () => {
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.webContents.executeJavaScript(sc.js).catch(() => {});
        }
      });
    } catch {}
  }
}

function setupIpc() {
  ipcMain.on('rs-inject-source', (event) => {
    event.returnValue = injectSource;
  });

  ipcMain.on('rs-drag-stop', () => {
    stopWindowDrag();
  });

  ipcMain.handle('rs', async (_event, cmd, args = {}) => {
    switch (cmd) {
      case 'notify_discord':
      case 'notify_app': {
        showNotification(args.title || cfg.serviceName || cfg.productName, args.body || '');
        if (mainWindow && !mainWindow.isDestroyed() && !mainWindow.isFocused()) {
          mainWindow.flashFrame(true);
        }
        return null;
      }
      case 'update_title_badge': {
        if (tray) tray.setToolTip(formatTrayTooltip(args.title));
        return null;
      }
      case 'get_custom_css': {
        try {
          return fs.readFileSync(customCssPath, 'utf8');
        } catch {
          return '';
        }
      }
      case 'win_minimize': {
        if (mainWindow && !mainWindow.isDestroyed()) mainWindow.minimize();
        return null;
      }
      case 'win_toggle_maximize': {
        if (!mainWindow || mainWindow.isDestroyed()) return false;
        if (mainWindow.isMaximized()) {
          mainWindow.unmaximize();
          return false;
        }
        mainWindow.maximize();
        return true;
      }
      case 'win_is_maximized': {
        return mainWindow && !mainWindow.isDestroyed() ? mainWindow.isMaximized() : false;
      }
      case 'win_close': {
        if (mainWindow && !mainWindow.isDestroyed()) {
          saveWindowState();
          mainWindow.hide();
        }
        return null;
      }
      case 'win_start_dragging': {
        startWindowDrag();
        return null;
      }
      case 'is_autostart_enabled': {
        return isAutostartEnabled();
      }
      case 'toggle_autostart': {
        const current = isAutostartEnabled();
        if (setAutostartEnabled(!current)) {
          if (autostartMenuItem) autostartMenuItem.checked = !current;
          return !current;
        }
        return current;
      }
      case 'check_updates_now': {
        updater.checkForUpdates({
          app,
          cfg,
          repo: readConfig().update_repo,
          notifyIfCurrent: true,
          notifyFn: showNotification,
        });
        return null;
      }
      case 'open_config_dir': {
        shell.openPath(installDir);
        return null;
      }
      case 'get_audio_settings': {
        const data = readConfig();
        return { volume: data.volume, muted: data.muted };
      }
      case 'set_audio_settings': {
        const data = readConfig();
        data.volume = Math.min(1.0, Math.max(0.0, Number(args.volume ?? 1.0)));
        data.muted = Boolean(args.muted);
        writeConfig(data);
        return null;
      }
      case 'open_volume_mixer': {
        openClassicVolumeMixer();
        return null;
      }
      case 'reset_permissions': {
        resetPermissionsAction();
        return null;
      }
      case 'clear_browsing_data': {
        await clearBrowsingDataAction();
        return null;
      }
      case 'app_quit': {
        isQuitting = true;
        saveWindowState();
        app.quit();
        return null;
      }
      default:
        return null;
    }
  });
}

app.on('second-instance', () => {
  showAndFocusMain();
});

app.on('before-quit', () => {
  isQuitting = true;
  saveWindowState();
});

app.on('will-quit', () => {
  stopWindowDrag();
  globalShortcut.unregisterAll();
});

app.whenReady().then(async () => {
  const appCfg = ensureConfigFiles();
  const needsWidevine = cfg.slug === 'rustify' || cfg.slug === 'rusttube';
  if (needsWidevine && components && typeof components.whenReady === 'function') {
    await Promise.race([
      components.whenReady().catch(() => {}),
      new Promise((resolve) => setTimeout(resolve, 15000)),
    ]);
  }

  configurePermissions();
  setupIpc();

  const startMinimized = process.argv.includes('--minimized');
  const saved = loadWindowState();
  const winOpts = {
    width: saved ? saved.width : 1280,
    height: saved ? saved.height : 800,
    minWidth: 800,
    minHeight: 560,
    frame: false,
    resizable: true,
    show: false,
    title: cfg.productName,
    backgroundColor: cfg.backgroundColor,
    icon: path.join(__dirname, 'icon.ico'),
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      backgroundThrottling: true,
      spellcheck: false,
    },
  };
  if (saved) {
    winOpts.x = saved.x;
    winOpts.y = saved.y;
  }

  mainWindow = new BrowserWindow(winOpts);

  let saveBoundsTimer = null;
  const scheduleSave = () => {
    clearTimeout(saveBoundsTimer);
    saveBoundsTimer = setTimeout(saveWindowState, 400);
  };
  mainWindow.on('move', scheduleSave);
  mainWindow.on('resize', scheduleSave);
  mainWindow.on('hide', saveWindowState);

  mainWindow.once('ready-to-show', () => {
    if (!startMinimized) {
      if (saved && saved.maximized) mainWindow.maximize();
      mainWindow.show();
    }
  });

  mainWindow.on('close', (e) => {
    if (!isQuitting) {
      e.preventDefault();
      saveWindowState();
      mainWindow.hide();
    }
  });

  mainWindow.on('page-title-updated', (_e, title) => {
    if (tray) tray.setToolTip(formatTrayTooltip(title));
  });

  mainWindow.webContents.on('will-navigate', (e, navUrl) => {
    if (!isInternalUrl(navUrl, cfg)) {
      e.preventDefault();
      if (/^https?:\/\//i.test(navUrl)) {
        shell.openExternal(navUrl);
      }
    }
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (isPopupAllowed(url, cfg)) {
      return { action: 'allow' };
    }
    if (/^https?:\/\//i.test(url)) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  setupTray(appCfg);
  setupGlobalShortcuts();

  if (appCfg.auto_update) {
    updater.spawnPeriodicUpdateChecker({
      app,
      cfg,
      getRepo: () => readConfig().update_repo,
      notifyFn: showNotification,
    });
  }

  mainWindow.loadURL(cfg.homeUrl);
});

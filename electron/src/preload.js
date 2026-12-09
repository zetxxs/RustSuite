const { contextBridge, ipcRenderer, webFrame } = require('electron');

contextBridge.exposeInMainWorld('__TAURI_INTERNALS__', {
  invoke: (cmd, args) => ipcRenderer.invoke('rs', cmd, args || {}),
});

try {
  const injectSource = ipcRenderer.sendSync('rs-inject-source');
  if (typeof injectSource === 'string' && injectSource.length > 0) {
    webFrame.executeJavaScript(injectSource);
  }
} catch (_) {}

window.addEventListener(
  'mouseup',
  () => {
    ipcRenderer.send('rs-drag-stop');
  },
  true
);

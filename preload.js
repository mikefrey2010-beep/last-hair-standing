// Kleine, sichere Brücke zwischen Spiel (HTML) und App-Fenster.
// Im Spiel als window.lhsApp verfügbar – im normalen Browser gibt es das nicht.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('lhsApp', {
  quit: () => ipcRenderer.send('lhs:quit'),
  setFullscreen: (on) => ipcRenderer.send('lhs:fullscreen', !!on),
  isFullscreen: () => ipcRenderer.sendSync('lhs:isFullscreen'),
  onFullscreen: (cb) => ipcRenderer.on('lhs:fullscreen-changed', (_e, on) => cb(!!on)),
  // Auto-Update: Zustand {s:'off'|'dev'|'checking'|'latest'|'downloading'|'ready'|'failed', ver, to}
  updateState: () => ipcRenderer.sendSync('lhs:updateState'),
  onUpdate: (cb) => ipcRenderer.on('lhs:update', (_e, st) => cb(st)),
  reload: () => ipcRenderer.send('lhs:reload'),
  appVersion: () => ipcRenderer.sendSync('lhs:appVersion'),
  // Spielstand zusätzlich als Datei (userData\save.json) – übersteht Abstürze und hartes Beenden
  saveAll: () => ipcRenderer.sendSync('lhs:saveAll'),            // {key: value} beim Start
  saveSet: (k, v) => ipcRenderer.send('lhs:saveSet', k, v),      // einen Wert setzen
  saveReplace: (obj) => ipcRenderer.sendSync('lhs:saveReplace', obj), // alles ersetzen (Import)
});

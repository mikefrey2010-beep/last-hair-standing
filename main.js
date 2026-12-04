// Electron-Hülle für Last Hair Standing: öffnet die Spiel-HTML in einem eigenen Fenster.
// Das Spiel selbst bleibt last-hair-standing.html und läuft weiterhin auch per Doppelklick im Browser.
const { app, BrowserWindow, Menu, shell, ipcMain, screen, net } = require('electron');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const pkg = require('./package.json');

let win = null;

// nur eine Instanz: ein zweiter Start holt das offene Fenster nach vorne
if (!app.requestSingleInstanceLock()) app.quit();
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });

// ---------- Fenster-Einstellungen merken (Vollbild/Fenster, Grösse, Position) ----------
const CFG = () => path.join(app.getPath('userData'), 'window.json');
function loadCfg() { try { return JSON.parse(fs.readFileSync(CFG(), 'utf8')); } catch (e) { return {}; } }
function saveCfg() {
  if (!win) return;
  const c = loadCfg();
  c.fullscreen = win.isFullScreen();
  if (!c.fullscreen) { c.maximized = win.isMaximized(); if (!c.maximized) c.bounds = win.getBounds(); }
  try { fs.writeFileSync(CFG(), JSON.stringify(c)); } catch (e) {}
}
function onScreen(b) { // gespeicherte Position nur nehmen, wenn sie noch auf einem Bildschirm liegt
  return b && screen.getAllDisplays().some(d => { const a = d.workArea; return b.x < a.x + a.width - 50 && b.x + b.width > a.x + 50 && b.y >= a.y - 20 && b.y < a.y + a.height - 50; });
}

// ---------- Welche Spiel-Datei laden? ----------
// 1. Mikes PC: liegt "Desktop\Last Hair Standing" da und ist die Datei dort neuer als die eingebaute → die nehmen
//    (Änderungen sind ohne Neuinstallation und ohne Release drin).
// 2. Sonst: die neueste Version aus eingebauter Datei und heruntergeladenem Update (userData\game\).
const BUILT = path.join(__dirname, 'last-hair-standing.html');
const DEV = () => path.join(app.getPath('desktop'), 'Last Hair Standing', 'last-hair-standing.html');
const UPD_DIR = () => path.join(app.getPath('userData'), 'game');
const UPD = () => path.join(UPD_DIR(), 'last-hair-standing.html');
function verOf(file) { try { const m = /const GAME_VER='([\d.]+)'/.exec(fs.readFileSync(file, 'utf8').slice(0, 200000)); return m ? m[1] : '0'; } catch (e) { return null; } }
function cmpVer(a, b) { const A = String(a).split('.').map(Number), B = String(b).split('.').map(Number);
  for (let i = 0; i < Math.max(A.length, B.length); i++) { const d = (A[i] || 0) - (B[i] || 0); if (d) return d > 0 ? 1 : -1; } return 0; }
// Test-Schalter (nur für Entwicklung): LHS_NO_DEV=1 ignoriert den Projektordner, LHS_USERDATA=<Ordner> eigener Speicherort,
// LHS_UPDATE_URL=<url> andere Update-Quelle, LHS_DEBUG=1 schreibt den Update-Ablauf in die Konsole
if (process.env.LHS_USERDATA) app.setPath('userData', process.env.LHS_USERDATA);
function isDev() { if (process.env.LHS_NO_DEV) return false; try { return fs.statSync(DEV()).mtimeMs > fs.statSync(BUILT).mtimeMs; } catch (e) { return false; } }
function gameFile() {
  if (isDev()) return DEV();
  const u = verOf(UPD());
  return u && cmpVer(u, verOf(BUILT)) > 0 ? UPD() : BUILT;
}

// ---------- Auto-Update: holt beim Start die neueste Spiel-Datei von GitHub (nur ~0,5 MB) ----------
// Quelle: package.json → "lhsUpdate": { "owner", "repo", "branch" } → raw.githubusercontent.com/<owner>/<repo>/<branch>/release/
// Ablauf: version.json lesen → neuer? → HTML laden → SHA-256 + Versionsnummer prüfen → nach userData\game\ speichern
// → das Spiel (Ladebildschirm) bekommt Bescheid und lädt sich neu. Ohne Internet läuft einfach die vorhandene Version.
const UPD_CFG = pkg.lhsUpdate || {};
const UPD_BASE = process.env.LHS_UPDATE_URL || (UPD_CFG.owner ? `https://raw.githubusercontent.com/${UPD_CFG.owner}/${UPD_CFG.repo}/${UPD_CFG.branch || 'main'}/release/` : '');
let updState = { s: 'off' };
function updSend(s, extra) { updState = { s, ...extra }; if (process.env.LHS_DEBUG) console.log('[update]', JSON.stringify(updState)); if (win && !win.isDestroyed()) win.webContents.send('lhs:update', updState); }
async function fetchT(url, ms) {
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), ms);
  try { const r = await net.fetch(url + (url.includes('?') ? '&' : '?') + 't=' + Date.now(), { signal: ac.signal, cache: 'no-store' }); if (!r.ok) throw new Error('HTTP ' + r.status); return r; }
  finally { clearTimeout(t); }
}
async function checkUpdate() {
  if (!UPD_BASE) return updSend('off');
  if (isDev()) return updSend('dev', { ver: verOf(DEV()) }); // Mikes PC: die Projekt-Datei gewinnt sowieso
  const cur = verOf(gameFile()) || '0';
  updSend('checking', { ver: cur });
  try {
    const info = await (await fetchT(UPD_BASE + 'version.json', 8000)).json();
    if (!info || !info.version || cmpVer(info.version, cur) <= 0) return updSend('latest', { ver: cur });
    updSend('downloading', { ver: cur, to: info.version });
    const buf = Buffer.from(await (await fetchT(UPD_BASE + 'last-hair-standing.html', 60000)).arrayBuffer());
    const sha = crypto.createHash('sha256').update(buf).digest('hex');
    if (info.sha256 && sha !== info.sha256) throw new Error('checksum');
    if (!buf.toString('utf8', 0, 200000).includes(`const GAME_VER='${info.version}'`)) throw new Error('version mismatch');
    fs.mkdirSync(UPD_DIR(), { recursive: true });
    fs.writeFileSync(UPD() + '.tmp', buf); fs.renameSync(UPD() + '.tmp', UPD());
    updSend('ready', { ver: cur, to: info.version });
  } catch (e) {
    updSend('failed', { ver: cur, err: String(e && e.message || e) });
  }
}

function createWindow() {
  Menu.setApplicationMenu(null);
  const cfg = loadCfg(), b = onScreen(cfg.bounds) ? cfg.bounds : null;
  win = new BrowserWindow({
    width: b ? b.width : 1280,
    height: b ? b.height : 760,
    x: b ? b.x : undefined,
    y: b ? b.y : undefined,
    minWidth: 640,
    minHeight: 400,
    show: false,
    fullscreen: cfg.fullscreen !== false, // Standard: Vollbild
    backgroundColor: '#0b1220',
    title: 'Last Hair Standing',
    icon: path.join(__dirname, 'assets', 'icon.png'),
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      backgroundThrottling: false, // Spiel-Loop und Musik laufen weiter, wenn das Fenster kurz den Fokus verliert
    },
  });
  if (cfg.maximized && !win.isFullScreen()) win.maximize();
  win.loadFile(gameFile());
  win.once('ready-to-show', () => win.show());
  if (process.env.LHS_TEST_JS) win.webContents.on('did-finish-load', () => win.webContents.executeJavaScript(process.env.LHS_TEST_JS)
    .then(r => console.log('[test]', JSON.stringify(r))).catch(e => console.log('[test] error', e.message)));
  if (process.env.LHS_DEBUG) win.webContents.on('did-finish-load', () => setTimeout(() => win && win.webContents.executeJavaScript('[GAME_VER, typeof updText==="function" ? updText() : "-"]')
    .then(r => console.log('[page]', JSON.stringify(r))).catch(e => console.log('[page] error', e.message)), 1500));

  // F11 = Vollbild an/aus
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type === 'keyDown' && input.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
  });
  const fsChanged = () => { win.webContents.send('lhs:fullscreen-changed', win.isFullScreen()); saveCfg(); };
  win.on('enter-full-screen', fsChanged);
  win.on('leave-full-screen', fsChanged);
  win.on('close', saveCfg);

  // Links (z. B. aus dem Spiel) im normalen Browser öffnen, nicht in der App
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.on('closed', () => { win = null; });
}

// ---------- Spielstand-Datei (userData\save.json) ----------
// localStorage schreibt Chromium nur verzögert auf die Platte – wird die App hart beendet, ist der letzte Fortschritt weg.
// Darum hält main.js eine Kopie und schreibt sie spätestens 0,3 s nach jeder Änderung (atomar: .tmp → umbenennen).
const SAVE_F = () => path.join(app.getPath('userData'), 'save.json');
let SAVE = null, saveTimer = null;
function saveLoad() { if (SAVE) return SAVE; try { SAVE = JSON.parse(fs.readFileSync(SAVE_F(), 'utf8')); } catch (e) { SAVE = {}; } return SAVE; }
function saveWrite() { clearTimeout(saveTimer); saveTimer = null; if (!SAVE) return;
  try { fs.writeFileSync(SAVE_F() + '.tmp', JSON.stringify(SAVE)); fs.renameSync(SAVE_F() + '.tmp', SAVE_F()); } catch (e) {} }
function saveSoon() { if (!saveTimer) saveTimer = setTimeout(saveWrite, 300); }
ipcMain.on('lhs:saveAll', (e) => { e.returnValue = saveLoad(); });
ipcMain.on('lhs:saveSet', (_e, k, v) => { if (typeof k !== 'string' || !k.startsWith('lhs_')) return; saveLoad()[k] = String(v); saveSoon(); });
ipcMain.on('lhs:saveReplace', (e, obj) => { SAVE = {}; for (const k in obj || {}) if (k.startsWith('lhs_')) SAVE[k] = String(obj[k]); saveWrite(); e.returnValue = true; });
app.on('before-quit', saveWrite);

ipcMain.on('lhs:quit', () => { saveCfg(); app.quit(); });
ipcMain.on('lhs:fullscreen', (_e, on) => { if (win) win.setFullScreen(!!on); });
ipcMain.on('lhs:isFullscreen', (e) => { e.returnValue = !!(win && win.isFullScreen()); });
ipcMain.on('lhs:updateState', (e) => { e.returnValue = updState; });
ipcMain.on('lhs:reload', () => { if (win) win.loadFile(gameFile()); }); // nach einem Update: neue Spiel-Datei laden
ipcMain.on('lhs:appVersion', (e) => { e.returnValue = app.getVersion(); });

app.whenReady().then(() => { createWindow(); checkUpdate(); });
app.on('window-all-closed', () => app.quit());

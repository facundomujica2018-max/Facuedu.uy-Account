const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('path');
const cfg = require('./config.json');
const ALLOWED = ['colaboracionesfacuedu.netlify.app', 'facuedusearch.netlify.app', 'fac-u1.github.io'];
let win;
function create() {
  win = new BrowserWindow({ width: 1100, height: 720, minWidth: 820, title: 'Facuedu.uy Account', icon: path.join(__dirname, 'renderer', 'logo.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false } });
  win.setMenuBarVisibility(false);
  win.webContents.on('before-input-event', (e, i) => { if (i.type === 'keyDown' && (i.key === 'F12' || (i.control && i.shift && i.key.toLowerCase() === 'i'))) win.webContents.toggleDevTools(); });
  win.webContents.on('did-fail-load', (_, code, desc, url) => win.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent('<pre style="padding:20px;font:14px monospace;color:#b3261e">No se pudo cargar la interfaz:\n' + desc + ' (' + code + ')\n' + url + '\n\nRevisá que exista la carpeta renderer/ con index.html, app.js y style.css.</pre>')));
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
}
const okUrl = u => { try { const x = new URL(u); return x.protocol === 'https:' && ALLOWED.includes(x.hostname); } catch { return false; } };
ipcMain.handle('config', () => cfg);
ipcMain.handle('openExternal', (_, u) => okUrl(u) || u === cfg.loginUrl ? shell.openExternal(u) : false);
ipcMain.handle('openApp', (_, u, profile) => {
  if (!okUrl(u)) return false;
  const w = new BrowserWindow({ width: 1200, height: 800, icon: path.join(__dirname, 'renderer', 'logo.png'), webPreferences: { contextIsolation: true } });
  const hash = profile ? '#fce=' + Buffer.from(JSON.stringify(profile)).toString('base64url') : '';
  w.loadURL(u + hash);
  return true;
});
app.whenReady().then(create);
app.on('window-all-closed', () => process.platform !== 'darwin' && app.quit());

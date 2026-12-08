const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('path');
const cfg = require('./config.json');
const ALLOWED = ['colaboracionesfacuedu.netlify.app', 'facuedusearch.netlify.app', 'fac-u1.github.io'];
let win;
function create() {
  win = new BrowserWindow({ width: 1100, height: 720, minWidth: 820, title: 'Facuedu.uy Account',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false } });
  win.setMenuBarVisibility(false);
  win.loadFile('renderer/index.html');
}
const okUrl = u => { try { const x = new URL(u); return x.protocol === 'https:' && ALLOWED.includes(x.hostname); } catch { return false; } };
ipcMain.handle('config', () => cfg);
ipcMain.handle('openExternal', (_, u) => okUrl(u) || u === cfg.loginUrl ? shell.openExternal(u) : false);
ipcMain.handle('openApp', (_, u, profile) => {
  if (!okUrl(u)) return false;
  const w = new BrowserWindow({ width: 1200, height: 800, webPreferences: { contextIsolation: true } });
  const hash = profile ? '#fce=' + Buffer.from(JSON.stringify(profile)).toString('base64url') : '';
  w.loadURL(u + hash);
  return true;
});
app.whenReady().then(create);
app.on('window-all-closed', () => process.platform !== 'darwin' && app.quit());

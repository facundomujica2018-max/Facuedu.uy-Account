const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('api', {
  config: () => ipcRenderer.invoke('config'),
  openExternal: u => ipcRenderer.invoke('openExternal', u),
  openApp: (u, p) => ipcRenderer.invoke('openApp', u, p)
});

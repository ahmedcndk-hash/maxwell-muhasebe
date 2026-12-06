// Sayfa ile masaüstü programı arasındaki dar köprü: bildirim, tema, güncelleme ve tepsi ayarları.
'use strict';
const { contextBridge, ipcRenderer } = require('electron');

const version = (process.argv.find(a => a.startsWith('--mw-version=')) || '').slice('--mw-version='.length);

contextBridge.exposeInMainWorld('MWDesktop', {
  version,
  notify: (title, body, route) => ipcRenderer.send('mw:notify', { title: String(title || ''), body: String(body || ''), route: String(route || '') }),
  onRoute: (cb) => ipcRenderer.on('mw:route', (_e, r) => cb(r)),
  setTheme: (p) => ipcRenderer.send('mw:theme', String(p || 'auto')),
  onUpdate: (cb) => ipcRenderer.on('mw:update', (_e, s) => cb(s)),
  checkUpdate: () => ipcRenderer.send('mw:update-check'),
  installUpdate: () => ipcRenderer.send('mw:update-install'),
  getPrefs: () => ipcRenderer.invoke('mw:prefs-get'),
  setPrefs: (p) => ipcRenderer.invoke('mw:prefs-set', p),
  tcmb: () => ipcRenderer.invoke('mw:tcmb'),
  show: () => ipcRenderer.send('mw:show')
});

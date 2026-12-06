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
  bkInfo: () => ipcRenderer.invoke('mw:bk-info'),
  bkSave: (m) => ipcRenderer.invoke('mw:bk-save', { date: String(m && m.date || ''), json: String(m && m.json || '') }),
  bkHas: (ids) => ipcRenderer.invoke('mw:bk-has', Array.isArray(ids) ? ids.map(String) : []),
  bkFile: (m) => ipcRenderer.invoke('mw:bk-file', { id: String(m && m.id || ''), name: String(m && m.name || ''), b64: String(m && m.b64 || '') }),
  bkOpen: () => ipcRenderer.invoke('mw:bk-open'),
  bkChoose: () => ipcRenderer.invoke('mw:bk-choose'),
  bkAuto: (on) => ipcRenderer.invoke('mw:bk-auto', !!on),
  show: () => ipcRenderer.send('mw:show')
});

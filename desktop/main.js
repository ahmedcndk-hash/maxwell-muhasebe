// MaxWell Ön Muhasebe — Windows masaüstü uygulaması (Electron)
// Telefon uygulaması ve web sürümüyle aynı arayüzü ve aynı Firebase veritabanını kullanır.
'use strict';
const { app, BrowserWindow, Menu, shell, dialog } = require('electron');
const path = require('path');
const { start } = require('./server');

const TITLE = 'MaxWell Ön Muhasebe';
const PORT = 47815;
const ROOT = app.isPackaged
  ? path.join(process.resourcesPath, 'www')
  : path.join(__dirname, '..', 'app', 'src', 'main', 'assets', 'www');

let win = null;
let origin = '';

function isExternal(url) { return /^(https?:|mailto:|tel:)/i.test(url) && !url.startsWith(origin + '/'); }

function buildMenu() {
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: 'Dosya', submenu: [
      { label: 'Yenile', accelerator: 'F5', click: () => win && win.reload() },
      { type: 'separator' },
      { label: 'Çıkış', role: 'quit' }
    ] },
    { label: 'Düzen', submenu: [
      { role: 'undo', label: 'Geri al' }, { role: 'redo', label: 'Yinele' }, { type: 'separator' },
      { role: 'cut', label: 'Kes' }, { role: 'copy', label: 'Kopyala' }, { role: 'paste', label: 'Yapıştır' },
      { role: 'selectAll', label: 'Tümünü seç' }
    ] },
    { label: 'Görünüm', submenu: [
      { role: 'zoomIn', label: 'Yakınlaştır' }, { role: 'zoomOut', label: 'Uzaklaştır' },
      { role: 'resetZoom', label: 'Gerçek boyut' }, { type: 'separator' },
      { role: 'togglefullscreen', label: 'Tam ekran' },
      { role: 'toggleDevTools', label: 'Geliştirici araçları' }
    ] },
    { label: 'Yardım', submenu: [
      { label: 'Sürüm ' + app.getVersion(), enabled: false }
    ] }
  ]));
}

async function createWindow() {
  let port;
  try { ({ port } = await start(ROOT, PORT)); }
  catch (e) {
    dialog.showErrorBox(TITLE, 'Uygulama başlatılamadı: ' + e.message);
    app.quit();
    return;
  }
  origin = `http://127.0.0.1:${port}`;

  win = new BrowserWindow({
    width: 1400, height: 900, minWidth: 1024, minHeight: 640,
    title: TITLE, backgroundColor: '#202020', show: false, autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: false }
  });
  win.once('ready-to-show', () => { win.maximize(); win.show(); });

  // Bağlantılar (ör. entegratör portalı) varsayılan tarayıcıda açılır.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (isExternal(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith(origin + '/')) { e.preventDefault(); if (isExternal(url)) shell.openExternal(url); }
  });

  // Kaydedilmemiş belge varken pencere kapatılırsa sor.
  win.webContents.on('will-prevent-unload', (e) => {
    const choice = dialog.showMessageBoxSync(win, {
      type: 'question', title: TITLE, buttons: ['Kaydetmeden çık', 'Vazgeç'], defaultId: 1, cancelId: 1,
      message: 'Kaydedilmemiş değişiklikler var.',
      detail: 'Kaydetmeden çıkarsanız belgede yaptığınız son değişiklikler kaybolur.'
    });
    if (choice === 0) e.preventDefault();
  });

  win.on('page-title-updated', (e) => e.preventDefault());
  win.on('closed', () => { win = null; });
  win.loadURL(origin + '/index.html');
}

app.setAppUserModelId('com.maxwelltech.onmuhasebe');

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (win) { if (win.isMinimized()) win.restore(); win.focus(); }
  });
  app.whenReady().then(() => { buildMenu(); createWindow(); });
  app.on('window-all-closed', () => app.quit());
}

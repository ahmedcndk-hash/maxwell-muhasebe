// MaxWell Ön Muhasebe — Windows masaüstü uygulaması (Electron)
// Telefon uygulaması ve web sürümüyle aynı arayüzü ve aynı Firebase veritabanını kullanır.
// Kapatınca sistem tepsisinde çalışmaya devam eder; böylece hatırlatma bildirimleri zamanında gelir.
// Yeni sürümler GitHub Releases'tan kendiliğinden indirilir ve yeniden başlatınca kurulur.
'use strict';
const { app, BrowserWindow, Menu, Tray, Notification, nativeTheme, shell, dialog, ipcMain, net } = require('electron');
const path = require('path');
const fs = require('fs');
const { start } = require('./server');

let autoUpdater = null;
try { ({ autoUpdater } = require('electron-updater')); } catch (e) { autoUpdater = null; }

const TITLE = 'MaxWell Ön Muhasebe';
const PORT = 47815;
const ROOT = app.isPackaged
  ? path.join(process.resourcesPath, 'www')
  : path.join(__dirname, '..', 'app', 'src', 'main', 'assets', 'www');
const ICON = path.join(__dirname, 'icon.png');
const TRAY_ICON = path.join(__dirname, 'tray.png');
const PREFS_FILE = () => path.join(app.getPath('userData'), 'tercihler.json');
const DEF_PREFS = { closeToTray: true, openAtLogin: true, trayHintShown: false };

let win = null;
let tray = null;
let origin = '';
let quitting = false;
let updState = { state: '', version: '', percent: 0 };

function readPrefs() {
  try { return { ...DEF_PREFS, ...JSON.parse(fs.readFileSync(PREFS_FILE(), 'utf8')) }; } catch (e) { return { ...DEF_PREFS }; }
}
function writePrefs(p) {
  const next = { ...readPrefs(), ...p };
  try { fs.writeFileSync(PREFS_FILE(), JSON.stringify(next, null, 1)); } catch (e) { /* yazılamazsa varsayılanlar kullanılır */ }
  if (app.isPackaged) app.setLoginItemSettings({ openAtLogin: !!next.openAtLogin, args: ['--hidden'] });
  return next;
}

function isExternal(url) { return /^(https?:|mailto:|tel:)/i.test(url) && !url.startsWith(origin + '/'); }

function showWin() {
  if (!win) return;
  if (win.isMinimized()) win.restore();
  win.show();
  win.focus();
}

function send(ch, data) { if (win && !win.isDestroyed()) win.webContents.send(ch, data); }

function quitApp() { quitting = true; app.quit(); }

function buildMenu() {
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: 'Dosya', submenu: [
      { label: 'Yenile', accelerator: 'F5', click: () => win && win.reload() },
      { type: 'separator' },
      { label: 'Programı kapat', accelerator: 'Ctrl+Q', click: quitApp }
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
      { label: 'Güncellemeleri denetle', click: () => checkUpdates(true) },
      { type: 'separator' },
      { label: 'Sürüm ' + app.getVersion(), enabled: false }
    ] }
  ]));
}

function buildTray() {
  try {
    tray = new Tray(fs.existsSync(TRAY_ICON) ? TRAY_ICON : ICON);
  } catch (e) { tray = null; return; }
  tray.setToolTip(TITLE);
  const prefs = readPrefs();
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Aç', click: showWin },
    { label: 'Güncellemeleri denetle', click: () => checkUpdates(true) },
    { type: 'separator' },
    { label: 'Windows açılınca başlat', type: 'checkbox', checked: !!prefs.openAtLogin, click: (i) => writePrefs({ openAtLogin: i.checked }) },
    { label: 'Kapatınca tepside çalışsın', type: 'checkbox', checked: !!prefs.closeToTray, click: (i) => writePrefs({ closeToTray: i.checked }) },
    { type: 'separator' },
    { label: 'Programı kapat', click: quitApp }
  ]));
  tray.on('click', showWin);
}

function notify(title, body, route) {
  if (!Notification.isSupported()) return;
  const n = new Notification({ title: title || TITLE, body: body || '', icon: ICON });
  n.on('click', () => { showWin(); if (route) send('mw:route', route); });
  n.show();
}

// ----- otomatik güncelleme (GitHub Releases) -----
function setupUpdater() {
  if (!autoUpdater || !app.isPackaged) return;
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.on('update-available', (i) => { updState = { state: 'progress', version: i.version, percent: 0 }; send('mw:update', updState); });
  autoUpdater.on('download-progress', (p) => { updState = { ...updState, state: 'progress', percent: p.percent || 0 }; send('mw:update', updState); });
  autoUpdater.on('update-downloaded', (i) => {
    updState = { state: 'ready', version: i.version, percent: 100 };
    send('mw:update', updState);
    notify('Güncelleme hazır', `MaxWell Ön Muhasebe ${i.version} indirildi. Yeniden başlattığınızda kurulacak.`, 'appver');
  });
  autoUpdater.on('update-not-available', () => { updState = { state: '', version: '', percent: 0 }; send('mw:update', updState); });
  autoUpdater.on('error', () => { updState = { ...updState, state: updState.state === 'ready' ? 'ready' : '' }; send('mw:update', updState); });
  setTimeout(() => checkUpdates(false), 15000);
  setInterval(() => checkUpdates(false), 3 * 60 * 60 * 1000);
}
function checkUpdates(manual) {
  if (!autoUpdater || !app.isPackaged) {
    if (manual) dialog.showMessageBox({ type: 'info', title: TITLE, message: 'Otomatik güncelleme yalnızca kurulu programda çalışır.' });
    return;
  }
  autoUpdater.checkForUpdates().catch(() => {});
}

ipcMain.on('mw:notify', (_e, m) => notify(m.title, m.body, m.route));
ipcMain.on('mw:theme', (_e, p) => { nativeTheme.themeSource = p === 'light' || p === 'dark' ? p : 'system'; if (win) win.setBackgroundColor(nativeTheme.shouldUseDarkColors ? '#111111' : '#F3F4F0'); });
ipcMain.on('mw:update-check', () => checkUpdates(false));
ipcMain.on('mw:update-install', () => { if (autoUpdater && updState.state === 'ready') { quitting = true; autoUpdater.quitAndInstall(false, true); } });
ipcMain.on('mw:show', showWin);
ipcMain.handle('mw:prefs-get', () => readPrefs());
// TCMB günlük kurları (sayfa tarayıcı kısıtı nedeniyle doğrudan okuyamaz; ana süreç okur)
ipcMain.handle('mw:tcmb', async () => {
  const r = await net.fetch('https://www.tcmb.gov.tr/kurlar/today.xml', { headers: { 'User-Agent': 'Mozilla/5.0 MaxWell-OnMuhasebe' } });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return await r.text();
});
ipcMain.handle('mw:prefs-set', (_e, p) => writePrefs(p || {}));

// ----- otomatik yedek: günlük veri dosyası + ekler (yalnızca yönetici hesabında, sayfa tetikler) -----
const BK_NAME = /^MaxWell-Yedek-(\d{4})-(\d{2})-(\d{2})\.json$/;
function bkDir() { const p = readPrefs(); return p.backupDir && typeof p.backupDir === 'string' ? p.backupDir : path.join(app.getPath('documents'), 'MaxWell Yedekler'); }
function bkList(dir) {
  try {
    return fs.readdirSync(dir).filter((f) => BK_NAME.test(f)).map((f) => {
      const st = fs.statSync(path.join(dir, f));
      return { name: f, size: st.size, mtime: st.mtimeMs };
    }).sort((a, b) => b.name.localeCompare(a.name));
  } catch (e) { return []; }
}
function bkInfo() {
  const dir = bkDir();
  let att = 0;
  try { att = fs.readdirSync(path.join(dir, 'Ekler')).length; } catch (e) { att = 0; }
  return { dir, files: bkList(dir), auto: readPrefs().autoBackup !== false, att };
}
// Son 30 günlük yedek ve her ayın ilk yedeği (24 ay) saklanır.
function bkPrune(dir) {
  const files = bkList(dir), keep = new Set(files.slice(0, 30).map((f) => f.name)), firstOfMonth = {};
  for (const f of files) { const m = BK_NAME.exec(f.name); const k = m[1] + '-' + m[2]; if (!firstOfMonth[k] || f.name < firstOfMonth[k]) firstOfMonth[k] = f.name; }
  Object.keys(firstOfMonth).sort().reverse().slice(0, 24).forEach((k) => keep.add(firstOfMonth[k]));
  for (const f of files) if (!keep.has(f.name)) { try { fs.unlinkSync(path.join(dir, f.name)); } catch (e) { /* bir sonraki sefer */ } }
}
const safeSeg = (s, n) => String(s || '').replace(/[^\p{L}\p{N} ._-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, n) || 'ek';
ipcMain.handle('mw:bk-info', () => bkInfo());
ipcMain.handle('mw:bk-save', (_e, m) => {
  const date = String(m && m.date || ''), json = String(m && m.json || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !json.startsWith('{')) throw new Error('Geçersiz yedek');
  const dir = bkDir();
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `MaxWell-Yedek-${date}.json`), tmp = file + '.tmp';
  fs.writeFileSync(tmp, json, 'utf8');
  fs.renameSync(tmp, file);
  bkPrune(dir);
  return bkInfo();
});
ipcMain.handle('mw:bk-has', (_e, ids) => {
  const dir = path.join(bkDir(), 'Ekler');
  let have = new Set();
  try { have = new Set(fs.readdirSync(dir).map((f) => f.split('__')[0])); } catch (e) { /* klasör yok */ }
  return (Array.isArray(ids) ? ids : []).map(String).filter((id) => /^[A-Za-z0-9_-]{1,64}$/.test(id) && !have.has(id));
});
ipcMain.handle('mw:bk-file', (_e, m) => {
  const id = String(m && m.id || '');
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(id)) throw new Error('Geçersiz ek');
  const dir = path.join(bkDir(), 'Ekler');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${id}__${safeSeg(m.name, 80)}`), Buffer.from(String(m.b64 || ''), 'base64'));
  return true;
});
ipcMain.handle('mw:bk-open', () => { const dir = bkDir(); fs.mkdirSync(dir, { recursive: true }); return shell.openPath(dir); });
ipcMain.handle('mw:bk-choose', async () => {
  const r = await dialog.showOpenDialog(win, { title: 'Yedek klasörünü seçin', defaultPath: bkDir(), properties: ['openDirectory', 'createDirectory'] });
  if (!r.canceled && r.filePaths && r.filePaths[0]) writePrefs({ backupDir: r.filePaths[0] });
  return bkInfo();
});
ipcMain.handle('mw:bk-auto', (_e, on) => { writePrefs({ autoBackup: !!on }); return bkInfo(); });

async function createWindow(hidden) {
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
    title: TITLE, icon: ICON, show: false, autoHideMenuBar: true,
    backgroundColor: nativeTheme.shouldUseDarkColors ? '#111111' : '#F3F4F0',
    webPreferences: {
      contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: false,
      preload: path.join(__dirname, 'preload.js'),
      additionalArguments: ['--mw-version=' + app.getVersion()]
    }
  });
  win.once('ready-to-show', () => { if (!hidden) { win.maximize(); win.show(); } });

  // Bağlantılar (ör. entegratör portalı, güncelleme indirme) varsayılan tarayıcıda açılır.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (isExternal(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith(origin + '/')) { e.preventDefault(); if (isExternal(url)) shell.openExternal(url); }
  });

  // Kaydedilmemiş belge varken program kapatılırsa sor.
  win.webContents.on('will-prevent-unload', (e) => {
    const choice = dialog.showMessageBoxSync(win, {
      type: 'question', title: TITLE, buttons: ['Kaydetmeden çık', 'Vazgeç'], defaultId: 1, cancelId: 1,
      message: 'Kaydedilmemiş değişiklikler var.',
      detail: 'Kaydetmeden çıkarsanız belgede yaptığınız son değişiklikler kaybolur.'
    });
    if (choice === 0) e.preventDefault(); else quitting = false;
  });

  // Pencere kapatılınca tepside çalışmaya devam et (hatırlatmalar için).
  win.on('close', (e) => {
    if (quitting || !tray || !readPrefs().closeToTray) return;
    e.preventDefault();
    win.hide();
    const p = readPrefs();
    if (!p.trayHintShown) {
      notify(TITLE, 'Program arka planda çalışmaya devam ediyor; hatırlatmalar gelmeye devam edecek. Tamamen kapatmak için saatin yanındaki simgeye sağ tıklayın.');
      writePrefs({ trayHintShown: true });
    }
  });

  win.on('page-title-updated', (e) => e.preventDefault());
  win.on('closed', () => { win = null; });
  win.loadURL(origin + '/index.html');
}

app.setAppUserModelId('com.maxwelltech.onmuhasebe');

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', showWin);
  app.whenReady().then(() => {
    buildMenu();
    buildTray();
    if (app.isPackaged && !fs.existsSync(PREFS_FILE())) writePrefs({});
    createWindow(process.argv.includes('--hidden'));
    setupUpdater();
  });
  app.on('before-quit', () => { quitting = true; });
  app.on('window-all-closed', () => { if (!tray) app.quit(); });
}

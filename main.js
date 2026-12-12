const { app, BrowserWindow, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

// ملف لوج في %APPDATA% عشان لو حصل خطأ تعرف السبب
function log(msg) {
  try {
    fs.appendFileSync(path.join(app.getPath('userData'), 'gymflow.log'),
      `[${new Date().toISOString()}] ${msg}\n`);
  } catch (_) {}
}

process.on('uncaughtException', (err) => {
  log('uncaughtException: ' + (err && err.stack || err));
  dialog.showErrorBox('GymFlow - خطأ', String(err && err.stack || err));
});
process.on('unhandledRejection', (err) => {
  log('unhandledRejection: ' + (err && err.stack || err));
});

// نسخة واحدة بس من البرنامج
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  let mainWindow = null;
  let serverReady = null;

  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  // شغّل السيرفر (بيرجع Promise برقم البورت)
  try {
    serverReady = require('./app.js').ready;
  } catch (err) {
    log('Failed to load server: ' + (err && err.stack || err));
    dialog.showErrorBox('GymFlow - السيرفر مش شغال', String(err && err.stack || err));
  }

  function createWindow() {
    mainWindow = new BrowserWindow({
      width: 1280,
      height: 800,
      autoHideMenuBar: true,
      webPreferences: { nodeIntegration: false, contextIsolation: true }
    });

    mainWindow.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(
      '<body style="font-family:sans-serif;text-align:center;padding-top:20vh">جاري تشغيل GymFlow...</body>'));

    if (serverReady) {
      serverReady
        .then((port) => mainWindow && mainWindow.loadURL(`http://127.0.0.1:${port}`))
        .catch((err) => log('Server failed: ' + (err && err.stack || err)));
    }

    mainWindow.on('closed', () => { mainWindow = null; });
  }

  app.whenReady().then(createWindow);

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
}

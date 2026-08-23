const { app, BrowserWindow, screen, ipcMain } = require('electron');
const path = require('path');

let controlWindow;
let displayWindow;

function createWindows() {
  controlWindow = new BrowserWindow({
    width: 1000, height: 800,
    webPreferences: { nodeIntegration: true, contextIsolation: false, backgroundThrottling: false }
  });
  controlWindow.loadFile('control.html');

  let displays = screen.getAllDisplays();
  let externalDisplay = displays.find((display) => display.bounds.x !== 0 || display.bounds.y !== 0);

  if (externalDisplay) {
    displayWindow = new BrowserWindow({
      x: externalDisplay.bounds.x, y: externalDisplay.bounds.y, fullscreen: true,
      webPreferences: { nodeIntegration: true, contextIsolation: false, backgroundThrottling: false }
    });
  } else {
    displayWindow = new BrowserWindow({
      width: 1280, height: 720,
      webPreferences: { nodeIntegration: true, contextIsolation: false, backgroundThrottling: false }
    });
  }
  
  displayWindow.loadFile('display.html');
  controlWindow.on('closed', () => app.quit());
}

app.whenReady().then(createWindows);

ipcMain.on('update-display', (event, data) => {
  if (displayWindow) displayWindow.webContents.send('sync-display', data);
});

ipcMain.on('sync-scroll-absolute', (event, yPos) => {
  if (displayWindow) displayWindow.webContents.send('sync-scroll-absolute', yPos);
});

// Fitur Baru: Jalur Komunikasi untuk Kilatan TV (Flash Screen)
ipcMain.on('flash-screen', () => {
  if (displayWindow) displayWindow.webContents.send('trigger-flash');
});

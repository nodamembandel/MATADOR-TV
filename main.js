const { app, BrowserWindow, screen, ipcMain } = require('electron');
const path = require('path');

let controlWindow;
let displayWindow;

function createWindows() {
  controlWindow = new BrowserWindow({
    width: 900,
    height: 800,
    webPreferences: { 
        nodeIntegration: true, 
        contextIsolation: false,
        backgroundThrottling: false
    }
  });
  controlWindow.loadFile('control.html');

  let displays = screen.getAllDisplays();
  let externalDisplay = displays.find((display) => {
    return display.bounds.x !== 0 || display.bounds.y !== 0;
  });

  if (externalDisplay) {
    displayWindow = new BrowserWindow({
      x: externalDisplay.bounds.x,
      y: externalDisplay.bounds.y,
      fullscreen: true,
      webPreferences: { 
          nodeIntegration: true, 
          contextIsolation: false,
          backgroundThrottling: false
      }
    });
  } else {
    displayWindow = new BrowserWindow({
      width: 800,
      height: 600,
      webPreferences: { 
          nodeIntegration: true, 
          contextIsolation: false,
          backgroundThrottling: false
      }
    });
  }
  
  displayWindow.loadFile('display.html');

  controlWindow.on('closed', () => {
    app.quit();
  });
}

app.whenReady().then(createWindows);

ipcMain.on('update-display', (event, data) => {
  if (displayWindow) {
    displayWindow.webContents.send('sync-display', data);
  }
});

// Jalur khusus untuk mengatur posisi scroll Teleprompter
ipcMain.on('scroll-prompter-live', (event, data) => {
  if (displayWindow) {
    displayWindow.webContents.send('sync-scroll', data);
  }
});

const { app, BrowserWindow } = require('electron');
const path = require('path');

let mainWindow = null;

function createWindow() {
    const window = new BrowserWindow({
        width: 1280,
        height: 800,
        useContentSize: true,
        resizable: true,
        maximizable: true,
        minimizable: true,
        show: false,
        backgroundColor: '#000000',
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            sandbox: true
        }
    });

    mainWindow = window;
    window.setMenuBarVisibility(false);

    window.webContents.setWindowOpenHandler(() => {
        return { action: 'deny' };
    });

    window.webContents.on('will-navigate', event => {
        event.preventDefault();
    });

    window.once('ready-to-show', () => {
        window.show();
    });

    window.loadFile(
        path.join(__dirname, '..', 'dist', 'index.html')
    ).catch(error => {
        console.error('Failed to load the game:', error);
        app.quit();
    });

    window.on('closed', () => {
        if (mainWindow === window) {
            mainWindow = null;
        }
    });
}

app.whenReady().then(() => {
    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});
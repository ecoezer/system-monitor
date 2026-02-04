import { app, BrowserWindow, ipcMain, Tray, Menu } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';
import si from 'systeminformation';
import os from 'os'; // for setPriority

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let mainWindow;
let tray;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1200, // Wider for charts
        height: 800,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            nodeIntegration: false,
            contextIsolation: true,
        },
        titleBarStyle: 'hiddenInset',
        backgroundColor: '#0f172a',
    });

    const startUrl = process.env.ELECTRON_START_URL || `file://${path.join(__dirname, '../dist/index.html')}`;

    if (process.env.npm_lifecycle_event === 'dev:electron') {
        mainWindow.loadURL('http://localhost:5173');
        mainWindow.webContents.openDevTools();
    } else {
        mainWindow.loadURL(startUrl);
    }

    mainWindow.on('closed', function () {
        mainWindow = null;
    });
}

app.whenReady().then(() => {
    // Hack: create a transparent 1x1 png for tray if needed, or just rely on Title for now on macOS
    // macOS supports text-only tray items nicely.
    // We will ensure a dummy file exists or catch error.

    // Actually, let's just create window first
    createWindow();

    // Tray is tricky without an asset. macOS allows setTitle.
    // Let's defer tray creation to after we have valid data or just use setTitle.
    try {
        tray = new Tray(path.join(__dirname, 'electron-icon.png')); // Try standard icon if exists
    } catch (e) {
        // If fails, we might just not have tray or use a system icon
        // On macOS we can pass empty string if we use setTitle immediately? 
        // safest is not to crash.
    }
    if (tray) {
        const contextMenu = Menu.buildFromTemplate([
            { label: 'Open Monitor', click: () => mainWindow?.show() },
            { label: 'Quit', role: 'quit' }
        ]);
        tray.setContextMenu(contextMenu);
    }

    // IPC Handlers
    ipcMain.handle('get-stats', async () => {
        try {
            const [cpu, mem, fs, net, batt] = await Promise.all([
                si.currentLoad(),
                si.mem(),
                si.fsSize(),
                si.networkStats(),
                si.battery()
            ]);

            // Update Tray
            if (tray) {
                const memPercent = (mem.active / mem.total) * 100;
                tray.setTitle(`CPU: ${cpu.currentLoad.toFixed(0)}% RAM: ${memPercent.toFixed(0)}%`);
            }

            return {
                cpuTemp: (await si.cpuTemperature()).main,
                cpuCoresTemp: (await si.cpuTemperature()).cores, // Added cores
                cpuLoad: cpu.currentLoad,
                memUsed: mem.active,
                memTotal: mem.total,
                fs: fs,
                net: net,
                battery: batt,
            };
        } catch (e) {
            console.error(e);
            return null;
        }
    });

    ipcMain.handle('get-static-info', async () => {
        try {
            const [osInfo, system, cpu, graphics] = await Promise.all([
                si.osInfo(),
                si.system(),
                si.cpu(),
                si.graphics()
            ]);
            return { os: osInfo, system, cpu, graphics };
        } catch (e) {
            return null;
        }
    });

    ipcMain.handle('get-processes', async () => {
        try {
            const processes = await si.processes();
            return processes.list.slice(0, 50);
        } catch (e) {
            return [];
        }
    });

    ipcMain.handle('kill-process', async (event, pid) => {
        try {
            process.kill(pid);
            return true;
        } catch (e) {
            return false;
        }
    });

    ipcMain.handle('renice-process', async (event, pid, priority) => {
        try {
            os.setPriority(pid, priority); // priority: -20 (high) to 19 (low)
            return true;
        } catch (e) {
            console.error(`Failed to renice ${pid}:`, e);
            return false;
        }
    });

    app.on('activate', function () {
        if (mainWindow === null) createWindow();
    });
});


app.on('window-all-closed', function () {
    if (process.platform !== 'darwin') app.quit();
});


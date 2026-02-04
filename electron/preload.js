const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
    getStats: () => ipcRenderer.invoke('get-stats'),
    getStaticInfo: () => ipcRenderer.invoke('get-static-info'),
    getProcesses: () => ipcRenderer.invoke('get-processes'),
    killProcess: (pid) => ipcRenderer.invoke('kill-process', pid),
    reniceProcess: (pid, priority) => ipcRenderer.invoke('renice-process', pid, priority)
});

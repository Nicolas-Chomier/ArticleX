/**
 * Preload sandboxé : seul `require('electron')` est disponible.
 * On expose une API minimale et typée, jamais `ipcRenderer` en entier.
 * https://www.electronjs.org/docs/latest/tutorial/context-isolation
 */
import { contextBridge, ipcRenderer } from 'electron';
import { IPC, type Api } from '../shared/ipc';

const api: Api = {
  window: {
    minimize: () => ipcRenderer.send(IPC.window.minimize),
    toggleMaximize: () => ipcRenderer.send(IPC.window.toggleMaximize),
    close: () => ipcRenderer.send(IPC.window.close),
    onMaximizedChange: (callback) => {
      ipcRenderer.on(IPC.window.maximizedChange, (_event, maximized: boolean) =>
        callback(maximized),
      );
    },
  },
  users: {
    list: () => ipcRenderer.invoke(IPC.users.list),
    create: (input) => ipcRenderer.invoke(IPC.users.create, input),
    remove: (id) => ipcRenderer.invoke(IPC.users.remove, id),
  },
};

contextBridge.exposeInMainWorld('api', api);

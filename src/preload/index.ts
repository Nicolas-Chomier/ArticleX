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
  articles: {
    list: (filters, page) => ipcRenderer.invoke(IPC.articles.list, filters, page),
  },
  news: {
    list: (feedIds) => ipcRenderer.invoke(IPC.news.list, feedIds),
  },
  favorites: {
    list: () => ipcRenderer.invoke(IPC.favorites.list),
    add: (article) => ipcRenderer.invoke(IPC.favorites.add, article),
    remove: (id) => ipcRenderer.invoke(IPC.favorites.remove, id),
    translate: (id) => ipcRenderer.invoke(IPC.favorites.translate, id),
  },
  newsFavorites: {
    list: () => ipcRenderer.invoke(IPC.newsFavorites.list),
    add: (item) => ipcRenderer.invoke(IPC.newsFavorites.add, item),
    remove: (url) => ipcRenderer.invoke(IPC.newsFavorites.remove, url),
  },
  notes: {
    list: () => ipcRenderer.invoke(IPC.notes.list),
    add: (input) => ipcRenderer.invoke(IPC.notes.add, input),
    update: (id, input) => ipcRenderer.invoke(IPC.notes.update, id, input),
    remove: (id) => ipcRenderer.invoke(IPC.notes.remove, id),
    restore: (note) => ipcRenderer.invoke(IPC.notes.restore, note),
  },
  noteGraph: {
    get: () => ipcRenderer.invoke(IPC.noteGraph.get),
    analyze: () => ipcRenderer.invoke(IPC.noteGraph.analyze),
  },
  ai: {
    getState: (id) => ipcRenderer.invoke(IPC.ai.getState, id),
    saveModel: (id, model) => ipcRenderer.invoke(IPC.ai.saveModel, id, model),
  },
};

contextBridge.exposeInMainWorld('api', api);

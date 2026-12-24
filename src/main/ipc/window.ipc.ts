import { BrowserWindow, screen, type IpcMainEvent } from 'electron';
import { IPC } from '../../shared/ipc';
import { secureOn } from './secure';

const fromEvent = (event: IpcMainEvent) => BrowserWindow.fromWebContents(event.sender);

/** Taille d'origine des fenêtres « agrandies » manuellement. */
const restoreBounds = new WeakMap<BrowserWindow, Electron.Rectangle>();

/** Indique à l'UI si la fenêtre est agrandie (elle retire alors sa marge et ses coins arrondis). */
export function sendMaximizedState(win: BrowserWindow): void {
  win.webContents.send(IPC.window.maximizedChange, restoreBounds.has(win));
}

/**
 * Une fenêtre transparente ne peut pas être maximisée nativement sous Windows :
 * on l'étend à la zone de travail de l'écran, puis on restaure sa taille.
 */
function toggleMaximize(win: BrowserWindow): void {
  const previous = restoreBounds.get(win);
  if (previous) {
    win.setBounds(previous);
    restoreBounds.delete(win);
    return;
  }
  restoreBounds.set(win, win.getBounds());
  win.setBounds(screen.getDisplayMatching(win.getBounds()).workArea);
}

export function registerWindowIpc(): void {
  secureOn(IPC.window.minimize, (event) => fromEvent(event)?.minimize());
  secureOn(IPC.window.close, (event) => fromEvent(event)?.close());
  secureOn(IPC.window.toggleMaximize, (event) => {
    const win = fromEvent(event);
    if (!win) return;
    toggleMaximize(win);
    sendMaximizedState(win);
  });
}

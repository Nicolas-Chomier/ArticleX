import { ipcMain, type IpcMainEvent, type IpcMainInvokeEvent } from 'electron';
import { isTrustedFrame } from '../security';

/**
 * Remplacent `ipcMain.handle` / `ipcMain.on` en vérifiant que le message vient bien de l'UI de l'app.
 * https://www.electronjs.org/docs/latest/tutorial/security#17-validate-the-sender-of-all-ipc-messages
 */
export function secureHandle<Args extends unknown[], Result>(
  channel: string,
  listener: (event: IpcMainInvokeEvent, ...args: Args) => Result,
): void {
  ipcMain.handle(channel, (event, ...args) => {
    if (!isTrustedFrame(event.senderFrame)) throw new Error(`IPC refusé : ${channel}`);
    return listener(event, ...(args as Args));
  });
}

export function secureOn<Args extends unknown[]>(
  channel: string,
  listener: (event: IpcMainEvent, ...args: Args) => void,
): void {
  ipcMain.on(channel, (event, ...args) => {
    if (!isTrustedFrame(event.senderFrame)) return;
    listener(event, ...(args as Args));
  });
}

import { app, BrowserWindow, dialog, Menu } from 'electron';
import started from 'electron-squirrel-startup';
import { closeDatabase, openDatabase } from './db/client';
import { registerIpcHandlers } from './ipc';
import { handleAppProtocol, registerAppScheme } from './protocol';
import { applySessionSecurity } from './security';
import { createMainWindow } from './window';

// Une seule instance de l'app (évite deux processus sur la même base SQLite).
const isPrimaryInstance = app.requestSingleInstanceLock();

// Windows : `started` gère la création/suppression des raccourcis à l'installation (Squirrel).
if (started || !isPrimaryInstance) {
  app.quit();
} else {
  registerAppScheme();

  // Une deuxième instance a été lancée : on remet la fenêtre existante au premier plan.
  app.on('second-instance', () => {
    const win = BrowserWindow.getAllWindows()[0];
    if (!win) return;
    if (win.isMinimized()) win.restore();
    win.focus();
  });

  app.whenReady().then(() => {
    // En production : pas de menu (donc pas de raccourcis DevTools / reload).
    // macOS a besoin du menu Édition pour copier/coller : on garde seulement celui-là.
    if (app.isPackaged) {
      Menu.setApplicationMenu(
        process.platform === 'darwin'
          ? Menu.buildFromTemplate([{ role: 'appMenu' }, { role: 'editMenu' }])
          : null,
      );
    }

    applySessionSecurity();
    handleAppProtocol();

    // Sans base, l'app est inutilisable : on prévient l'utilisateur au lieu de rester invisible.
    try {
      openDatabase();
    } catch (error) {
      console.error('[db]', error);
      dialog.showErrorBox(
        "Impossible d'ouvrir la base de données",
        `L'application va se fermer.\n\nDossier : ${app.getPath('userData')}\nDétail : ${error instanceof Error ? error.message : String(error)}`,
      );
      app.quit();
      return;
    }

    registerIpcHandlers();
    createMainWindow();

    // macOS : recrée une fenêtre au clic sur l'icône du dock.
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createMainWindow();
      }
    });
  });

  // Quitte quand toutes les fenêtres sont fermées, sauf sur macOS.
  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });

  app.on('will-quit', () => {
    closeDatabase();
  });
}

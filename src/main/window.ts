import { app, BrowserWindow, screen } from 'electron';
import path from 'node:path';
import { sendMaximizedState } from './ipc/window.ipc';
import { APP_URL } from './protocol';
import { openExternalSafely } from './security';

/**
 * Fenêtre principale : sans cadre natif et transparente.
 * Les bords arrondis, l'ombre et la barre de titre sont dessinés en CSS
 * (cf. src/renderer/layouts/RootLayout et components/TitleBar).
 *
 * Limites documentées des fenêtres transparentes :
 * https://www.electronjs.org/docs/latest/tutorial/custom-window-styles#limitations
 * - non redimensionnables (resizable: true peut casser la transparence) ;
 * - pas transparentes quand les DevTools sont ancrés (on les ouvre détachés).
 */
export function createMainWindow(): BrowserWindow {
  // Limitée à la zone de travail : non redimensionnable, elle dépasserait sur un petit écran.
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;

  const win = new BrowserWindow({
    width: Math.min(1280, width),
    height: Math.min(800, height),
    show: false,
    frame: false,
    transparent: true,
    resizable: false,
    backgroundColor: '#00000000',
    // Une fois packagée, l'app utilise l'icône de l'exécutable (cf. forge.config.mts).
    icon: app.isPackaged ? undefined : path.join(app.getAppPath(), 'assets/icon.ico'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      devTools: !app.isPackaged, // DevTools désactivés en production
    },
  });

  // Évite le flash blanc au démarrage.
  win.once('ready-to-show', () => win.show());

  // Après un rechargement, l'UI a oublié si la fenêtre était agrandie.
  win.webContents.on('did-finish-load', () => sendMaximizedState(win));

  // Jamais de nouvelle fenêtre : les liens autorisés s'ouvrent dans le navigateur.
  win.webContents.setWindowOpenHandler(({ url }) => {
    openExternalSafely(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (event, url) => {
    if (url !== win.webContents.getURL()) event.preventDefault();
  });

  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    void win.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
    win.webContents.openDevTools({ mode: 'detach' });
  } else {
    void win.loadURL(APP_URL);
  }

  return win;
}

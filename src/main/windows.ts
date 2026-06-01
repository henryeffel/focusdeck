import { BrowserWindow, app, shell } from 'electron';
import { join } from 'node:path';
import type { ConfigStore } from './store';

export interface WindowManager {
  getMainWindow: () => BrowserWindow;
  getWidgetWindow: () => BrowserWindow;
  getPlayerWindow: () => BrowserWindow;
  showMainWindow: () => void;
  showWidget: () => void;
}

function rendererUrl(route: 'main' | 'widget'): string {
  const hash = route === 'widget' ? 'widget' : 'main';

  if (process.env.ELECTRON_RENDERER_URL) {
    return `${process.env.ELECTRON_RENDERER_URL}#/${hash}`;
  }

  return `file://${join(__dirname, '../renderer/index.html')}#/${hash}`;
}

export function createWindowManager(store: ConfigStore): WindowManager {
  let mainWindow: BrowserWindow | undefined;
  let widgetWindow: BrowserWindow | undefined;
  let playerWindow: BrowserWindow | undefined;
  let isQuitting = false;

  const preload = join(__dirname, '../preload/preload.mjs');

  app.on('before-quit', () => {
    isQuitting = true;
  });

  const createMainWindow = (): BrowserWindow => {
    const window = new BrowserWindow({
      width: 460,
      height: 560,
      minWidth: 400,
      minHeight: 420,
      title: 'FocusDeck',
      backgroundColor: '#101113',
      webPreferences: {
        preload,
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: false
      }
    });

    window.loadURL(rendererUrl('main'));
    window.on('close', (event) => {
      if (!isQuitting) {
        event.preventDefault();
        window.hide();
      }
    });

    window.on('closed', () => {
      mainWindow = undefined;
    });

    return window;
  };

  const createWidgetWindow = (): BrowserWindow => {
    const savedPosition = store.get().widgetPosition;
    const window = new BrowserWindow({
      width: 340,
      height: 118,
      x: savedPosition?.x,
      y: savedPosition?.y,
      frame: false,
      resizable: false,
      maximizable: false,
      fullscreenable: false,
      alwaysOnTop: true,
      skipTaskbar: true,
      show: false,
      title: 'FocusDeck Widget',
      backgroundColor: '#111316',
      webPreferences: {
        preload,
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: false
      }
    });

    window.setAlwaysOnTop(true, 'floating');
    window.loadURL(rendererUrl('widget'));

    window.on('moved', () => {
      const [x, y] = window.getPosition();
      store.setWidgetPosition({ x, y });
    });

    window.on('close', (event) => {
      if (!isQuitting) {
        event.preventDefault();
        window.hide();
      }
    });

    window.on('closed', () => {
      widgetWindow = undefined;
    });

    return window;
  };

  const createPlayerWindow = (): BrowserWindow => {
    const window = new BrowserWindow({
      width: 1120,
      height: 760,
      show: false,
      title: 'FocusDeck Player',
      backgroundColor: '#030303',
      webPreferences: {
        partition: 'persist:focusdeck-player',
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true
      }
    });

    window.webContents.setUserAgent(window.webContents.getUserAgent().replace(/\sElectron\/\S+/, ''));

    window.webContents.setWindowOpenHandler(({ url }) => {
      shell.openExternal(url);
      return { action: 'deny' };
    });

    window.on('closed', () => {
      playerWindow = undefined;
    });

    return window;
  };

  return {
    getMainWindow: () => {
      if (!mainWindow || mainWindow.isDestroyed()) {
        mainWindow = createMainWindow();
      }
      return mainWindow;
    },
    getWidgetWindow: () => {
      if (!widgetWindow || widgetWindow.isDestroyed()) {
        widgetWindow = createWidgetWindow();
      }
      return widgetWindow;
    },
    getPlayerWindow: () => {
      if (!playerWindow || playerWindow.isDestroyed()) {
        playerWindow = createPlayerWindow();
      }
      return playerWindow;
    },
    showMainWindow: () => {
      const window = !mainWindow || mainWindow.isDestroyed() ? createMainWindow() : mainWindow;
      mainWindow = window;
      if (window.isMinimized()) {
        window.restore();
      }
      window.show();
      window.focus();
    },
    showWidget: () => {
      const window = !widgetWindow || widgetWindow.isDestroyed() ? createWidgetWindow() : widgetWindow;
      widgetWindow = window;
      window.show();
      window.focus();
    }
  };
}

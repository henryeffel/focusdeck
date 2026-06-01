import { ipcMain } from 'electron';
import type { PlayerController } from './playerController';
import type { ConfigStore } from './store';
import type { WindowManager } from './windows';
import { normalizeYoutubePresetUrl } from './youtubeMusicAdapter';

export function registerIpc(store: ConfigStore, player: PlayerController, windows: WindowManager): void {
  ipcMain.handle('config:get', () => store.get());

  ipcMain.handle('config:savePresetUrl', (_event, presetUrl: unknown) => {
    if (typeof presetUrl !== 'string') {
      throw new Error('Preset URL must be a string.');
    }

    return store.setPresetUrl(normalizeYoutubePresetUrl(presetUrl.trim()));
  });

  ipcMain.handle('config:saveCurrentPlayerUrl', () => {
    return store.setPresetUrl(normalizeYoutubePresetUrl(player.getPlayerUrl()));
  });

  ipcMain.handle('focus:start', async () => {
    const { presetUrl } = store.get();
    if (!presetUrl) {
      throw new Error('Save a YouTube Music preset URL first.');
    }

    await player.loadPreset(presetUrl);
    windows.showWidget();
    windows.getMainWindow().hide();
  });

  ipcMain.handle('player:playPause', () => player.playPause());
  ipcMain.handle('player:nextTrack', () => player.nextTrack());
  ipcMain.handle('player:getCurrentTrack', () => player.getCurrentTrack());
  ipcMain.handle('player:showWindow', () => player.showPlayerWindow());
  ipcMain.handle('player:openLoginWindow', () => player.openLoginWindow());
  ipcMain.handle('player:hideWindow', () => player.hidePlayerWindow());

  ipcMain.handle('widget:close', () => {
    windows.getWidgetWindow().hide();
    windows.getMainWindow().show();
  });

  ipcMain.handle('widget:minimize', () => {
    windows.getWidgetWindow().hide();
    windows.showMainWindow();
  });
}

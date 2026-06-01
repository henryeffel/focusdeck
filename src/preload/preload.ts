import { contextBridge, ipcRenderer } from 'electron';
import type { AppConfig, FocusDeckApi, TrackInfo } from '../shared/types';

const api: FocusDeckApi = {
  getConfig: () => ipcRenderer.invoke('config:get') as Promise<AppConfig>,
  savePresetUrl: (presetUrl) => ipcRenderer.invoke('config:savePresetUrl', presetUrl) as Promise<AppConfig>,
  startFocus: () => ipcRenderer.invoke('focus:start') as Promise<void>,
  playPause: () => ipcRenderer.invoke('player:playPause') as Promise<void>,
  nextTrack: () => ipcRenderer.invoke('player:nextTrack') as Promise<void>,
  getCurrentTrack: () => ipcRenderer.invoke('player:getCurrentTrack') as Promise<TrackInfo>,
  showPlayerWindow: () => ipcRenderer.invoke('player:showWindow') as Promise<void>,
  openLoginWindow: () => ipcRenderer.invoke('player:openLoginWindow') as Promise<void>,
  saveCurrentPlayerUrl: () => ipcRenderer.invoke('config:saveCurrentPlayerUrl') as Promise<AppConfig>,
  hidePlayerWindow: () => ipcRenderer.invoke('player:hideWindow') as Promise<void>,
  closeWidget: () => ipcRenderer.invoke('widget:close') as Promise<void>,
  minimizeWidget: () => ipcRenderer.invoke('widget:minimize') as Promise<void>
};

contextBridge.exposeInMainWorld('focusDeck', api);

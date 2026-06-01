export interface WidgetPosition {
  x: number;
  y: number;
}

export interface AppConfig {
  presetUrl: string;
  widgetPosition?: WidgetPosition;
}

export interface TrackInfo {
  title: string;
  artist: string;
}

export interface FocusDeckApi {
  getConfig: () => Promise<AppConfig>;
  savePresetUrl: (presetUrl: string) => Promise<AppConfig>;
  startFocus: () => Promise<void>;
  playPause: () => Promise<void>;
  nextTrack: () => Promise<void>;
  getCurrentTrack: () => Promise<TrackInfo>;
  showPlayerWindow: () => Promise<void>;
  openLoginWindow: () => Promise<void>;
  saveCurrentPlayerUrl: () => Promise<AppConfig>;
  hidePlayerWindow: () => Promise<void>;
  closeWidget: () => Promise<void>;
  minimizeWidget: () => Promise<void>;
}

declare global {
  interface Window {
    focusDeck: FocusDeckApi;
  }
}

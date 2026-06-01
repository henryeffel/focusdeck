import type { BrowserWindow } from 'electron';
import type { TrackInfo } from '../shared/types';
import {
  currentTrackScript,
  isAllowedYoutubePresetUrl,
  isManualAuthOrPremiumPage,
  nextTrackScript,
  normalizeYoutubePresetUrl,
  playPauseScript
} from './youtubeMusicAdapter';

const fallbackTrack: TrackInfo = {
  title: 'Unknown track',
  artist: 'Unknown artist'
};

export class PlayerController {
  constructor(private readonly getPlayerWindow: () => BrowserWindow) {}

  async loadPreset(url: string): Promise<void> {
    if (!isAllowedYoutubePresetUrl(url)) {
      throw new Error('Only HTTPS YouTube or YouTube Music preset URLs are supported.');
    }

    const normalizedUrl = normalizeYoutubePresetUrl(url);
    const playerWindow = this.getPlayerWindow();
    if (playerWindow.webContents.getURL() !== normalizedUrl) {
      await this.loadUrlSafely(playerWindow, normalizedUrl);
    }

    if (isManualAuthOrPremiumPage(playerWindow.webContents.getURL())) {
      this.showPlayerWindow();
      return;
    }

    await this.playPause();
  }

  async playPause(): Promise<void> {
    await this.execute(playPauseScript());
  }

  async nextTrack(): Promise<void> {
    await this.execute(nextTrackScript());
  }

  async getCurrentTrack(): Promise<TrackInfo> {
    try {
      const result = (await this.execute(currentTrackScript())) as Partial<TrackInfo> | undefined;
      return {
        title: result?.title || fallbackTrack.title,
        artist: result?.artist || fallbackTrack.artist
      };
    } catch {
      return fallbackTrack;
    }
  }

  showPlayerWindow(): void {
    const playerWindow = this.getPlayerWindow();
    playerWindow.show();
    playerWindow.focus();
  }

  hidePlayerWindow(): void {
    this.getPlayerWindow().hide();
  }

  getPlayerUrl(): string {
    return this.getPlayerWindow().webContents.getURL();
  }

  async openLoginWindow(): Promise<void> {
    const playerWindow = this.getPlayerWindow();
    if (!playerWindow.webContents.getURL()) {
      await this.loadUrlSafely(playerWindow, 'https://music.youtube.com/');
    }

    this.showPlayerWindow();
  }

  private async execute(script: string): Promise<unknown> {
    const playerWindow = this.getPlayerWindow();
    if (playerWindow.isDestroyed() || playerWindow.webContents.isDestroyed()) {
      return undefined;
    }

    try {
      return await playerWindow.webContents.executeJavaScript(script, true);
    } catch {
      return undefined;
    }
  }

  private async loadUrlSafely(playerWindow: BrowserWindow, url: string): Promise<void> {
    try {
      await playerWindow.loadURL(url);
    } catch (error) {
      // YouTube can redirect during load, which makes Electron reject with ERR_ABORTED
      // even though the webContents continues navigating to the replacement page.
      if (!this.isNavigationAbort(error)) {
        throw error;
      }
    }
  }

  private isNavigationAbort(error: unknown): boolean {
    if (!(error instanceof Error)) {
      return false;
    }

    const maybeCode = (error as Error & { code?: string | number; errno?: number }).code;
    const maybeErrno = (error as Error & { errno?: number }).errno;
    return maybeCode === 'ERR_ABORTED' || maybeCode === -3 || maybeErrno === -3 || error.message.includes('ERR_ABORTED');
  }
}

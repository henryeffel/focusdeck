import { app } from 'electron';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import type { AppConfig, WidgetPosition } from '../shared/types';

const defaultConfig: AppConfig = {
  presetUrl: ''
};

export class ConfigStore {
  private readonly configPath: string;

  constructor(configPath = join(app.getPath('userData'), 'focusdeck-config.json')) {
    this.configPath = configPath;
  }

  get(): AppConfig {
    if (!existsSync(this.configPath)) {
      return { ...defaultConfig };
    }

    try {
      const parsed = JSON.parse(readFileSync(this.configPath, 'utf-8')) as Partial<AppConfig> & { playlistUrl?: unknown };
      return {
        presetUrl: this.parsePresetUrl(parsed),
        widgetPosition: this.parsePosition(parsed.widgetPosition)
      };
    } catch {
      return { ...defaultConfig };
    }
  }

  setPresetUrl(presetUrl: string): AppConfig {
    const next = { ...this.get(), presetUrl };
    this.save(next);
    return next;
  }

  setWidgetPosition(widgetPosition: WidgetPosition): AppConfig {
    const next = { ...this.get(), widgetPosition };
    this.save(next);
    return next;
  }

  private save(config: AppConfig): void {
    mkdirSync(dirname(this.configPath), { recursive: true });
    writeFileSync(this.configPath, JSON.stringify(config, null, 2), 'utf-8');
  }

  private parsePresetUrl(parsed: Partial<AppConfig> & { playlistUrl?: unknown }): string {
    if (typeof parsed.presetUrl === 'string') {
      return parsed.presetUrl;
    }

    return typeof parsed.playlistUrl === 'string' ? parsed.playlistUrl : '';
  }

  private parsePosition(value: unknown): WidgetPosition | undefined {
    if (
      value &&
      typeof value === 'object' &&
      typeof (value as WidgetPosition).x === 'number' &&
      typeof (value as WidgetPosition).y === 'number'
    ) {
      return value as WidgetPosition;
    }

    return undefined;
  }
}

import { FormEvent, useState } from 'react';
import { readableError } from '../errors';

interface SettingsViewProps {
  initialPresetUrl: string;
  onBack: () => void;
  onSave: (presetUrl: string) => Promise<void>;
  onSaveCurrentPlayerUrl: () => Promise<void>;
}

export function SettingsView({
  initialPresetUrl,
  onBack,
  onSave,
  onSaveCurrentPlayerUrl
}: SettingsViewProps): React.JSX.Element {
  const [presetUrl, setPresetUrl] = useState(initialPresetUrl);
  const [status, setStatus] = useState('');

  const submit = async (event: FormEvent): Promise<void> => {
    event.preventDefault();
    try {
      await onSave(presetUrl);
      setStatus('Settings saved.');
    } catch (error) {
      setStatus(readableError(error, 'Could not save settings.'));
    }
  };

  const saveFromPlayer = async (): Promise<void> => {
    try {
      await onSaveCurrentPlayerUrl();
      const nextConfig = await window.focusDeck.getConfig();
      setPresetUrl(nextConfig.presetUrl);
      setStatus('Settings saved from player window.');
    } catch (error) {
      setStatus(readableError(error, 'Could not save current player URL.'));
    }
  };

  return (
    <main className="appShell">
      <section className="panel">
        <div className="topbar">
          <div>
            <p className="eyebrow">Settings</p>
            <h1>Preset</h1>
          </div>
          <button className="iconTextButton" type="button" onClick={onBack}>
            Back
          </button>
        </div>

        <form className="formStack" onSubmit={(event) => void submit(event)}>
          <label htmlFor="settingsPresetUrl">YouTube Music Preset URL</label>
          <input
            id="settingsPresetUrl"
            type="url"
            value={presetUrl}
            onChange={(event) => setPresetUrl(event.target.value)}
            placeholder="https://music.youtube.com/playlist?list=... or https://music.youtube.com/watch?v=..."
            required
          />
          <p className="fieldHint">Playlist presets are recommended. Track, artist, album, and video URLs are also supported.</p>

          <button className="primaryButton fullWidth" type="submit">
            Save Settings
          </button>

          <button className="secondaryButton fullWidth" type="button" onClick={() => void window.focusDeck.openLoginWindow()}>
            Open YouTube Music Login
          </button>

          <button className="secondaryButton fullWidth" type="button" onClick={() => void saveFromPlayer()}>
            Save Current Player URL
          </button>
        </form>

        <p className="muted">{status || 'Change the single Preset URL used by Start Focus.'}</p>
      </section>
    </main>
  );
}

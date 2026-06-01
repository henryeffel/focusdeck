import { FormEvent, useState } from 'react';
import { readableError } from '../errors';

interface SetupViewProps {
  initialPresetUrl: string;
  hasPreset: boolean;
  onSave: (presetUrl: string) => Promise<void>;
  onSaveCurrentPlayerUrl: () => Promise<void>;
  onOpenSettings: () => void;
}

export function SetupView({
  initialPresetUrl,
  hasPreset,
  onSave,
  onSaveCurrentPlayerUrl,
  onOpenSettings
}: SetupViewProps): React.JSX.Element {
  const [presetUrl, setPresetUrl] = useState(initialPresetUrl);
  const [status, setStatus] = useState('');
  const [isBusy, setIsBusy] = useState(false);

  const save = async (): Promise<void> => {
    setStatus('');
    try {
      await onSave(presetUrl);
      setStatus('Preset saved.');
    } catch (error) {
      setStatus(readableError(error, 'Could not save preset.'));
    }
  };

  const startFocus = async (): Promise<void> => {
    setIsBusy(true);
    setStatus('');

    try {
      await onSave(presetUrl);
      await window.focusDeck.startFocus();
    } catch (error) {
      setStatus(readableError(error, 'Could not start FocusDeck.'));
    } finally {
      setIsBusy(false);
    }
  };

  const saveFromPlayer = async (): Promise<void> => {
    setStatus('');
    try {
      await onSaveCurrentPlayerUrl();
      const nextConfig = await window.focusDeck.getConfig();
      setPresetUrl(nextConfig.presetUrl);
      setStatus('Preset saved from player window.');
    } catch (error) {
      setStatus(readableError(error, 'Could not save current player URL.'));
    }
  };

  const onSubmit = (event: FormEvent): void => {
    event.preventDefault();
    void startFocus();
  };

  return (
    <main className="appShell">
      <section className="panel">
        <div className="topbar">
          <div>
            <p className="eyebrow">FocusDeck</p>
            <h1>One preset, one click, no browsing.</h1>
          </div>
          <button className="iconTextButton" type="button" onClick={onOpenSettings}>
            Settings
          </button>
        </div>

        <form className="formStack" onSubmit={onSubmit}>
          <label htmlFor="presetUrl">YouTube Music Preset URL</label>
          <input
            id="presetUrl"
            type="url"
            placeholder="https://music.youtube.com/playlist?list=... or https://music.youtube.com/watch?v=..."
            value={presetUrl}
            onChange={(event) => setPresetUrl(event.target.value)}
            required
          />
          <p className="fieldHint">Playlist presets are recommended. Track, artist, album, and video URLs are also supported.</p>

          <div className="buttonRow">
            <button className="secondaryButton" type="button" onClick={() => void save()}>
              Save
            </button>
            <button className="primaryButton" type="submit" disabled={isBusy || !presetUrl.trim()}>
              {isBusy ? 'Starting...' : 'Start Focus'}
            </button>
          </div>

          <button className="secondaryButton fullWidth" type="button" onClick={() => void window.focusDeck.openLoginWindow()}>
            Open YouTube Music Login
          </button>

          <button className="secondaryButton fullWidth" type="button" onClick={() => void saveFromPlayer()}>
            Save Current Player URL
          </button>
        </form>

        <p className="muted">
          {status || (hasPreset ? 'Saved preset ready.' : 'Save a Preset URL to start focused playback.')}
        </p>
      </section>
    </main>
  );
}

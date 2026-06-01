import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { AppConfig } from '../shared/types';
import { MiniWidget } from './components/MiniWidget';
import { SettingsView } from './components/SettingsView';
import { SetupView } from './components/SetupView';
import './styles.css';

type Route = 'main' | 'settings' | 'widget';

function getRoute(): Route {
  const hash = window.location.hash.replace(/^#\/?/, '');
  if (hash === 'widget' || hash === 'settings') {
    return hash;
  }

  return 'main';
}

function App(): React.JSX.Element {
  const [route, setRoute] = useState<Route>(getRoute);
  const [config, setConfig] = useState<AppConfig>({ presetUrl: '' });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const onHashChange = (): void => setRoute(getRoute());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    window.focusDeck.getConfig().then((nextConfig) => {
      setConfig(nextConfig);
      setIsLoading(false);
    });
  }, []);

  const hasPreset = useMemo(() => config.presetUrl.trim().length > 0, [config.presetUrl]);

  const savePresetUrl = async (presetUrl: string): Promise<void> => {
    const nextConfig = await window.focusDeck.savePresetUrl(presetUrl);
    setConfig(nextConfig);
  };

  const saveCurrentPlayerUrl = async (): Promise<void> => {
    const nextConfig = await window.focusDeck.saveCurrentPlayerUrl();
    setConfig(nextConfig);
  };

  if (route === 'widget') {
    return <MiniWidget />;
  }

  if (isLoading) {
    return (
      <main className="appShell">
        <p className="muted">Loading FocusDeck...</p>
      </main>
    );
  }

  if (route === 'settings') {
    return (
      <SettingsView
        initialPresetUrl={config.presetUrl}
        onBack={() => {
          window.location.hash = '/main';
        }}
        onSave={savePresetUrl}
        onSaveCurrentPlayerUrl={saveCurrentPlayerUrl}
      />
    );
  }

  return (
    <SetupView
      initialPresetUrl={config.presetUrl}
      hasPreset={hasPreset}
      onSave={savePresetUrl}
      onSaveCurrentPlayerUrl={saveCurrentPlayerUrl}
      onOpenSettings={() => {
        window.location.hash = '/settings';
      }}
    />
  );
}

createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

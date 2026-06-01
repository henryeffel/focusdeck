import { useEffect, useState } from 'react';
import type { TrackInfo } from '../../shared/types';

const fallbackTrack: TrackInfo = {
  title: 'Unknown track',
  artist: 'Unknown artist'
};

export function MiniWidget(): React.JSX.Element {
  const [track, setTrack] = useState<TrackInfo>(fallbackTrack);

  useEffect(() => {
    let isMounted = true;

    const refresh = async (): Promise<void> => {
      try {
        const nextTrack = await window.focusDeck.getCurrentTrack();
        if (isMounted) {
          setTrack(nextTrack);
        }
      } catch {
        if (isMounted) {
          setTrack(fallbackTrack);
        }
      }
    };

    void refresh();
    const timer = window.setInterval(() => void refresh(), 3000);

    return () => {
      isMounted = false;
      window.clearInterval(timer);
    };
  }, []);

  return (
    <main className="widgetShell">
      <div className="dragRegion">
        <div className="trackInfo">
          <p className="trackTitle" title={track.title}>
            {track.title || fallbackTrack.title}
          </p>
          <p className="trackArtist" title={track.artist}>
            {track.artist || fallbackTrack.artist}
          </p>
        </div>

        <div className="windowControls">
          <button className="miniButton" type="button" title="Open player" onClick={() => void window.focusDeck.showPlayerWindow()}>
            Open
          </button>
          <button className="miniButton square" type="button" title="Hide widget" onClick={() => void window.focusDeck.minimizeWidget()}>
            -
          </button>
          <button className="miniButton square" type="button" title="Close" onClick={() => void window.focusDeck.closeWidget()}>
            x
          </button>
        </div>
      </div>

      <div className="controlsRow">
        <button className="controlButton" type="button" onClick={() => void window.focusDeck.playPause()}>
          Play/Pause
        </button>
        <button className="controlButton compact" type="button" onClick={() => void window.focusDeck.nextTrack()}>
          Next
        </button>
      </div>
    </main>
  );
}

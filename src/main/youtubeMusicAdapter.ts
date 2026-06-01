export const youtubeHosts = new Set(['music.youtube.com', 'www.youtube.com', 'youtube.com', 'youtu.be']);

export function isAllowedYoutubePresetUrl(url: string): boolean {
  try {
    normalizeYoutubePresetUrl(url);
    return true;
  } catch {
    return false;
  }
}

export function normalizeYoutubePresetUrl(url: string): string {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error('Enter a valid YouTube or YouTube Music URL.');
  }

  if (parsed.protocol !== 'https:') {
    throw new Error('Use an HTTPS YouTube or YouTube Music URL.');
  }

  if (!youtubeHosts.has(parsed.hostname)) {
    throw new Error('This is not a YouTube or YouTube Music URL.');
  }

  if (isManualAuthOrPremiumPage(url)) {
    throw new Error('This is a Premium or login page, not a preset. Open YouTube Music, go to music, then save that URL.');
  }

  if (parsed.hostname === 'youtu.be') {
    return normalizeWatchUrl(parseShortVideoId(parsed));
  }

  const playlistId = parsed.searchParams.get('list');
  if (parsed.pathname === '/playlist' && playlistId) {
    return normalizePlaylistUrl(playlistId);
  }

  const videoId = parsed.searchParams.get('v');
  if (parsed.pathname === '/watch' && videoId) {
    return normalizeWatchUrl(videoId);
  }

  if (parsed.hostname === 'music.youtube.com' && parsed.pathname.startsWith('/browse/')) {
    return parsed.toString();
  }

  throw new Error('This YouTube URL has no usable video id, playlist id, or YouTube Music browse path.');
}

function normalizePlaylistUrl(playlistId: string): string {
  const normalized = new URL('https://music.youtube.com/playlist');
  normalized.searchParams.set('list', playlistId);
  return normalized.toString();
}

function normalizeWatchUrl(videoId: string): string {
  const normalized = new URL('https://music.youtube.com/watch');
  normalized.searchParams.set('v', videoId);
  return normalized.toString();
}

function parseShortVideoId(url: URL): string {
  const videoId = url.pathname.replace(/^\/+/, '').split('/')[0];
  if (!videoId) {
    throw new Error('This youtu.be URL has no usable video id.');
  }

  return videoId;
}

export function isManualAuthOrPremiumPage(url: string): boolean {
  try {
    const parsed = new URL(url);
    return (
      parsed.hostname === 'accounts.google.com' ||
      parsed.pathname.includes('ServiceLogin') ||
      parsed.pathname.includes('musicpremium') ||
      parsed.pathname.includes('premium')
    );
  } catch {
    return false;
  }
}

const selectors = {
  playPauseButton:
    'ytmusic-player-bar .play-pause-button, ytmusic-player-bar #play-pause-button, tp-yt-paper-icon-button.play-pause-button',
  nextButton: 'ytmusic-player-bar .next-button, ytmusic-player-bar #right-controls .next-button',
  title:
    'ytmusic-player-bar .title, ytmusic-player-bar yt-formatted-string.title, ytmusic-player-bar .content-info-wrapper .title',
  artist:
    'ytmusic-player-bar .byline, ytmusic-player-bar .subtitle, ytmusic-player-bar .content-info-wrapper .byline'
} as const;

function clickSelectorScript(selector: string): string {
  return `
    (() => {
      const element = document.querySelector(${JSON.stringify(selector)});
      if (!element) return false;
      element.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
      return true;
    })();
  `;
}

export function playPauseScript(): string {
  return clickSelectorScript(selectors.playPauseButton);
}

export function nextTrackScript(): string {
  return clickSelectorScript(selectors.nextButton);
}

export function currentTrackScript(): string {
  return `
    (() => {
      const readText = (selector) => {
        const element = document.querySelector(selector);
        const text = element?.textContent?.replace(/\\s+/g, ' ').trim();
        return text || '';
      };

      return {
        title: readText(${JSON.stringify(selectors.title)}) || 'Unknown track',
        artist: readText(${JSON.stringify(selectors.artist)}) || 'Unknown artist'
      };
    })();
  `;
}

import { describe, expect, it } from 'vitest';
import { isAllowedYoutubePresetUrl, normalizeYoutubePresetUrl } from './youtubeMusicAdapter';

describe('normalizeYoutubePresetUrl', () => {
  it('normalizes YouTube Music playlist URLs', () => {
    expect(normalizeYoutubePresetUrl('https://music.youtube.com/playlist?list=PL123&si=abc')).toBe(
      'https://music.youtube.com/playlist?list=PL123'
    );
  });

  it('converts YouTube playlist URLs to YouTube Music playlist URLs', () => {
    expect(normalizeYoutubePresetUrl('https://www.youtube.com/playlist?list=PL123')).toBe(
      'https://music.youtube.com/playlist?list=PL123'
    );
  });

  it('normalizes YouTube Music watch URLs', () => {
    expect(normalizeYoutubePresetUrl('https://music.youtube.com/watch?v=VIDEO123&feature=share')).toBe(
      'https://music.youtube.com/watch?v=VIDEO123'
    );
  });

  it('converts YouTube watch URLs to YouTube Music watch URLs', () => {
    expect(normalizeYoutubePresetUrl('https://www.youtube.com/watch?v=VIDEO123')).toBe(
      'https://music.youtube.com/watch?v=VIDEO123'
    );
  });

  it('converts youtu.be URLs to YouTube Music watch URLs', () => {
    expect(normalizeYoutubePresetUrl('https://youtu.be/VIDEO123?si=abc')).toBe(
      'https://music.youtube.com/watch?v=VIDEO123'
    );
  });

  it('keeps YouTube Music browse URLs as-is', () => {
    const url = 'https://music.youtube.com/browse/MPREb_EXAMPLE';
    expect(normalizeYoutubePresetUrl(url)).toBe(url);
  });

  it('rejects invalid URLs', () => {
    expect(() => normalizeYoutubePresetUrl('not a url')).toThrow('Enter a valid YouTube or YouTube Music URL.');
  });

  it('rejects non-HTTPS URLs', () => {
    expect(() => normalizeYoutubePresetUrl('http://music.youtube.com/watch?v=VIDEO123')).toThrow(
      'Use an HTTPS YouTube or YouTube Music URL.'
    );
  });

  it('rejects unsupported hosts', () => {
    expect(() => normalizeYoutubePresetUrl('https://example.com/watch?v=VIDEO123')).toThrow(
      'This is not a YouTube or YouTube Music URL.'
    );
  });

  it('rejects YouTube URLs without usable preset data', () => {
    expect(() => normalizeYoutubePresetUrl('https://www.youtube.com/')).toThrow(
      'This YouTube URL has no usable video id, playlist id, or YouTube Music browse path.'
    );
  });

  it('rejects premium pages', () => {
    expect(() => normalizeYoutubePresetUrl('https://www.youtube.com/musicpremium')).toThrow(
      'This is a Premium or login page, not a preset.'
    );
  });
});

describe('isAllowedYoutubePresetUrl', () => {
  it('returns true for supported URLs', () => {
    expect(isAllowedYoutubePresetUrl('https://music.youtube.com/watch?v=VIDEO123')).toBe(true);
  });

  it('returns false for unsupported URLs', () => {
    expect(isAllowedYoutubePresetUrl('https://example.com/watch?v=VIDEO123')).toBe(false);
  });
});

import { describe, expect, it } from 'vitest';
import { defaultPrefs, readPrefs } from './prefs';

const fallback = defaultPrefs({ standalone: false, narrow: false });

describe('defaultPrefs', () => {
  it('is a list on a desktop and on a phone in a browser tab', () => {
    expect(defaultPrefs({ standalone: false, narrow: true }).layout).toBe('list');
    expect(defaultPrefs({ standalone: false, narrow: false }).layout).toBe('list');
  });

  it('is a shelf for an installed app on a phone', () => {
    expect(defaultPrefs({ standalone: true, narrow: true }).layout).toBe('shelf');
  });

  it('is still a list for an installed app on a wide screen', () => {
    expect(defaultPrefs({ standalone: true, narrow: false }).layout).toBe('list');
  });

  it('starts with s5n, grouped, following the system', () => {
    expect(fallback).toEqual({
      layout: 'list',
      grouping: 'by-job',
      theme: 's5n',
      appearance: 'system'
    });
  });
});

describe('readPrefs', () => {
  it('reads a full profile', () => {
    const stored = JSON.stringify({
      layout: 'shelf',
      grouping: 'one-list',
      theme: 'gruvbox',
      appearance: 'dark'
    });
    expect(readPrefs(stored, fallback)).toEqual({
      layout: 'shelf',
      grouping: 'one-list',
      theme: 'gruvbox',
      appearance: 'dark'
    });
  });

  it('falls back when nothing is stored', () => {
    expect(readPrefs(null, fallback)).toEqual(fallback);
  });

  it('falls back when the blob is not JSON', () => {
    expect(readPrefs('{ not json', fallback)).toEqual(fallback);
  });

  it('falls back when the blob is not an object', () => {
    expect(readPrefs('7', fallback)).toEqual(fallback);
    expect(readPrefs('null', fallback)).toEqual(fallback);
  });

  it('falls back key by key, keeping what it can read', () => {
    expect(
      readPrefs(
        JSON.stringify({ layout: 'shelf', grouping: 'sideways', theme: 'unknown' }),
        fallback
      )
    ).toEqual({ ...fallback, layout: 'shelf' });
  });
});

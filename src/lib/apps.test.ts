import { describe, expect, it } from 'vitest';
import type { App } from './api.gen';
import { filterApps, groupApps, initial, matches, whereText } from './apps';

function app(overrides: Partial<App> & Pick<App, 'id' | 'title' | 'group'>): App {
  return { app: overrides.app ?? overrides.id, href: `/${overrides.id}`, ...overrides } as App;
}

const apps: App[] = [
  app({ id: 'tautulli', title: 'Tautulli', group: 'media' }),
  app({ id: 'sonarr-4k', title: 'Sonarr 4K', group: 'library' }),
  app({ id: 'qbittorrent', title: 'qBittorrent', group: 'torrent' })
];

describe('groupApps', () => {
  it('puts the groups in the contract order and drops the empty ones', () => {
    expect(groupApps(apps).map((section) => section.group)).toEqual([
      'torrent',
      'library',
      'media'
    ]);
  });

  it('keeps the apps in the order they arrived', () => {
    const [torrent] = groupApps([...apps, app({ id: 'qui', title: 'qui', group: 'torrent' })]);
    expect(torrent.apps.map((entry) => entry.id)).toEqual(['qbittorrent', 'qui']);
  });

  it('labels a section for people', () => {
    expect(groupApps(apps)[1].label).toBe('Library');
  });

  it('renders no section when no app is in it', () => {
    expect(groupApps([])).toEqual([]);
  });
});

describe('the filter', () => {
  it('matches a title anywhere, case-insensitively', () => {
    expect(matches(apps[1], 'SONARR')).toBe(true);
    expect(matches(apps[2], 'bittorrent')).toBe(true);
  });

  it('matches an id as well as a title', () => {
    expect(matches(apps[1], '4k')).toBe(true);
    expect(matches(apps[1], 'sonarr-4k')).toBe(true);
  });

  it('matches nothing outside the title and the id', () => {
    expect(matches(apps[1], 'library')).toBe(false);
    expect(matches(apps[1], 'https://')).toBe(false);
  });

  it('does not match the version', () => {
    const pinned: App = { ...apps[1], version: '4.0.15' };
    expect(matches(pinned, '4.0.15')).toBe(false);
    expect(matches(pinned, 'sonarr')).toBe(true);
  });

  it('keeps everything for an empty or blank query', () => {
    expect(filterApps(apps, '')).toEqual(apps);
    expect(filterApps(apps, '   ')).toEqual(apps);
  });

  it('keeps the order of matches', () => {
    expect(filterApps(apps, 'arr').map((entry) => entry.id)).toEqual(['sonarr-4k']);
    expect(filterApps(apps, 'q').map((entry) => entry.id)).toEqual(['qbittorrent']);
    expect(filterApps(apps, 'u').map((entry) => entry.id)).toEqual(['tautulli']);
  });
});

describe('whereText', () => {
  it('shows a path on this host as written', () => {
    expect(whereText('/sonarr-4k')).toBe('/sonarr-4k');
  });

  it('shows the host of another host with an arrow', () => {
    expect(whereText('https://plex.example.com')).toBe('plex.example.com ↗');
    expect(whereText('https://plex.example.com/web/index.html')).toBe('plex.example.com ↗');
  });

  it('falls back to the raw href when it is not a URL', () => {
    expect(whereText('https://')).toBe('https://');
  });
});

describe('initial', () => {
  it('is the first letter, capitalised', () => {
    expect(initial('qBittorrent')).toBe('Q');
    expect(initial('sonarr 4K')).toBe('S');
  });

  it('survives an empty title', () => {
    expect(initial('')).toBe('?');
  });
});

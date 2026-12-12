import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { App } from './api.gen';
import { APP_ICONS, iconFor, iconSrc } from './icons';

const files = readdirSync(new URL('../../static/apps/', import.meta.url)).filter((name) =>
  /\.(svg|png)$/.test(name)
);

function app(overrides: Partial<App> & Pick<App, 'id' | 'app'>): App {
  return { title: overrides.id, group: 'library', href: `/${overrides.id}`, ...overrides } as App;
}

describe('the icon table', () => {
  it('has a file for every entry, and the file is in static/apps', () => {
    for (const [id, icon] of Object.entries(APP_ICONS)) {
      expect(files, `${id} names a file`).toContain(icon.file);
    }
  });

  it('lists every file in static/apps', () => {
    const named = new Set(Object.values(APP_ICONS).map((icon) => icon.file));
    expect(files.filter((file) => !named.has(file))).toEqual([]);
  });

  it('names a file by its catalog id', () => {
    expect(APP_ICONS.sonarr.file).toBe('sonarr.svg');
    expect(APP_ICONS.jackett.file).toBe('jackett.png');
  });

  it('gives a plate only to the marks that need one', () => {
    expect(APP_ICONS.sonarr.plate).toBe('dark');
    expect(APP_ICONS.autobrr.plate).toBe('dark');
    expect(APP_ICONS.jackett.plate).toBe('light');
    const plated = Object.entries(APP_ICONS)
      .filter(([, icon]) => icon.plate)
      .map(([id]) => id);
    expect(plated.sort()).toEqual(['autobrr', 'jackett', 'radarr', 'sonarr', 'tautulli']);
  });
});

describe('iconFor', () => {
  it('picks the icon of the catalog entry, so a second instance shares it', () => {
    const sonarr4k = app({ id: 'sonarr-4k', app: 'sonarr', title: 'Sonarr 4K' });
    expect(iconFor(sonarr4k)).toBe(APP_ICONS.sonarr);
  });

  it('has no icon for an app it does not know', () => {
    expect(iconFor(app({ id: 'rtorrent', app: 'rtorrent' }))).toBeUndefined();
    expect(iconFor(app({ id: 'example', app: 'example' }))).toBeUndefined();
  });
});

describe('iconSrc', () => {
  it('serves the file from static/apps', () => {
    expect(iconSrc(APP_ICONS.sonarr)).toBe('/apps/sonarr.svg');
    expect(iconSrc(APP_ICONS.emby)).toBe('/apps/emby.png');
  });
});

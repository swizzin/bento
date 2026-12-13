import { describe, expect, it } from 'vitest';
import type { App, AppStatus } from './api.gen';
import { clock, mastheadLine, noteFor, problemCount, summaryLine } from './status';

function app(id: string, title: string): App {
  return { id, app: id, title, group: 'tools', href: `/${id}` };
}

function status(id: string, state: AppStatus['state'], since = '2026-12-12T10:42:00Z'): AppStatus {
  return { id, state, since };
}

const titles = [
  app('qbittorrent', 'qBittorrent'),
  app('tautulli', 'Tautulli'),
  app('bazarr', 'Bazarr')
];

const at = () => '10:42';

describe('noteFor', () => {
  it('says nothing while an app answers', () => {
    expect(noteFor(status('tautulli', 'up'), at)).toBeNull();
  });

  it('says nothing before the first status arrives', () => {
    expect(noteFor(undefined, at)).toBeNull();
  });

  it('names the time a down app stopped answering', () => {
    expect(noteFor(status('tautulli', 'down'), at)).toEqual({
      kind: 'down',
      text: 'not answering since 10:42',
      short: 'not answering'
    });
  });

  it('says stopped, quietly, for an app the box was asked to stop', () => {
    expect(noteFor(status('bazarr', 'stopped'), at)).toEqual({
      kind: 'starting',
      text: 'stopped',
      short: 'stopped'
    });
  });

  it('does not count a stopped app as needing a look', () => {
    const apps = [app('bazarr', 'Bazarr')];
    expect(summaryLine(apps, { bazarr: status('bazarr', 'stopped') })).toBe('1 app');
  });

  it('says starting while an app has not answered yet', () => {
    expect(noteFor(status('bazarr', 'starting'), at)).toEqual({
      kind: 'starting',
      text: 'starting',
      short: 'starting'
    });
  });
});

describe('clock', () => {
  it('is a local wall clock in HH:MM', () => {
    expect(clock('2026-12-12T08:00:00Z')).toMatch(/^\d{2}:\d{2}$/);
  });

  it('survives a timestamp it cannot read', () => {
    expect(clock('yesterday')).toBe('--:--');
  });
});

describe('summaryLine', () => {
  it('counts the apps while all of them answer', () => {
    const statuses = {
      qbittorrent: status('qbittorrent', 'up'),
      tautulli: status('tautulli', 'up'),
      bazarr: status('bazarr', 'up')
    };
    expect(summaryLine(titles, statuses)).toBe('3 apps');
  });

  it('counts an app that has not reported yet as quiet', () => {
    expect(summaryLine(titles, { tautulli: status('tautulli', 'up') })).toBe('3 apps');
  });

  it('says one app by name when it is down', () => {
    expect(summaryLine(titles, { tautulli: status('tautulli', 'down') })).toBe(
      "Tautulli isn't answering"
    );
  });

  it('says one app by name when it is starting', () => {
    expect(summaryLine(titles, { bazarr: status('bazarr', 'starting') })).toBe(
      'Bazarr is starting'
    );
  });

  it('counts the trouble when there is more than one', () => {
    expect(
      summaryLine(titles, {
        tautulli: status('tautulli', 'down'),
        bazarr: status('bazarr', 'starting')
      })
    ).toBe('2 apps need a look');
  });

  it('says 1 app, not 1 apps', () => {
    expect(summaryLine([titles[0]], {})).toBe('1 app');
  });

  it('is empty when there is nothing to count', () => {
    expect(summaryLine([], {})).toBe('');
  });
});

describe('problemCount', () => {
  it('counts only apps that have reported a problem', () => {
    expect(
      problemCount(titles, {
        tautulli: status('tautulli', 'down'),
        bazarr: status('bazarr', 'starting'),
        qbittorrent: status('qbittorrent', 'up')
      })
    ).toBe(2);
    expect(problemCount(titles, {})).toBe(0);
  });
});

describe('mastheadLine', () => {
  const apps = [app('sonarr', 'Sonarr'), app('radarr', 'Radarr'), app('plex', 'Plex')];

  it('counts the matches while filtering', () => {
    expect(mastheadLine(apps, {}, 2)).toBe('2 of 3');
  });

  it('is the summary when not filtering', () => {
    expect(mastheadLine(apps, {}, null)).toBe('3 apps');
  });

  it('keeps naming what is wrong while filtering', () => {
    expect(mastheadLine(apps, { plex: status('plex', 'down') }, 1)).toBe("Plex isn't answering");
  });

  it('puts box before everything an app is doing', () => {
    expect(mastheadLine(apps, { plex: status('plex', 'down') }, 1, 2)).toBe('box needs a look (2)');
  });

  it('says one notice without a count', () => {
    expect(mastheadLine(apps, {}, 2, 1)).toBe('box needs a look');
  });

  it('leaves the count alone when box has nothing open', () => {
    expect(mastheadLine(apps, {}, 2, 0)).toBe('2 of 3');
    expect(mastheadLine(apps, { plex: status('plex', 'down') }, null, 0)).toBe(
      "Plex isn't answering"
    );
  });
});

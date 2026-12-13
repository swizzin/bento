import { describe, expect, it } from 'vitest';
import type { Notice } from './api.gen';
import { hiddenCount, noticesLine, shownNotices, sinceLabel } from './notices';

function notice(id: string, since = '2026-12-12T14:02:00'): Notice {
  return { id, event: 'unhealthy', text: `${id} is not ready`, since };
}

const four = ['radarr', 'sonarr', 'bazarr', 'prowlarr'].map((id) => notice(id));

describe('shownNotices', () => {
  it('shows the first three in the order box sent them', () => {
    expect(shownNotices(four, false).map((notice) => notice.id)).toEqual([
      'radarr',
      'sonarr',
      'bazarr'
    ]);
  });

  it('shows every notice once the toggle is open', () => {
    expect(shownNotices(four, true).map((notice) => notice.id)).toEqual([
      'radarr',
      'sonarr',
      'bazarr',
      'prowlarr'
    ]);
  });

  it('shows what there is, up to three', () => {
    expect(shownNotices([], false)).toEqual([]);
    expect(shownNotices(four.slice(0, 2), false)).toHaveLength(2);
  });
});

describe('hiddenCount', () => {
  it('counts what the toggle hides', () => {
    expect(hiddenCount(four, false)).toBe(1);
  });

  it('hides nothing once it is open', () => {
    expect(hiddenCount(four, true)).toBe(0);
  });

  it('hides nothing at three or fewer', () => {
    expect(hiddenCount(four.slice(0, 3), false)).toBe(0);
    expect(hiddenCount([], false)).toBe(0);
  });
});

describe('noticesLine', () => {
  it('says one box needs a look without a count', () => {
    expect(noticesLine(1)).toBe('box needs a look');
  });

  it('counts them when there is more than one', () => {
    expect(noticesLine(2)).toBe('box needs a look (2)');
    expect(noticesLine(4)).toBe('box needs a look (4)');
  });

  it('says nothing with no notices', () => {
    expect(noticesLine(0)).toBe('');
  });
});

describe('sinceLabel', () => {
  const now = new Date('2026-12-12T18:00:00');

  it('gives the time for something from today', () => {
    expect(sinceLabel('2026-12-12T14:02:00', now, 'en-GB')).toBe('since 14:02');
  });

  it('names the weekday for something from earlier in the week', () => {
    expect(sinceLabel('2026-12-08T09:00:00', now, 'en-GB')).toBe('since Tue');
  });

  it('gives the date for something older', () => {
    expect(sinceLabel('2026-12-03T09:00:00', now, 'en-GB')).toBe('since 3 Dec');
  });

  it('follows the reader’s clock: twelve-hour where the locale does', () => {
    expect(sinceLabel('2026-12-12T14:02:00', now, 'en-US')).toMatch(/^since 02:02[\s\u202f]PM$/);
  });

  it('says nothing for a timestamp it cannot read', () => {
    expect(sinceLabel('yesterday', now)).toBe('');
  });
});

import type { Notice } from './api.gen';

/** How many notices the banner shows before its "N more" toggle. */
export const NOTICE_LIMIT = 3;

/**
 * The notices to draw: box sends them oldest first, and the banner keeps that
 * order, clipping to the limit until the reader opens the toggle.
 */
export function shownNotices(notices: Notice[], expanded: boolean): Notice[] {
  return expanded ? notices : notices.slice(0, NOTICE_LIMIT);
}

/** How many notices the toggle is hiding. */
export function hiddenCount(notices: Notice[], expanded: boolean): number {
  if (expanded) return 0;
  return Math.max(0, notices.length - NOTICE_LIMIT);
}

/**
 * The masthead's line while box has open notices: the box, not one app, is what
 * needs a person, so this outranks both the app's problem and the filter's count.
 */
export function noticesLine(count: number): string {
  if (count <= 0) return '';
  return count === 1 ? 'box needs a look' : `box needs a look (${count})`;
}

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

function format(date: Date, options: Intl.DateTimeFormatOptions, locale?: string): string {
  return new Intl.DateTimeFormat(locale, options).format(date);
}

/**
 * When a notice opened, as the banner says it: the clock for today, the weekday
 * within the week, the date before that. The reader's locale, 24-hour where the
 * locale is; empty for a timestamp that cannot be read, so the row stays quiet.
 */
export function sinceLabel(iso: string, now: Date = new Date(), locale?: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  if (date.toDateString() === now.toDateString()) {
    return `since ${format(date, { hour: '2-digit', minute: '2-digit' }, locale)}`;
  }
  if (now.getTime() - date.getTime() < WEEK_MS) {
    return `since ${format(date, { weekday: 'short' }, locale)}`;
  }
  return `since ${format(date, { day: 'numeric', month: 'short' }, locale)}`;
}

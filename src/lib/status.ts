import type { App, AppStatus } from './api.gen';
import { noticesLine } from './notices';

export type StatusMap = Record<string, AppStatus | undefined>;

export interface Note {
  kind: 'down' | 'starting';
  /** The full sentence: "not answering since 10:42", "starting". */
  text: string;
  /** The shelf has one line under the name, so it says only what is wrong. */
  short: string;
}

const HHMM = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23'
});

/** Local wall-clock time, HH:MM. Local means the reader's timezone, not locale. */
export function clock(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? '--:--' : HHMM.format(date);
}

/** The row's note, or null while the app is up (or has not reported yet). */
export function noteFor(
  status: AppStatus | undefined,
  at: (iso: string) => string = clock
): Note | null {
  if (!status || status.state === 'up') return null;
  if (status.state === 'starting') return { kind: 'starting', text: 'starting', short: 'starting' };
  // Stopped on purpose: said quietly, like starting, and nothing to fix.
  if (status.state === 'stopped') return { kind: 'starting', text: 'stopped', short: 'stopped' };
  return {
    kind: 'down',
    text: `not answering since ${at(status.since)}`,
    short: 'not answering'
  };
}

/** Whether an app is wrong: not answering, or not yet. Stopped on purpose is not. */
function needsALook(status: AppStatus | undefined): boolean {
  return status !== undefined && (status.state === 'down' || status.state === 'starting');
}

/** How many apps are not answering or not yet answering. */
export function problemCount(apps: App[], statuses: StatusMap): number {
  return apps.filter((app) => {
    const status = statuses[app.id];
    return needsALook(status);
  }).length;
}

/**
 * The masthead's one line: silent about everything that works, and specific
 * when one thing does not.
 */
export function summaryLine(apps: App[], statuses: StatusMap): string {
  const total = apps.length;
  if (total === 0) return '';
  const wrong = apps.filter((app) => needsALook(statuses[app.id]));
  if (wrong.length === 0) return total === 1 ? '1 app' : `${total} apps`;
  if (wrong.length > 1) return `${wrong.length} apps need a look`;
  const [app] = wrong;
  const status = statuses[app.id];
  return status?.state === 'starting' ? `${app.title} is starting` : `${app.title} isn't answering`;
}

/**
 * The masthead's line: box's open notices first; else, while filtering, how many
 * apps match ("2 of 12"); otherwise the summary. Something wrong outranks the
 * count, so a filter never hides it.
 */
export function mastheadLine(
  apps: App[],
  statuses: StatusMap,
  matched: number | null,
  noticeCount = 0
): string {
  if (noticeCount > 0) return noticesLine(noticeCount);
  if (matched === null || problemCount(apps, statuses) > 0) return summaryLine(apps, statuses);
  return `${matched} of ${apps.length}`;
}

import { defaultPrefs, readPrefs, STORAGE_KEY } from './prefs';
import type { Grouping, Layout, Prefs } from './prefs';
import type { Appearance } from './themes';

function mediaMatches(query: string): boolean {
  try {
    return typeof matchMedia === 'function' && matchMedia(query).matches;
  } catch {
    return false;
  }
}

function load(): Prefs {
  const fallback = defaultPrefs({
    standalone: mediaMatches('(display-mode: standalone)'),
    narrow: mediaMatches('(max-width: 639px)')
  });
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch {
    // Storage can be denied; the defaults still work for this visit.
  }
  return readPrefs(raw, fallback);
}

export const prefs = $state<Prefs>(load());

/** localStorage can be denied or full, and the app must not care. */
function save(): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // See above.
  }
}

export function setLayout(layout: Layout): void {
  prefs.layout = layout;
  save();
}

export function setGrouping(grouping: Grouping): void {
  prefs.grouping = grouping;
  save();
}

export function setTheme(theme: string): void {
  prefs.theme = theme;
  save();
}

/** Drops this device's pick, so the page follows the box's theme again. */
export function useBoxTheme(): void {
  prefs.theme = null;
  save();
}

export function setAppearance(appearance: Appearance): void {
  prefs.appearance = appearance;
  save();
}

/** Whether the system is in dark mode right now; "system" follows this live. */
export const system = $state({ dark: false });

/** Starts following prefers-color-scheme; returns the teardown. */
export function watchSystem(): () => void {
  if (typeof matchMedia !== 'function') return () => {};
  const query = matchMedia('(prefers-color-scheme: dark)');
  system.dark = query.matches;
  const onChange = (event: MediaQueryListEvent) => {
    system.dark = event.matches;
  };
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

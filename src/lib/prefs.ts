import type { Appearance } from './themes';
import { themeExists } from './themes';

export type Layout = 'list' | 'shelf';
export type Grouping = 'by-job' | 'one-list';

export interface Prefs {
  layout: Layout;
  grouping: Grouping;
  /** The theme this device picked; null follows the box's theme. */
  theme: string | null;
  appearance: Appearance;
}

export const STORAGE_KEY = 'bento';

/**
 * A phone that was installed to the home screen opens as a shelf; anything
 * else, and every wide screen, opens as a list.
 */
export function defaultPrefs({
  standalone,
  narrow
}: {
  standalone: boolean;
  narrow: boolean;
}): Prefs {
  return {
    layout: standalone && narrow ? 'shelf' : 'list',
    grouping: 'by-job',
    theme: null,
    appearance: 'system'
  };
}

function isLayout(value: unknown): value is Layout {
  return value === 'list' || value === 'shelf';
}

function isGrouping(value: unknown): value is Grouping {
  return value === 'by-job' || value === 'one-list';
}

function isAppearance(value: unknown): value is Appearance {
  return value === 'system' || value === 'light' || value === 'dark';
}

/** A stored blob with anything unrecognised in it falls back, key by key. */
export function readPrefs(raw: string | null, fallback: Prefs): Prefs {
  if (!raw) return fallback;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return fallback;
  }
  if (typeof parsed !== 'object' || parsed === null) return fallback;
  const stored = parsed as Record<string, unknown>;
  return {
    layout: isLayout(stored.layout) ? stored.layout : fallback.layout,
    grouping: isGrouping(stored.grouping) ? stored.grouping : fallback.grouping,
    theme: stored.theme === null ? null : themeExists(stored.theme) ? stored.theme : fallback.theme,
    appearance: isAppearance(stored.appearance) ? stored.appearance : fallback.appearance
  };
}

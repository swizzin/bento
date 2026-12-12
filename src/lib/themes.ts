import themes from './themes.json';

export interface Palette {
  name: string;
  bg: string;
  fg: string;
  muted: string;
  dim: string;
  accent: string;
  good: string;
  bad: string;
  onAccent: string;
}

export interface ThemePair {
  name: string;
  dark: Palette;
  light: Palette;
}

export type Appearance = 'system' | 'light' | 'dark';

/** box's eight pairs, in the order the settings sheet shows them. */
export const THEMES: ThemePair[] = themes.themes;

export function pairFor(name: string): ThemePair {
  return THEMES.find((theme) => theme.name === name) ?? THEMES[0];
}

export function isDark(appearance: Appearance, systemDark: boolean): boolean {
  if (appearance === 'system') return systemDark;
  return appearance === 'dark';
}

export interface ThemeChoice {
  /** The pair's name. */
  name: string;
  /** A pinned variant fixes the side; a bare pair follows the device's appearance. */
  side: 'light' | 'dark' | null;
}

/** Reads a pair name, or a pinned `<pair>-<variant>` name, as its pair and side. */
export function parseTheme(value: string | null | undefined): ThemeChoice | null {
  if (!value) return null;
  const pair = THEMES.find((theme) => theme.name === value);
  if (pair) return { name: pair.name, side: null };
  for (const theme of THEMES) {
    if (`${theme.name}-${theme.dark.name}` === value) return { name: theme.name, side: 'dark' };
    if (`${theme.name}-${theme.light.name}` === value) return { name: theme.name, side: 'light' };
  }
  return null;
}

/** This device's pick, else the box's theme, else s5n. */
export function resolveTheme(
  device: string | null | undefined,
  box: string | undefined
): ThemeChoice {
  return parseTheme(device) ?? parseTheme(box) ?? { name: THEMES[0].name, side: null };
}

/** Whether a stored value names a theme this build knows. */
export function themeExists(value: unknown): value is string {
  return typeof value === 'string' && parseTheme(value) !== null;
}

export function paletteFor(name: string, dark: boolean): Palette {
  const pair = pairFor(name);
  return dark ? pair.dark : pair.light;
}

const VARS: Record<keyof Omit<Palette, 'name'>, string> = {
  bg: '--bg',
  fg: '--fg',
  muted: '--muted',
  dim: '--dim',
  accent: '--accent',
  good: '--good',
  bad: '--bad',
  onAccent: '--on-accent'
};

/** Writes the palette onto an element as the design's custom properties. */
export function applyPalette(el: HTMLElement, palette: Palette, dark: boolean): void {
  el.style.setProperty('color-scheme', dark ? 'dark' : 'light');
  el.dataset.mode = dark ? 'dark' : 'light';
  for (const [key, prop] of Object.entries(VARS)) {
    el.style.setProperty(prop, palette[key as keyof typeof VARS]);
  }
  el.style.setProperty(
    '--raised',
    dark ? 'color-mix(in oklab, var(--bg) 92%, white)' : 'color-mix(in oklab, var(--bg) 70%, white)'
  );
  el.style.setProperty('--hover', 'color-mix(in oklab, var(--raised) 88%, var(--accent))');
}

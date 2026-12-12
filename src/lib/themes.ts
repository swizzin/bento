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

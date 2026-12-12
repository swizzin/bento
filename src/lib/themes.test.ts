import { describe, expect, it } from 'vitest';
import { isDark, paletteFor, pairFor, resolveTheme, THEMES } from './themes';

describe('THEMES', () => {
  it('has box\u2019s eight pairs with s5n first and minimal second', () => {
    expect(THEMES.map((theme) => theme.name)).toEqual([
      's5n',
      'minimal',
      'swizzin',
      'catppuccin',
      'solarized',
      'gruvbox',
      'nord',
      'dracula'
    ]);
  });

  it('gives every pair a light and a dark variant', () => {
    for (const theme of THEMES) {
      expect(theme.dark.bg).toMatch(/^#[0-9a-f]{6}$/i);
      expect(theme.light.bg).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });
});

describe('pairFor', () => {
  it('finds a pair by name', () => {
    expect(pairFor('dracula').dark.accent).toBe('#FF79C6');
  });

  it('falls back to s5n for a name it does not know', () => {
    expect(pairFor('nope').name).toBe('s5n');
  });
});

describe('isDark', () => {
  it('follows the system in system mode', () => {
    expect(isDark('system', true)).toBe(true);
    expect(isDark('system', false)).toBe(false);
  });

  it('obeys an explicit choice whatever the system says', () => {
    expect(isDark('light', true)).toBe(false);
    expect(isDark('dark', false)).toBe(true);
  });
});

describe('paletteFor', () => {
  it('picks the variant that is showing', () => {
    expect(paletteFor('minimal', true).bg).toBe('#000000');
    expect(paletteFor('minimal', false).bg).toBe('#FFFFFF');
  });

  it('names the variant after the palette, not the pair', () => {
    expect(paletteFor('catppuccin', true).name).toBe('mocha');
  });
});

describe('resolveTheme', () => {
  it('lets this device’s pick win over the box’s', () => {
    expect(resolveTheme('dracula', 'minimal')).toEqual({ name: 'dracula', side: null });
  });

  it('uses the box’s theme until this device picks one', () => {
    expect(resolveTheme(null, 'minimal')).toEqual({ name: 'minimal', side: null });
  });

  it('falls back to s5n with neither', () => {
    expect(resolveTheme(null, undefined)).toEqual({ name: 's5n', side: null });
  });

  it('reads a pinned variant as its pair and its side', () => {
    expect(resolveTheme(null, 'catppuccin-mocha')).toEqual({ name: 'catppuccin', side: 'dark' });
    expect(resolveTheme('swizzin-flatly', undefined)).toEqual({
      name: 'swizzin',
      side: 'light'
    });
    expect(resolveTheme('nord-snow-storm', 'gruvbox')).toEqual({
      name: 'nord',
      side: 'light'
    });
  });

  it('skips a name it does not know', () => {
    expect(resolveTheme('nope', 'nord')).toEqual({ name: 'nord', side: null });
    expect(resolveTheme('', 'solarized')).toEqual({ name: 'solarized', side: null });
  });

  it('knows every pair’s pinned variant', () => {
    for (const theme of THEMES) {
      expect(resolveTheme(null, `${theme.name}-${theme.dark.name}`)).toEqual({
        name: theme.name,
        side: 'dark'
      });
      expect(resolveTheme(null, `${theme.name}-${theme.light.name}`)).toEqual({
        name: theme.name,
        side: 'light'
      });
    }
  });
});

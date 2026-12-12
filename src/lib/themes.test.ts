import { describe, expect, it } from 'vitest';
import { isDark, paletteFor, pairFor, THEMES } from './themes';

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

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

// The banner's rule and flag are --bad leaned 75% toward the theme's ink, mixed
// in oklab as --raised is, because --bad alone falls under 3:1 on nord's and
// solarized's dark grounds. This is the check that lean exists for.
const BAD_WEIGHT = 0.75;

type Rgb = [number, number, number];

function srgb(hex: string): Rgb {
  return [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255) as Rgb;
}

function linear(c: number): number {
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function encoded(c: number): number {
  return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
}

function toOklab(rgb: Rgb): Rgb {
  const [r, g, b] = rgb.map(linear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  ];
}

function fromOklab([L, a, b]: Rgb): Rgb {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const rgb: Rgb = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s
  ];
  return rgb.map((c) => Math.min(1, Math.max(0, encoded(c)))) as Rgb;
}

/** `mix(first, second, weight)`: first at `weight`, second the remainder. */
function mix(first: string, second: string, weight: number): Rgb {
  const a = toOklab(srgb(first));
  const b = toOklab(srgb(second));
  return fromOklab(a.map((v, at) => v * weight + b[at] * (1 - weight)) as Rgb);
}

function luminance(rgb: Rgb): number {
  const [r, g, b] = rgb.map(linear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: Rgb, b: Rgb): number {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
}

describe('the banner', () => {
  it('keeps its rule at 3:1 on --raised in every palette', () => {
    const dim = [];
    for (const theme of THEMES) {
      for (const dark of [true, false]) {
        const palette = dark ? theme.dark : theme.light;
        const raised = mix('#FFFFFF', palette.bg, dark ? 0.08 : 0.3);
        const flag = mix(palette.bad, palette.fg, BAD_WEIGHT);
        const ratio = contrast(flag, raised);
        if (ratio < 3) dim.push(`${theme.name} ${dark ? 'dark' : 'light'}: ${ratio.toFixed(2)}`);
      }
    }
    expect(dim).toEqual([]);
  });
});

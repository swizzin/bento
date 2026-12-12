import { describe, expect, it } from 'vitest';
import { mayReload, signedOut } from './session';

describe('signedOut', () => {
  it('is an opaque redirect: the edge sent the call to its login', () => {
    expect(signedOut({ type: 'opaqueredirect', status: 0 })).toBe(true);
  });
  it('is a 401', () => {
    expect(signedOut({ type: 'basic', status: 401 })).toBe(true);
  });
  it('is not a 200 or a 500', () => {
    expect(signedOut({ type: 'basic', status: 200 })).toBe(false);
    expect(signedOut({ type: 'basic', status: 500 })).toBe(false);
  });
});

describe('mayReload', () => {
  const store = () => {
    const m = new Map<string, string>();
    return {
      getItem: (k: string) => m.get(k) ?? null,
      setItem: (k: string, v: string) => void m.set(k, v)
    };
  };
  it('reloads once, then not again within 30 s', () => {
    const s = store();
    expect(mayReload(100_000, s)).toBe(true);
    expect(mayReload(110_000, s)).toBe(false);
    expect(mayReload(131_000, s)).toBe(true);
  });
  it('reloads without storage', () => {
    expect(mayReload(1, null)).toBe(true);
  });
});

import { describe, expect, it } from 'vitest';
import { releaseLabel } from './meta';

describe('releaseLabel', () => {
  it('names the box release the settings sheet sits in', () => {
    expect(releaseLabel('0.9.0')).toBe('s5n 0.9.0');
  });

  it('prints nothing when the box did not say', () => {
    expect(releaseLabel(undefined)).toBeNull();
    expect(releaseLabel('')).toBeNull();
  });
});

import { describe, expect, it } from 'vitest';
import { MARK_HEIGHT, MARK_WIDTH, PIECES, STEP } from './wordmark';

describe('the wordmark', () => {
  it('is a 17 by 7 grid of pieces, six units each with a one unit gap', () => {
    expect(PIECES).toHaveLength(17 * 7);
    expect(MARK_WIDTH).toBe(17 * STEP - 1);
    expect(MARK_HEIGHT).toBe(7 * STEP - 1);
  });

  it('lights 42 pieces, the s, the 5 and the n', () => {
    expect(PIECES.filter((piece) => piece.lit)).toHaveLength(42);
  });

  it('leaves the column between two letters unlit', () => {
    for (const column of [5, 11]) {
      const pieces = PIECES.filter((piece) => piece.x === column * STEP);
      expect(pieces).toHaveLength(7);
      expect(pieces.every((piece) => !piece.lit)).toBe(true);
    }
  });

  it('never writes outside the view box', () => {
    for (const piece of PIECES) {
      expect(piece.x).toBeGreaterThanOrEqual(0);
      expect(piece.y).toBeGreaterThanOrEqual(0);
      expect(piece.x).toBeLessThan(MARK_WIDTH);
      expect(piece.y).toBeLessThan(MARK_HEIGHT);
    }
  });
});

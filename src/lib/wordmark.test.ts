import { describe, expect, it } from 'vitest';
import {
  FILL_MS,
  FILL_ORDER,
  MARK_HEIGHT,
  MARK_WIDTH,
  PIECES,
  STEP,
  fillDelay,
  fillOrder
} from './wordmark';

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

describe('the fill schedule', () => {
  const lit = PIECES.filter((piece) => piece.lit);

  it('lights every lit piece within about 400 ms, the first at once and the last at the end', () => {
    const delays = lit.map((piece) => fillDelay(piece) ?? -1);
    expect(Math.min(...delays)).toBe(0);
    expect(Math.max(...delays)).toBe(FILL_MS);
    expect(new Set(delays).size).toBe(lit.length);
  });

  it('is the same order on every load', () => {
    expect(lit.map((piece) => fillDelay(piece))).toEqual(lit.map((piece) => fillDelay(piece)));
    expect(FILL_ORDER).toEqual(fillOrder());
  });

  // Pieces arrive out of order, as a torrent's do: a sweep by column reads as a progress bar.
  it('scatters the pieces rather than sweeping across the mark', () => {
    const columns = lit.map((piece) => piece.x / STEP);
    const delays = lit.map((piece) => fillDelay(piece) ?? -1);
    expect(Math.abs(rankCorrelation(columns, delays))).toBeLessThan(0.3);
  });

  it('never lights an unlit piece', () => {
    expect(fillDelay(PIECES.find((piece) => !piece.lit)!)).toBeNull();
  });
});

function ranks(values: number[]): number[] {
  const order = values.map((value, index) => [value, index] as const).sort((a, b) => a[0] - b[0]);
  const out = new Array<number>(values.length);
  order.forEach(([, index], rank) => (out[index] = rank));
  return out;
}

function rankCorrelation(a: number[], b: number[]): number {
  const ra = ranks(a);
  const rb = ranks(b);
  const n = a.length;
  const d2 = ra.reduce((sum, r, i) => sum + (r - rb[i]) ** 2, 0);
  return 1 - (6 * d2) / (n * (n * n - 1));
}

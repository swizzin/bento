/** The A2 wordmark: 5x7 glyphs, 6-unit pieces, a 1-unit gap and one unlit column between letters. */
const GLYPHS: Record<string, string[]> = {
  s: ['.....', '.####', '#....', '.###.', '....#', '####.', '.....'],
  five: ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.'],
  n: ['.....', '####.', '#...#', '#...#', '#...#', '#...#', '.....']
};

export const PIECE = 6;
export const STEP = 7;
export const LETTERS = ['s', 'five', 'n'];

export interface Piece {
  x: number;
  y: number;
  lit: boolean;
}

function build(): Piece[] {
  const pieces: Piece[] = [];
  LETTERS.forEach((glyph, index) => {
    const rows = GLYPHS[glyph];
    const columns = index === 2 ? 5 : 6;
    rows.forEach((row, y) => {
      for (let column = 0; column < columns; column += 1) {
        pieces.push({
          x: (index * 6 + column) * STEP,
          y: y * STEP,
          lit: column < 5 && row[column] === '#'
        });
      }
    });
  });
  return pieces;
}

export const PIECES: Piece[] = build();
export const MARK_WIDTH = 17 * STEP - 1;
export const MARK_HEIGHT = 7 * STEP - 1;

/** How long the fill takes, from the first piece to the last. */
export const FILL_MS = 400;

/** The fill's seed: fixed, so the mark completes the same way on every load. */
const SEED = 0x5e5;

/** mulberry32: a small seeded generator, enough to shuffle 42 pieces. */
function generator(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * The order the lit pieces arrive in: a seeded shuffle, so they come out of order the way a
 * torrent's pieces do, and identically every time. Each entry is an index into PIECES.
 */
export function fillOrder(): number[] {
  const lit = PIECES.flatMap((piece, index) => (piece.lit ? [index] : []));
  const next = generator(SEED);
  for (let i = lit.length - 1; i > 0; i -= 1) {
    const j = Math.floor(next() * (i + 1));
    [lit[i], lit[j]] = [lit[j], lit[i]];
  }
  return lit;
}

export const FILL_ORDER: number[] = fillOrder();

const DELAYS = new Map<Piece, number>(
  FILL_ORDER.map((index, rank) => [
    PIECES[index],
    Math.round((rank / (FILL_ORDER.length - 1)) * FILL_MS)
  ])
);

/** How long after the snapshot a lit piece turns on; null for an unlit one. */
export function fillDelay(piece: Piece): number | null {
  return DELAYS.get(piece) ?? null;
}

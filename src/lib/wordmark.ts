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

/** The mark's columns; the sweep crosses them left to right. */
export const COLUMNS = 17;
/** How long the sweep takes from the first column to the last. */
export const FILL_MS = 400;

/** The column a piece sits in. */
export function columnOf(piece: Piece): number {
  return Math.round(piece.x / STEP);
}

/** How long after the snapshot a piece lights: its column, spread over FILL_MS. */
export function fillDelay(column: number): number {
  const clamped = Math.min(COLUMNS - 1, Math.max(0, column));
  return Math.round((clamped / (COLUMNS - 1)) * FILL_MS);
}

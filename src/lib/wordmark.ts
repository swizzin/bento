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

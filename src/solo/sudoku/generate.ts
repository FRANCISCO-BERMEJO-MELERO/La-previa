import { shuffled, type Random } from '../random';
import { candidates, CELLS, DIGITS, UNITS, type Board } from './board';

export const levels = ['facil', 'medio', 'dificil'] as const;
export type Level = (typeof levels)[number];

/** Números puestos a los que se intenta llegar. */
const TARGET_GIVENS: Record<Level, number> = { facil: 42, medio: 33, dificil: 27 };

export type Puzzle = { given: number[]; solution: number[] };

/** La casilla vacía con menos opciones: por ahí se prueba antes. */
function tightestCell(board: Board): { cell: number; options: number[] } | null {
  let best: { cell: number; options: number[] } | null = null;
  for (const cell of CELLS) {
    if (board[cell] !== 0) continue;
    const options = candidates(board, cell);
    if (!best || options.length < best.options.length) best = { cell, options };
    if (best.options.length <= 1) break;
  }
  return best;
}

/** Hasta `limit` soluciones del tablero, probando los números en el orden que diga `order`. */
function solutions(
  board: Board,
  limit: number,
  order: (digits: number[]) => number[] = (digits) => digits,
): number[][] {
  const next = tightestCell(board);
  if (!next) return [[...board]];
  const found: number[][] = [];
  for (const digit of order(next.options)) {
    found.push(...solutions(board.with(next.cell, digit), limit - found.length, order));
    if (found.length >= limit) break;
  }
  return found;
}

export function hasSingleSolution(board: Board): boolean {
  return solutions(board, 2).length === 1;
}

/**
 * Si sale sin adivinar ni apuntar nada: siempre hay una casilla con un solo número posible, o un
 * número con una sola casilla posible en su fila, su columna o su cuadro.
 */
export function solvesWithSingles(given: Board): boolean {
  const board = [...given];
  let advanced = true;
  while (advanced) {
    advanced = false;
    for (const cell of CELLS) {
      const [only, ...rest] = board[cell] === 0 ? candidates(board, cell) : [];
      if (only === undefined || rest.length > 0) continue;
      board[cell] = only;
      advanced = true;
    }
    for (const unit of UNITS) {
      for (const digit of DIGITS) {
        if (unit.some((cell) => board[cell] === digit)) continue;
        const places = unit.filter(
          (cell) => board[cell] === 0 && candidates(board, cell).includes(digit),
        );
        const [place] = places;
        if (place === undefined || places.length > 1) continue;
        board[place] = digit;
        advanced = true;
      }
    }
  }
  return !board.includes(0);
}

function carve(solution: Board, level: Level, random: Random): number[] {
  let board = [...solution];
  let givens = CELLS.length;
  // Se quitan de dos en dos, simétricos respecto al centro, como en los sudokus de periódico.
  for (const cell of shuffled(CELLS.slice(0, 41), random)) {
    if (givens <= TARGET_GIVENS[level]) break;
    const mirror = CELLS.length - 1 - cell;
    const without = board.with(cell, 0).with(mirror, 0);
    const valid = level === 'dificil' ? hasSingleSolution(without) : solvesWithSingles(without);
    if (!valid) continue;
    board = without;
    givens -= cell === mirror ? 1 : 2;
  }
  return board;
}

/** Un sudoku de solución única. Fácil y medio salen sin adivinar; el difícil, no. */
export function generatePuzzle(level: Level, random: Random): Puzzle {
  for (;;) {
    const [solution] = solutions(
      CELLS.map(() => 0),
      1,
      (digits) => shuffled(digits, random),
    );
    if (!solution) continue;
    const given = carve(solution, level, random);
    if (level !== 'dificil' || !solvesWithSingles(given)) return { given, solution };
  }
}

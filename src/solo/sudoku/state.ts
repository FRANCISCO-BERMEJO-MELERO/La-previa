import { z } from 'zod';
import type { Random } from '../random';
import { createSavedGame } from '../saved';
import { CELLS, isRepeated, peersOf } from './board';
import { generatePuzzle, levels, type Level } from './generate';

const boardSchema = z.array(z.int().min(0).max(9)).length(CELLS.length);
const entriesSchema = z.object({
  values: boardSchema,
  /** Números apuntados en pequeño en cada casilla, de menor a mayor. */
  notes: z.array(z.array(z.int().min(1).max(9))).length(CELLS.length),
});

const sudokuSchema = entriesSchema
  .extend({
    level: z.enum(levels),
    given: boardSchema,
    solution: boardSchema,
    /** Cómo estaba el tablero antes de cada cambio, del más antiguo al último. */
    history: z.array(entriesSchema),
  })
  .refine(
    ({ given, solution, values, history }) =>
      CELLS.every((cell) => solution[cell] !== 0 && !isRepeated(solution, cell)) &&
      [{ values }, { values: solution }, ...history].every((entry) =>
        CELLS.every((cell) => given[cell] === 0 || given[cell] === entry.values[cell]),
      ),
  );

export type Sudoku = z.infer<typeof sudokuSchema>;

export const savedSudoku = createSavedGame('la-previa:sudoku', sudokuSchema);

export function newSudoku(level: Level, random: Random): Sudoku {
  const { given, solution } = generatePuzzle(level, random);
  return { level, given, solution, values: given, notes: CELLS.map(() => []), history: [] };
}

export function isSolved({ values, solution }: Sudoku): boolean {
  return CELLS.every((cell) => values[cell] === solution[cell]);
}

export function isGiven({ given }: Sudoku, cell: number): boolean {
  return given[cell] !== 0;
}

function change(game: Sudoku, values: number[], notes: number[][]): Sudoku {
  const before = { values: game.values, notes: game.notes };
  return { ...game, values, notes, history: [...game.history, before] };
}

/** Coloca un número, o lo quita si ya estaba, y lo borra de las notas a las que afecta. */
export function placeDigit(game: Sudoku, cell: number, digit: number): Sudoku {
  if (isGiven(game, cell)) return game;
  if (game.values[cell] === digit) return clearCell(game, cell);
  const peers = peersOf(cell);
  const notes = game.notes.map((own, other) => {
    if (other === cell) return [];
    return peers.includes(other) ? own.filter((note) => note !== digit) : own;
  });
  return change(game, game.values.with(cell, digit), notes);
}

export function toggleNote(game: Sudoku, cell: number, digit: number): Sudoku {
  if (game.values[cell] !== 0) return game;
  const own = game.notes[cell] ?? [];
  const next = own.includes(digit)
    ? own.filter((note) => note !== digit)
    : [...own, digit].sort((a, b) => a - b);
  return change(game, game.values, game.notes.with(cell, next));
}

export function canClear(game: Sudoku, cell: number): boolean {
  return !isGiven(game, cell) && (game.values[cell] !== 0 || (game.notes[cell] ?? []).length > 0);
}

export function clearCell(game: Sudoku, cell: number): Sudoku {
  if (!canClear(game, cell)) return game;
  return change(game, game.values.with(cell, 0), game.notes.with(cell, []));
}

export function undoSudoku(game: Sudoku): Sudoku {
  const before = game.history.at(-1);
  return before ? { ...game, ...before, history: game.history.slice(0, -1) } : game;
}

/** Las casillas con un número que no es el de la solución. */
export function wrongCells({ values, solution }: Sudoku): number[] {
  return CELLS.filter((cell) => values[cell] !== 0 && values[cell] !== solution[cell]);
}

/** Cuántos faltan por colocar de un número. */
export function remaining({ values }: Sudoku, digit: number): number {
  return Math.max(0, 9 - values.filter((value) => value === digit).length);
}

export function emptyCells({ values }: Sudoku): number {
  return values.filter((value) => value === 0).length;
}

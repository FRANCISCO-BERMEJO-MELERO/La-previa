import { describe, expect, it } from 'vitest';
import { seeded } from '@/test/seeded';
import { candidates, CELLS, isRepeated, peersOf } from './board';
import { generatePuzzle, hasSingleSolution, levels, solvesWithSingles } from './generate';
import {
  canClear,
  clearCell,
  isSolved,
  newSudoku,
  placeDigit,
  remaining,
  savedSudoku,
  toggleNote,
  undoSudoku,
  wrongCells,
  type Sudoku,
} from './state';

const SAMPLES = 200;
const game = newSudoku('medio', seeded(7));
const empty = game.values.indexOf(0);
const right = game.solution[empty] ?? 0;
const wrong = (right % 9) + 1;

describe('tablero', () => {
  it('cada casilla tiene 20 vecinas y no es vecina de sí misma', () => {
    for (const cell of CELLS) {
      expect(peersOf(cell)).toHaveLength(20);
      expect(peersOf(cell)).not.toContain(cell);
    }
  });

  it('marca la repetición en fila, columna y cuadro, y solo ahí', () => {
    const board = CELLS.map((cell) => (cell === 0 ? 5 : 0));
    for (const cell of [8, 72, 10]) expect(isRepeated(board.with(cell, 5), 0)).toBe(true);
    expect(isRepeated(board.with(40, 5), 0)).toBe(false);
    expect(isRepeated(board, 1)).toBe(false);
  });

  it('un candidato no choca con nada', () => {
    const board = CELLS.map(() => 0)
      .with(8, 1)
      .with(72, 2)
      .with(10, 3);
    expect(candidates(board, 0)).toEqual([4, 5, 6, 7, 8, 9]);
  });
});

describe('generar', () => {
  it.each(levels)(
    'todo sudoku de nivel %s tiene una sola solución y la dificultad prometida',
    (level) => {
      const random = seeded(1);
      for (let sample = 0; sample < SAMPLES; sample++) {
        const { given, solution } = generatePuzzle(level, random);
        expect(hasSingleSolution(given)).toBe(true);
        expect(solvesWithSingles(given)).toBe(level !== 'dificil');
        expect(CELLS.every((cell) => given[cell] === 0 || given[cell] === solution[cell])).toBe(
          true,
        );
        expect(solution.some((_, cell) => isRepeated(solution, cell))).toBe(false);
      }
    },
    60_000,
  );

  it('cuanto más difícil, menos números puestos', () => {
    const [facil, medio, dificil] = levels.map(
      (level) => generatePuzzle(level, seeded(3)).given.filter(Boolean).length,
    );
    expect(facil).toBeGreaterThan(medio ?? 0);
    expect(medio).toBeGreaterThan(dificil ?? 0);
  });

  it('reconoce un tablero con más de una solución', () => {
    expect(hasSingleSolution(CELLS.map(() => 0))).toBe(false);
  });
});

describe('jugar', () => {
  it('coloca un número y lo quita al repetirlo', () => {
    const placed = placeDigit(game, empty, right);
    expect(placed.values[empty]).toBe(right);
    expect(placeDigit(placed, empty, right).values[empty]).toBe(0);
  });

  it('no toca los números que venían puestos', () => {
    const given = game.given.findIndex((value) => value !== 0);
    expect(placeDigit(game, given, 1)).toBe(game);
    expect(clearCell(game, given)).toBe(game);
    expect(toggleNote(game, given, 1)).toBe(game);
  });

  it('al colocar un número desaparece de las notas de sus vecinas y de ninguna más', () => {
    const near = peersOf(empty).find((cell) => game.values[cell] === 0) ?? -1;
    const far = CELLS.find(
      (cell) => cell !== empty && game.values[cell] === 0 && !peersOf(empty).includes(cell),
    );
    if (far === undefined) throw new Error('la muestra no tiene casilla lejana');
    const noted = [near, far].reduce((state, cell) => toggleNote(state, cell, right), game);
    const placed = placeDigit(noted, empty, right);
    expect(placed.notes[near]).toEqual([]);
    expect(placed.notes[far]).toEqual([right]);
  });

  it('las notas se ponen ordenadas y se quitan', () => {
    const noted = toggleNote(toggleNote(game, empty, 8), empty, 3);
    expect(noted.notes[empty]).toEqual([3, 8]);
    expect(toggleNote(noted, empty, 8).notes[empty]).toEqual([3]);
    expect(canClear(noted, empty)).toBe(true);
    expect(clearCell(noted, empty).notes[empty]).toEqual([]);
  });

  it('deshacer vuelve paso a paso hasta el principio, notas incluidas', () => {
    const played = placeDigit(toggleNote(game, empty, 4), empty, wrong);
    expect(undoSudoku(played).notes[empty]).toEqual([4]);
    expect(undoSudoku(undoSudoku(played))).toEqual(game);
    expect(undoSudoku(game)).toBe(game);
  });

  it('comprobar señala solo los equivocados', () => {
    expect(wrongCells(placeDigit(game, empty, right))).toEqual([]);
    expect(wrongCells(placeDigit(game, empty, wrong))).toEqual([empty]);
  });

  it('está resuelto al completar la última casilla bien', () => {
    const almost: Sudoku = { ...game, values: game.solution.with(empty, 0) };
    expect(isSolved(almost)).toBe(false);
    expect(remaining(almost, right)).toBe(1);
    expect(isSolved(placeDigit(almost, empty, wrong))).toBe(false);
    expect(isSolved(placeDigit(almost, empty, right))).toBe(true);
  });
});

describe('guardar', () => {
  it('lo que se juega queda en el móvil', () => {
    const played = toggleNote(placeDigit(game, empty, right), game.values.lastIndexOf(0), 2);
    savedSudoku.write(played);
    expect(JSON.parse(localStorage.getItem('la-previa:sudoku') ?? 'null')).toEqual(played);
    savedSudoku.write(null);
    expect(localStorage.getItem('la-previa:sudoku')).toBeNull();
  });
});

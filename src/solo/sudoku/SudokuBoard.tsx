'use client';

import { useRef, type KeyboardEvent } from 'react';
import { copy } from '@/lib/copy';
import { CELLS, columnOf, DIGITS, isRepeated, peersOf, rowOf } from './board';
import { isGiven, type Sudoku } from './state';

const text = copy.solo.sudoku;

const steps: Partial<Record<string, { row: number; column: number }>> = {
  ArrowUp: { row: -1, column: 0 },
  ArrowDown: { row: 1, column: 0 },
  ArrowLeft: { row: 0, column: -1 },
  ArrowRight: { row: 0, column: 1 },
};

/** La casilla de al lado en esa dirección, o la misma si se acaba el tablero. */
function neighbour(cell: number, step: { row: number; column: number }): number {
  const row = Math.min(8, Math.max(0, rowOf(cell) + step.row));
  const column = Math.min(8, Math.max(0, columnOf(cell) + step.column));
  return row * 9 + column;
}

type SudokuBoardProps = {
  game: Sudoku;
  selected: number | null;
  /** Las que ha señalado «Comprobar». */
  wrong: readonly number[];
  onSelect: (cell: number) => void;
  onDigit: (digit: number) => void;
  onClear: () => void;
};

export function SudokuBoard({
  game,
  selected,
  wrong,
  onSelect,
  onDigit,
  onClear,
}: SudokuBoardProps) {
  const board = useRef<HTMLDivElement>(null);
  const highlighted = selected === null ? 0 : game.values[selected];
  const peers = selected === null ? [] : peersOf(selected);

  const onKeyDown = (event: KeyboardEvent) => {
    const step = steps[event.key];
    if (step) {
      event.preventDefault();
      const next = neighbour(selected ?? 0, step);
      onSelect(next);
      board.current?.querySelector<HTMLElement>(`[data-cell="${String(next)}"]`)?.focus();
      return;
    }
    const digit = DIGITS.find((value) => String(value) === event.key);
    if (digit) onDigit(digit);
    else if (event.key === 'Backspace' || event.key === 'Delete') onClear();
  };

  const background = (cell: number, bad: boolean): string => {
    if (bad) return 'bg-tomato';
    if (cell === selected) return 'bg-ground';
    if (highlighted && game.values[cell] === highlighted) return 'bg-ground';
    return peers.includes(cell) ? 'bg-field' : 'bg-paper';
  };

  return (
    <div
      ref={board}
      role="group"
      aria-label={text.board}
      onKeyDown={onKeyDown}
      className="grid grid-cols-9 gap-px overflow-hidden rounded-control border-3 border-ink bg-ink"
    >
      {CELLS.map((cell) => {
        const value = game.values[cell] ?? 0;
        const notes = game.notes[cell] ?? [];
        const bad = isRepeated(game.values, cell) || wrong.includes(cell);
        const content =
          value !== 0 ? String(value) : notes.length > 0 ? text.notedCell(notes) : text.emptyCell;
        const below = rowOf(cell) % 3 === 2 && rowOf(cell) < 8 ? 'border-b-2' : '';
        const beside = columnOf(cell) % 3 === 2 && columnOf(cell) < 8 ? 'border-r-2' : '';
        const ring = cell === selected ? 'outline-3 -outline-offset-3 outline-ink' : '';
        return (
          <button
            key={cell}
            type="button"
            data-cell={cell}
            // Con el teclado, el tablero es una sola parada; dentro se va con las flechas.
            tabIndex={cell === (selected ?? 0) ? 0 : -1}
            aria-pressed={cell === selected}
            aria-label={text.cell(
              rowOf(cell) + 1,
              columnOf(cell) + 1,
              bad ? text.wrongCell(value) : content,
            )}
            onClick={() => {
              onSelect(cell);
            }}
            className={`flex aspect-square items-center justify-center border-ink text-2xl leading-none ${isGiven(game, cell) ? 'font-display' : 'font-medium'} ${background(cell, bad)} ${below} ${beside} ${ring}`}
          >
            {value !== 0 ? value : notes.length > 0 ? <Notes notes={notes} /> : null}
          </button>
        );
      })}
    </div>
  );
}

/** Cada número apuntado, en su sitio de una rejilla de tres por tres. */
function Notes({ notes }: { notes: readonly number[] }) {
  return (
    <span className="grid size-full grid-cols-3 place-items-center text-note font-bold">
      {DIGITS.map((digit) => (
        <span key={digit}>{notes.includes(digit) ? digit : null}</span>
      ))}
    </span>
  );
}

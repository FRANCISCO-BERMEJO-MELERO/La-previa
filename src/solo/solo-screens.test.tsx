import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { HomeScreen } from '@/screens/HomeScreen';
import { seeded } from '@/test/seeded';
import { SolitarioGame } from './solitario/SolitarioGame';
import { savedSolitario, type Solitario } from './solitario/state';
import { SoloHome } from './SoloHome';
import { isGiven, newSudoku, savedSudoku, type Sudoku } from './sudoku/state';
import { SudokuGame } from './sudoku/SudokuGame';

const ACE_OF_OROS = 0;
const TWO_OF_OROS = 1;
const KING_OF_COPAS = 19;

function button(name: string | RegExp): HTMLElement {
  return screen.getByRole('button', { name });
}

function tableWith(...cards: number[][]): Solitario {
  const placed = new Set(cards.flat());
  return {
    table: {
      columns: Array.from({ length: 7 }, (_, at) => ({ cards: cards[at] ?? [], hidden: 0 })),
      stock: Array.from({ length: 40 }, (_, card) => card).filter((card) => !placed.has(card)),
      waste: [],
      foundations: [0, 0, 0, 0],
    },
    history: [],
  };
}

/** El mismo sudoku con todo puesto menos la casilla devuelta. */
function almostSolved(): { game: Sudoku; cell: number; digit: number; given: number } {
  const game = newSudoku('facil', seeded(1));
  const given = game.values.findIndex((_, at) => isGiven(game, at));
  const cell = game.values.indexOf(0);
  const values = game.solution.map((digit, at) => (at === cell ? 0 : digit));
  return { game: { ...game, values }, cell, digit: game.solution[cell] ?? 0, given };
}

function tapCell(cell: number): void {
  const target = document.querySelector(`[data-cell="${String(cell)}"]`);
  if (!target) throw new Error('esa casilla no está en el tablero');
  fireEvent.click(target);
}

beforeEach(() => {
  savedSudoku.write(null);
  savedSolitario.write(null);
});

describe('A solas', () => {
  it('se entra desde el inicio', () => {
    render(
      <HomeScreen
        code=""
        busy={false}
        onCodeChange={vi.fn()}
        onJoin={vi.fn()}
        onScan={vi.fn()}
        onCreate={vi.fn()}
      />,
    );
    expect(screen.getByRole('link', { name: 'Juega a solas' })).toHaveAttribute('href', '/a-solas');
  });

  it('marca lo que está a medias y dice por dónde va', () => {
    savedSudoku.write(almostSolved().game);
    render(<SoloHome />);
    expect(screen.getAllByText('A medias')).toHaveLength(1);
    expect(screen.getByText('Seguir: Fácil, te queda 1 casilla')).toBeInTheDocument();
    expect(screen.getByText('40 cartas, siete columnas')).toBeInTheDocument();
  });
});

describe('SudokuGame', () => {
  it('empieza en el nivel elegido', () => {
    render(<SudokuGame />);
    fireEvent.click(button(/Medio/));
    expect(button(/Medio/)).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(button('Empezar'));
    expect(screen.getByText('Sudoku · Medio')).toBeInTheDocument();
    expect(savedSudoku.read()?.level).toBe('medio');
  });

  it('explica por qué un número no se puede poner', () => {
    const { game, given, digit } = almostSolved();
    savedSudoku.write(game);
    render(<SudokuGame />);
    const status = screen.getByRole('status');
    fireEvent.click(button(`${String(digit)}, queda 1`));
    expect(status).toHaveTextContent('Elige antes una casilla');
    tapCell(given);
    fireEvent.click(button(`${String(digit)}, queda 1`));
    expect(status).toHaveTextContent('Ese número venía puesto');
    expect(savedSudoku.read()).toEqual(game);
  });

  it('al poner el último número se resuelve, y de ahí se elige otro', () => {
    const { game, cell, digit } = almostSolved();
    savedSudoku.write(game);
    render(<SudokuGame />);
    tapCell(cell);
    fireEvent.click(button(`${String(digit)}, queda 1`));
    expect(screen.getByRole('heading', { name: 'Sudoku resuelto' })).toBeInTheDocument();
    fireEvent.click(button('Otro sudoku'));
    expect(button('Empezar')).toBeInTheDocument();
  });

  it('pide confirmar antes de dejar la partida', () => {
    const { game } = almostSolved();
    savedSudoku.write(game);
    render(<SudokuGame />);
    fireEvent.click(button('Otro'));
    fireEvent.click(button('Seguir con este'));
    expect(savedSudoku.read()).toEqual(game);
    fireEvent.click(button('Otro'));
    fireEvent.click(button('Elegir otro'));
    expect(savedSudoku.read()).toBeNull();
  });
});

describe('SolitarioGame', () => {
  it('reparte al entrar sin partida', () => {
    render(<SolitarioGame />);
    expect(button('Sacar del mazo: quedan 12')).toBeInTheDocument();
  });

  it('sacar del mazo se puede deshacer', () => {
    const game = tableWith([KING_OF_COPAS]);
    savedSolitario.write(game);
    render(<SolitarioGame />);
    expect(button('Deshacer')).toBeDisabled();
    fireEvent.click(button(/^Sacar del mazo/));
    expect(savedSolitario.read()?.table.waste).toHaveLength(1);
    fireEvent.click(button('Deshacer'));
    expect(savedSolitario.read()?.table).toEqual(game.table);
  });

  it('«Terminar» sube las cartas de una en una hasta ganar', () => {
    vi.useFakeTimers();
    // jsdom no sabe responder a `matchMedia`, y sin respuesta la aplicación se queda quieta.
    vi.stubGlobal('matchMedia', () => ({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    try {
      const game = tableWith([TWO_OF_OROS, ACE_OF_OROS]);
      game.table.stock = [];
      game.table.foundations = [0, 10, 10, 10];
      game.table.columns[1] = { cards: [9, 8, 7, 6, 5, 4, 3, 2], hidden: 0 };
      savedSolitario.write(game);
      render(<SolitarioGame />);
      fireEvent.click(button('Terminar'));
      expect(savedSolitario.read()?.table.foundations[0]).toBe(1);
      for (let card = 0; card < 9; card++) {
        act(() => {
          vi.runOnlyPendingTimers();
        });
      }
      expect(screen.getByRole('heading', { name: 'Te ha salido' })).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
      vi.unstubAllGlobals();
    }
  });
});

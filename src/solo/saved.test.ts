import { afterEach, describe, expect, it, vi } from 'vitest';
import { seeded } from '@/test/seeded';
import { newSolitario } from './solitario/state';
import { newSudoku } from './sudoku/state';

const keys = { sudoku: 'la-previa:sudoku', solitario: 'la-previa:solitario' };

/** Lee lo guardado como lo haría el navegador al abrir la página. */
async function reopen() {
  vi.resetModules();
  const [{ savedSudoku }, { savedSolitario }] = await Promise.all([
    import('./sudoku/state'),
    import('./solitario/state'),
  ]);
  return { sudoku: savedSudoku.read(), solitario: savedSolitario.read() };
}

afterEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('partida guardada', () => {
  it('se recupera igual al volver a abrir', async () => {
    const sudoku = newSudoku('facil', seeded(1));
    const solitario = newSolitario(seeded(1));
    localStorage.setItem(keys.sudoku, JSON.stringify(sudoku));
    localStorage.setItem(keys.solitario, JSON.stringify(solitario));
    expect(await reopen()).toEqual({ sudoku, solitario });
  });

  it('lo que no es una partida se trata como si no hubiera', async () => {
    const sudoku = newSudoku('facil', seeded(1));
    const solitario = newSolitario(seeded(1));
    const [card = 0] = solitario.table.stock;
    const broken: [unknown, unknown][] = [
      ['{', '{'],
      [{}, {}],
      [
        { ...sudoku, values: sudoku.values.slice(1) },
        { ...solitario, table: { ...solitario.table, stock: [] } },
      ],
      [
        { ...sudoku, values: sudoku.values.map(() => 0) },
        {
          ...solitario,
          table: { ...solitario.table, stock: solitario.table.stock.map(() => card) },
        },
      ],
    ];
    for (const [badSudoku, badSolitario] of broken) {
      const text = (value: unknown) => (value === '{' ? value : JSON.stringify(value));
      localStorage.setItem(keys.sudoku, text(badSudoku));
      localStorage.setItem(keys.solitario, text(badSolitario));
      expect(await reopen()).toEqual({ sudoku: null, solitario: null });
    }
  });

  it('si el navegador no deja guardar, la partida sigue en memoria', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('sin espacio');
    });
    const { savedSolitario } = await import('./solitario/state');
    const onChange = vi.fn();
    const stop = savedSolitario.subscribe(onChange);
    const game = newSolitario(seeded(2));
    savedSolitario.write(game);
    expect(savedSolitario.read()).toBe(game);
    expect(onChange).toHaveBeenCalledTimes(1);
    stop();
    savedSolitario.write(null);
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});

import { expect, test, type Page } from '@playwright/test';

const keys = { sudoku: 'la-previa:sudoku', solitario: 'la-previa:solitario' };

/** Carta: palo (oros, copas, espadas, bastos) × 10 + rango, de 0 (as) a 9 (rey). */
const ACE_OF_OROS = 0;
const TWO_OF_COPAS = 11;
const KING_OF_COPAS = 19;
const FIVE_OF_BASTOS = 34;

type Column = { cards: number[]; hidden: number };

/** Una mesa con esas columnas y el resto de la baraja en el mazo, de menor a mayor. */
function tableWith(columns: Column[]) {
  const placed = new Set(columns.flatMap(({ cards }) => cards));
  const padding = Array.from({ length: 7 - columns.length }, () => ({ cards: [], hidden: 0 }));
  return {
    table: {
      columns: [...columns, ...padding],
      stock: Array.from({ length: 40 }, (_, card) => card).filter((card) => !placed.has(card)),
      waste: [],
      foundations: [0, 0, 0, 0],
    },
    history: [],
  };
}

async function openWith(page: Page, path: string, key: string, game: unknown): Promise<void> {
  await page.goto('/a-solas');
  await page.evaluate(
    ([name, value]) => {
      localStorage.setItem(name, value);
    },
    [key, typeof game === 'string' ? game : JSON.stringify(game)] as const,
  );
  await page.goto(path);
}

async function savedNumbers(page: Page, field: 'values' | 'solution'): Promise<number[]> {
  return page.evaluate(
    ([key, name]) => {
      const game = JSON.parse(localStorage.getItem(key) ?? '{}') as Record<string, number[]>;
      return game[name] ?? [];
    },
    [keys.sudoku, field] as const,
  );
}

async function startSudoku(page: Page): Promise<void> {
  await page.goto('/a-solas/sudoku');
  await page.getByRole('button', { name: 'Empezar' }).click();
  await expect(page.getByRole('group', { name: 'Tablero' })).toBeVisible();
}

/** Rellena casillas vacías con su número, tocando, hasta dejar `leave` sin poner. */
async function fill(page: Page, leave: number): Promise<void> {
  const solution = await savedNumbers(page, 'solution');
  const values = await savedNumbers(page, 'values');
  const empty = values.flatMap((value, cell) => (value === 0 ? [cell] : []));
  for (const cell of empty.slice(0, empty.length - leave)) {
    await page.locator(`[data-cell="${String(cell)}"]`).click();
    await page
      .getByRole('button', { name: new RegExp(`^${String(solution[cell])}, qued`) })
      .click();
  }
}

test.describe('57.1 · A solas', () => {
  test('un sudoku entero desde el inicio, sin red ni identidad, con recarga a medias', async ({
    page,
    context,
  }) => {
    const outside: string[] = [];
    page.on('request', (request) => {
      if (new URL(request.url()).port !== '3123') outside.push(request.url());
    });

    await page.goto('/');
    await page.getByRole('link', { name: 'Juega a solas' }).click();
    await page.getByRole('link', { name: /^Sudoku/ }).click();
    await page.getByRole('button', { name: /Fácil/ }).click();
    await page.getByRole('button', { name: 'Empezar' }).click();

    await expect(page.getByRole('group', { name: 'Tablero' })).toBeVisible();
    await page.getByRole('button', { name: 'Notas', exact: true }).click();
    const last = (await savedNumbers(page, 'values')).lastIndexOf(0);
    await page.locator(`[data-cell="${String(last)}"]`).click();
    for (const digit of [2, 7]) {
      await page.getByRole('button', { name: new RegExp(`^${String(digit)}, qued`) }).click();
    }
    await page.getByRole('button', { name: 'Notas', exact: true }).click();
    const before = await page.getByRole('group', { name: 'Tablero' }).innerText();

    await page.reload();
    await expect(page.getByRole('group', { name: 'Tablero' })).toBeVisible();
    expect(await page.getByRole('group', { name: 'Tablero' }).innerText()).toBe(before);

    await page.getByRole('link', { name: 'A solas' }).click();
    await expect(page.getByText('A medias', { exact: true })).toBeVisible();
    await page.getByRole('link', { name: /Sudoku/ }).click();

    // Sin conexión se sigue jugando.
    await expect(page.getByRole('group', { name: 'Tablero' })).toBeVisible();
    await context.setOffline(true);
    await fill(page, 0);
    await expect(page.getByRole('heading', { name: 'Sudoku resuelto' })).toBeVisible();
    await context.setOffline(false);

    expect(outside).toEqual([]);
    const stored = await page.evaluate(() => Object.keys(localStorage));
    expect(stored.filter((key) => key.startsWith('sb-'))).toEqual([]);

    // Una partida terminada no se queda «A medias».
    await page.getByRole('link', { name: 'Elegir otro juego' }).click();
    await expect(page.getByRole('heading', { name: 'A solas' })).toBeVisible();
    await expect(page.getByText('A medias', { exact: true })).toHaveCount(0);
  });

  test('el sudoku avisa de repetidos al momento y del resto solo al comprobar', async ({
    page,
  }) => {
    await startSudoku(page);
    await fill(page, 1);
    const solution = await savedNumbers(page, 'solution');
    const cell = (await savedNumbers(page, 'values')).indexOf(0);
    const given = page.locator(`[data-cell="${String(cell)}"]`);
    await given.click();
    await page.keyboard.press(String((solution[cell] ?? 0) === 9 ? 1 : (solution[cell] ?? 0) + 1));
    await expect(page.getByRole('button', { name: /, mal$/ }).first()).toBeVisible();

    // A la derecha: el indicador de desarrollo de Next tapa la esquina inferior izquierda.
    await page.getByRole('button', { name: 'Deshacer' }).click({ position: { x: 60, y: 24 } });
    await expect(page.getByRole('button', { name: /, mal$/ })).toHaveCount(0);
    await page.getByRole('button', { name: 'Comprobar' }).click();
    await expect(page.getByRole('status')).toHaveText('De momento, todo bien');
  });

  test('el sudoku se juega solo con el teclado', async ({ page }) => {
    await startSudoku(page);
    await page.locator('[data-cell="0"]').focus();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowDown');
    await expect(page.locator('[data-cell="10"]')).toBeFocused();
    const solution = await savedNumbers(page, 'solution');
    const start = await savedNumbers(page, 'values');
    let at = 10;
    for (const [cell, value] of start.entries()) {
      if (value !== 0) continue;
      const rows = Math.floor(cell / 9) - Math.floor(at / 9);
      const columns = (cell % 9) - (at % 9);
      for (let step = 0; step < Math.abs(rows); step++) {
        await page.keyboard.press(rows > 0 ? 'ArrowDown' : 'ArrowUp');
      }
      for (let step = 0; step < Math.abs(columns); step++) {
        await page.keyboard.press(columns > 0 ? 'ArrowRight' : 'ArrowLeft');
      }
      await page.keyboard.press(String(solution[cell]));
      at = cell;
    }
    await expect(page.getByRole('heading', { name: 'Sudoku resuelto' })).toBeVisible();
  });

  test('solitario: tocar mueve, dos destinos se marcan, se deshace y se termina', async ({
    page,
  }) => {
    const game = tableWith([
      { cards: [ACE_OF_OROS], hidden: 0 },
      { cards: [FIVE_OF_BASTOS, TWO_OF_COPAS], hidden: 1 },
    ]);
    await openWith(page, '/a-solas/solitario', keys.solitario, game);

    const ace = page.getByRole('button', { name: 'As de oros' });
    const hole = page.getByRole('button', { name: 'Hueco de oros, vacío' });
    await ace.click();
    await expect(page.getByRole('status')).toHaveText('Elige dónde va');
    await hole.click();
    await expect(hole).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Columna 1, vacía' })).toBeVisible();

    // A la derecha: el indicador de desarrollo de Next tapa la esquina inferior izquierda.
    await page.getByRole('button', { name: 'Deshacer' }).click({ position: { x: 150, y: 24 } });
    await expect(hole).toBeVisible();

    // Al llevarse el as al dos no se destapa nada; se sube y, con todo a la vista, se termina.
    await ace.click();
    await page.getByRole('button', { name: 'Dos de copas' }).click();
    await expect(page.getByRole('button', { name: 'Columna 1, vacía' })).toBeVisible();
    await ace.click();
    await expect(hole).toHaveCount(0);

    const ready = tableWith([
      { cards: [KING_OF_COPAS], hidden: 0 },
      { cards: [TWO_OF_COPAS, ACE_OF_OROS], hidden: 0 },
    ]);
    await openWith(page, '/a-solas/solitario', keys.solitario, ready);
    await page.getByRole('button', { name: 'Terminar' }).click();
    await expect(page.getByRole('heading', { name: 'Te ha salido' })).toBeVisible();
    await page.getByRole('button', { name: 'Repartir otra' }).click();
    await expect(page.getByRole('button', { name: 'Sacar del mazo: quedan 12' })).toBeVisible();
  });

  test('solitario: arrastrar deja la carta en su sitio y, si no vale, vuelve', async ({ page }) => {
    const game = tableWith([
      { cards: [ACE_OF_OROS], hidden: 0 },
      { cards: [FIVE_OF_BASTOS, TWO_OF_COPAS], hidden: 1 },
    ]);
    await openWith(page, '/a-solas/solitario', keys.solitario, game);
    const ace = page.getByRole('button', { name: 'As de oros' });

    const dragTo = async (name: string) => {
      const from = await ace.boundingBox();
      const to = await page.getByRole('button', { name }).boundingBox();
      if (!from || !to) throw new Error('la carta o el destino no están en pantalla');
      await page.mouse.move(from.x + 20, from.y + 40);
      await page.mouse.down();
      await page.mouse.move(from.x + 40, from.y + 60, { steps: 3 });
      await page.mouse.move(to.x + 24, to.y + 44, { steps: 6 });
      await page.mouse.up();
    };

    const home = await ace.boundingBox();
    await dragTo('Hueco de copas, vacío');
    await expect(page.getByRole('button', { name: 'Hueco de copas, vacío' })).toBeVisible();
    await expect.poll(() => ace.boundingBox()).toEqual(home);
    await expect(page.getByRole('status')).toBeEmpty();

    await dragTo('Dos de copas');
    await expect(page.getByRole('button', { name: 'Columna 1, vacía' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Hueco de oros, vacío' })).toBeVisible();
  });

  test('solitario: se juega solo con el teclado', async ({ page }) => {
    const game = tableWith([{ cards: [FIVE_OF_BASTOS, ACE_OF_OROS], hidden: 1 }]);
    await openWith(page, '/a-solas/solitario', keys.solitario, game);
    await page.getByRole('button', { name: 'As de oros' }).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: 'Hueco de oros, vacío' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Cinco de bastos' })).toBeVisible();
    await page.getByRole('button', { name: /^Sacar del mazo/ }).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: 'Rey de bastos' })).toBeVisible();
  });

  test('con lo guardado estropeado se empieza de cero sin errores', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await openWith(page, '/a-solas/sudoku', keys.sudoku, '{"level":"facil"');
    await expect(page.getByRole('button', { name: 'Empezar' })).toBeVisible();
    await openWith(page, '/a-solas/solitario', keys.solitario, { table: {}, history: [] });
    await expect(page.getByRole('button', { name: 'Sacar del mazo: quedan 12' })).toBeVisible();
    expect(errors).toEqual([]);
  });

  for (const viewport of [
    { width: 360, height: 640 },
    { width: 390, height: 844 },
    { width: 430, height: 932 },
  ]) {
    test(`a ${String(viewport.width)} px nada se desborda y la entrada se ve sin bajar`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      const fits = async () => {
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow).toBeLessThanOrEqual(0);
      };
      await page.goto('/');
      await expect(page.getByRole('link', { name: 'Juega a solas' })).toBeInViewport({ ratio: 1 });
      await fits();
      await page.goto('/a-solas');
      await fits();
      await startSudoku(page);
      await fits();
      await expect(page.getByRole('button', { name: 'Otro' })).toBeInViewport({ ratio: 1 });

      // La columna más larga que puede haber: seis tapadas y las diez de un palo alterno.
      const run = [9, 18, 7, 16, 5, 14, 3, 12, 1, 10];
      const hidden = [20, 21, 22, 23, 24, 25];
      const longest = tableWith([{ cards: [...hidden, ...run], hidden: hidden.length }]);
      await openWith(page, '/a-solas/solitario', keys.solitario, longest);
      await expect(page.getByRole('button', { name: 'As de copas' })).toBeInViewport({ ratio: 1 });
      const undo = await page.getByRole('button', { name: 'Deshacer' }).boundingBox();
      const ace = await page.getByRole('button', { name: 'As de copas' }).boundingBox();
      expect((ace?.y ?? 0) + (ace?.height ?? 0)).toBeLessThanOrEqual(undo?.y ?? 0);
      await fits();
    });
  }
});

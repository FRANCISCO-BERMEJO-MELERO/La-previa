import { z } from 'zod';
import type { Random } from '../random';
import { createSavedGame } from '../saved';
import { DECK, SUIT_SIZE, suitOf, rankOf, suits } from './deck';
import { COLUMN_COUNT, deal, type Table } from './rules';

const cardsSchema = z.array(
  z
    .int()
    .min(0)
    .max(DECK.length - 1),
);

const tableSchema = z
  .object({
    columns: z.array(z.object({ cards: cardsSchema, hidden: z.int().min(0) })).length(COLUMN_COUNT),
    stock: cardsSchema,
    waste: cardsSchema,
    foundations: z.array(z.int().min(0).max(SUIT_SIZE)).length(suits.length),
  })
  .refine(hasWholeDeck)
  .refine(({ columns }) =>
    columns.every(({ cards, hidden }) =>
      cards.length === 0 ? hidden === 0 : hidden < cards.length,
    ),
  );

/** Cada carta, una sola vez: en las columnas, en el mazo o ya subida. */
function hasWholeDeck({ columns, stock, waste, foundations }: Table): boolean {
  const loose = [...columns.flatMap(({ cards }) => cards), ...stock, ...waste];
  const raised = DECK.filter((card) => rankOf(card) < (foundations[suitOf(card)] ?? 0));
  const all = [...loose, ...raised];
  return all.length === DECK.length && new Set(all).size === DECK.length;
}

const solitarioSchema = z.object({
  table: tableSchema,
  /** La mesa antes de cada jugada, de la más antigua a la última. */
  history: z.array(tableSchema),
});

export type Solitario = z.infer<typeof solitarioSchema>;

export const savedSolitario = createSavedGame('la-previa:solitario', solitarioSchema);

export function newSolitario(random: Random): Solitario {
  return { table: deal(random), history: [] };
}

/** Deja la mesa como dice `table` y guarda cómo estaba, para poder deshacer. */
export function advance(game: Solitario, table: Table): Solitario {
  return { table, history: [...game.history, game.table] };
}

export function undoSolitario(game: Solitario): Solitario {
  const before = game.history.at(-1);
  return before ? { table: before, history: game.history.slice(0, -1) } : game;
}

export function raisedCards({ table }: Solitario): number {
  return table.foundations.reduce((total, count) => total + count, 0);
}

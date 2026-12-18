import { shuffled, type Random } from '../random';
import { DECK, KING, rankOf, SUIT_SIZE, suitOf, type Card } from './deck';

export type Column = {
  /** De la de más atrás a la que está encima de todas. */
  cards: Card[];
  /** Cuántas siguen boca abajo. Nunca lo está la última. */
  hidden: number;
};

export type Table = {
  columns: Column[];
  /** Mazo boca abajo; se saca la última. */
  stock: Card[];
  /** Las ya sacadas del mazo; se juega la última. */
  waste: Card[];
  /** Cuántas cartas ha subido ya cada palo, en el orden de `suits`. */
  foundations: number[];
};

/** De dónde sale lo que se mueve. Desde una columna van la carta elegida y las que tiene encima. */
export type Source =
  | { from: 'waste' }
  | { from: 'foundation'; suit: number }
  | { from: 'column'; column: number; index: number };

export type Target = { to: 'foundation'; suit: number } | { to: 'column'; column: number };

export const COLUMN_COUNT = 7;

export function deal(random: Random): Table {
  const cards = shuffled(DECK, random);
  const columns = Array.from({ length: COLUMN_COUNT }, (_, index) => ({
    cards: cards.splice(0, index + 1),
    hidden: index,
  }));
  return { columns, stock: cards, waste: [], foundations: [0, 0, 0, 0] };
}

/** La última carta que ha subido un palo. */
export function topOfFoundation(table: Table, suit: number): Card | undefined {
  const count = table.foundations[suit] ?? 0;
  return count > 0 ? suit * SUIT_SIZE + count - 1 : undefined;
}

export function cardsFrom(table: Table, source: Source): Card[] {
  switch (source.from) {
    case 'waste':
      return table.waste.slice(-1);
    case 'foundation': {
      const top = topOfFoundation(table, source.suit);
      return top === undefined ? [] : [top];
    }
    case 'column': {
      const column = table.columns[source.column];
      return column && source.index >= column.hidden ? column.cards.slice(source.index) : [];
    }
  }
}

function canRise(table: Table, card: Card): boolean {
  return table.foundations[suitOf(card)] === rankOf(card);
}

/** En las columnas se baja de uno en uno y cambiando de palo; en una vacía solo entra un rey. */
function fitsColumn(column: Column, card: Card): boolean {
  const last = column.cards.at(-1);
  if (last === undefined) return rankOf(card) === KING;
  return rankOf(last) === rankOf(card) + 1 && suitOf(last) !== suitOf(card);
}

/** Dónde puede ir. De las columnas vacías solo se ofrece la primera: todas dan lo mismo. */
export function targetsFor(table: Table, source: Source): Target[] {
  const cards = cardsFrom(table, source);
  const [card] = cards;
  if (card === undefined) return [];
  const targets: Target[] = [];
  if (cards.length === 1 && source.from !== 'foundation' && canRise(table, card)) {
    targets.push({ to: 'foundation', suit: suitOf(card) });
  }
  const empty = table.columns.findIndex((column) => column.cards.length === 0);
  // Llevar una columna entera a otra vacía no cambia nada.
  const wholeColumn = source.from === 'column' && source.index === 0;
  table.columns.forEach((column, index) => {
    if (!fitsColumn(column, card)) return;
    if (column.cards.length === 0 && (index !== empty || wholeColumn)) return;
    targets.push({ to: 'column', column: index });
  });
  return targets;
}

/** Si se puede dejar ahí. Vale cualquier columna vacía, no solo la que ofrece `targetsFor`. */
export function accepts(table: Table, source: Source, spot: Target): boolean {
  const isEmpty = (column: number) => table.columns[column]?.cards.length === 0;
  return targetsFor(table, source).some((target) => {
    if (target.to === 'foundation') return spot.to === 'foundation' && spot.suit === target.suit;
    if (spot.to === 'foundation') return false;
    return spot.column === target.column || (isEmpty(spot.column) && isEmpty(target.column));
  });
}

function withoutSource(table: Table, source: Source): Table {
  switch (source.from) {
    case 'waste':
      return { ...table, waste: table.waste.slice(0, -1) };
    case 'foundation':
      return {
        ...table,
        foundations: table.foundations.map((count, suit) =>
          suit === source.suit ? count - 1 : count,
        ),
      };
    case 'column':
      return {
        ...table,
        columns: table.columns.map((column, index) =>
          index === source.column ? cut(column, source.index) : column,
        ),
      };
  }
}

/** Quita las cartas desde `index` y destapa la que quede la última. */
function cut(column: Column, index: number): Column {
  return {
    cards: column.cards.slice(0, index),
    hidden: Math.min(column.hidden, Math.max(index - 1, 0)),
  };
}

function withCards(table: Table, target: Target, cards: Card[]): Table {
  if (target.to === 'foundation') {
    return {
      ...table,
      foundations: table.foundations.map((count, suit) =>
        suit === target.suit ? count + 1 : count,
      ),
    };
  }
  return {
    ...table,
    columns: table.columns.map((column, index) =>
      index === target.column ? { ...column, cards: [...column.cards, ...cards] } : column,
    ),
  };
}

/** Mueve a un destino que ha dado `targetsFor`. */
export function move(table: Table, source: Source, target: Target): Table {
  return withCards(withoutSource(table, source), target, cardsFrom(table, source));
}

/** La carta que una jugada ha destapado en las columnas. */
export function uncovered(before: Table, after: Table): Card | null {
  const column = after.columns.find(
    ({ hidden }, index) => hidden < (before.columns[index]?.hidden ?? 0),
  );
  return column?.cards.at(-1) ?? null;
}

/** Saca una carta del mazo o, si se ha acabado, le da la vuelta para pasarlo otra vez. */
export function draw(table: Table): Table {
  const card = table.stock.at(-1);
  if (card === undefined) return { ...table, stock: table.waste.toReversed(), waste: [] };
  return { ...table, stock: table.stock.slice(0, -1), waste: [...table.waste, card] };
}

export function isWon(table: Table): boolean {
  return table.foundations.every((count) => count === SUIT_SIZE);
}

/** Sin cartas tapadas, la partida ya está ganada: solo queda subirlas. */
export function isAllFaceUp(table: Table): boolean {
  return table.columns.every((column) => column.hidden === 0);
}

/** Sube una carta, también del mazo; con todo a la vista siempre hay alguna hasta ganar. */
export function raiseOne(table: Table): Table {
  const column = table.columns.findIndex(({ cards }) => {
    const last = cards.at(-1);
    return last !== undefined && canRise(table, last);
  });
  const cards = table.columns[column]?.cards;
  if (cards) {
    const source: Source = { from: 'column', column, index: cards.length - 1 };
    const [card] = cardsFrom(table, source);
    return card === undefined
      ? table
      : move(table, source, { to: 'foundation', suit: suitOf(card) });
  }
  const spare = [...table.waste, ...table.stock].find((card) => canRise(table, card));
  if (spare === undefined) return table;
  const without = {
    ...table,
    stock: table.stock.filter((card) => card !== spare),
    waste: table.waste.filter((card) => card !== spare),
  };
  return withCards(without, { to: 'foundation', suit: suitOf(spare) }, [spare]);
}

/**
 * Si queda alguna jugada que haga avanzar. Pasear cartas entre columnas sin destapar nada ni dejar
 * subir otra no cuenta. El mazo se pasa sin límite, así que todas sus cartas están a mano.
 */
export function canProgress(table: Table): boolean {
  const fromDeck = [...table.stock, ...table.waste].some(
    (card) => canRise(table, card) || table.columns.some((column) => fitsColumn(column, card)),
  );
  if (fromDeck) return true;
  return table.columns.some(({ cards, hidden }, column) =>
    cards.some((_, index) => {
      if (index < hidden) return false;
      const targets = targetsFor(table, { from: 'column', column, index });
      if (targets.some((target) => target.to === 'foundation')) return true;
      if (targets.length === 0) return false;
      const below = cards[index - 1];
      return below !== undefined && (index === hidden || canRise(table, below));
    }),
  );
}

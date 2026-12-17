import { describe, expect, it } from 'vitest';
import { seeded } from '@/test/seeded';
import { DECK, numberOf, suitName, suitOf, suits, SUIT_SIZE, type Suit } from './deck';
import {
  accepts,
  canProgress,
  cardsFrom,
  deal,
  draw,
  isAllFaceUp,
  isWon,
  move,
  raiseOne,
  targetsFor,
  uncovered,
  type Column,
  type Source,
  type Table,
} from './rules';
import { advance, newSolitario, raisedCards, undoSolitario } from './state';

/** La carta por su palo y el número impreso. */
function card(suit: Suit, number: number): number {
  const found = DECK.find((other) => suitName(other) === suit && numberOf(other) === number);
  if (found === undefined) throw new Error(`no existe el ${String(number)} de ${suit}`);
  return found;
}

function column(cards: number[], hidden = 0): Column {
  return { cards, hidden };
}

function table(columns: Column[], rest: Partial<Table> = {}): Table {
  const padding = Array.from({ length: 7 - columns.length }, () => column([]));
  return {
    columns: [...columns, ...padding],
    stock: [],
    waste: [],
    foundations: [0, 0, 0, 0],
    ...rest,
  };
}

function allCards({ columns, stock, waste, foundations }: Table): number[] {
  const raised = DECK.filter((c) => c % SUIT_SIZE < (foundations[suitOf(c)] ?? 0));
  return [...columns.flatMap(({ cards }) => cards), ...stock, ...waste, ...raised].sort(
    (a, b) => a - b,
  );
}

const last = (index: number, of: Table): Source => ({
  from: 'column',
  column: index,
  index: (of.columns[index]?.cards.length ?? 0) - 1,
});

describe('reparto', () => {
  it('de una a siete cartas, con la última a la vista, y 12 en el mazo', () => {
    const dealt = deal(seeded(1));
    expect(dealt.columns.map(({ cards }) => cards.length)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(dealt.columns.map(({ hidden }) => hidden)).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(dealt.stock).toHaveLength(12);
    expect(allCards(dealt)).toEqual(DECK);
  });
});

describe('bajar por las columnas', () => {
  const onto = (below: number, moved: number) =>
    targetsFor(table([column([below]), column([moved])]), { from: 'column', column: 1, index: 0 });
  const first = { to: 'column', column: 0 };

  it('sobre un siete de copas va un seis de otro palo y no el de copas', () => {
    for (const suit of suits) {
      const targets = onto(card('copas', 7), card(suit, 6));
      if (suit === 'copas') expect(targets).toEqual([]);
      else expect(targets).toEqual([first]);
    }
  });

  it('sobre la sota va el siete: no hay ochos ni nueves', () => {
    expect(onto(card('oros', 10), card('bastos', 7))).toEqual([first]);
    expect(onto(card('oros', 11), card('bastos', 7))).toEqual([]);
  });

  it('en una columna vacía solo entra un rey, y se ofrece una sola', () => {
    const filled = column([card('oros', 5), card('copas', 12)], 1);
    const king = table([filled]);
    expect(targetsFor(king, last(0, king))).toEqual([{ to: 'column', column: 1 }]);
    const horse = table([column([card('oros', 5), card('copas', 11)], 1)]);
    expect(targetsFor(horse, last(0, horse))).toEqual([]);
  });

  it('un rey que ya está solo en su columna no tiene a dónde ir', () => {
    const alone = table([column([card('copas', 12)])]);
    expect(targetsFor(alone, last(0, alone))).toEqual([]);
  });

  it('se mueve la carta con las que tiene encima y se destapa la de debajo', () => {
    const before = table([
      column([card('oros', 1), card('copas', 6), card('bastos', 5)], 1),
      column([card('espadas', 7)]),
    ]);
    const source: Source = { from: 'column', column: 0, index: 1 };
    const after = move(before, source, { to: 'column', column: 1 });
    expect(after.columns[0]).toEqual(column([card('oros', 1)]));
    expect(uncovered(before, after)).toBe(card('oros', 1));
    expect(uncovered(after, after)).toBeNull();
    expect(after.columns[1]?.cards).toEqual([
      card('espadas', 7),
      card('copas', 6),
      card('bastos', 5),
    ]);
  });

  it('las cartas tapadas no se pueden coger', () => {
    const dealt = deal(seeded(1));
    expect(cardsFrom(dealt, { from: 'column', column: 3, index: 0 })).toEqual([]);
  });
});

describe('subir los palos', () => {
  it('primero el as y después en orden, cada uno a su hueco', () => {
    const start = table([column([card('copas', 2)]), column([card('copas', 1)])]);
    expect(targetsFor(start, last(0, start))).toEqual([]);
    const raised = move(start, last(1, start), { to: 'foundation', suit: 1 });
    expect(raised.foundations).toEqual([0, 1, 0, 0]);
    expect(targetsFor(raised, last(0, raised))).toContainEqual({ to: 'foundation', suit: 1 });
  });

  it('no sube una carta con otras encima', () => {
    const covered = table([column([card('oros', 1), card('copas', 5)])]);
    expect(targetsFor(covered, { from: 'column', column: 0, index: 0 })).toEqual([]);
  });

  it('una carta subida puede volver a una columna', () => {
    const start = table([column([card('copas', 3)])], { foundations: [2, 0, 0, 0] });
    const source: Source = { from: 'foundation', suit: 0 };
    expect(targetsFor(start, source)).toEqual([{ to: 'column', column: 0 }]);
    const after = move(start, source, { to: 'column', column: 0 });
    expect(after.foundations).toEqual([1, 0, 0, 0]);
    expect(after.columns[0]?.cards.at(-1)).toBe(card('oros', 2));
  });

  it('una carta con dos sitios posibles los da los dos', () => {
    const start = table([column([card('copas', 2)])], { waste: [card('oros', 1)] });
    expect(targetsFor(start, { from: 'waste' })).toEqual([
      { to: 'foundation', suit: 0 },
      { to: 'column', column: 0 },
    ]);
  });
});

describe('soltar una carta', () => {
  it('vale cualquier columna vacía, pero ninguna otra cosa que no sea un destino', () => {
    const start = table([column([card('oros', 5), card('copas', 12)], 1)]);
    const source = last(0, start);
    expect(accepts(start, source, { to: 'column', column: 1 })).toBe(true);
    expect(accepts(start, source, { to: 'column', column: 6 })).toBe(true);
    expect(accepts(start, source, { to: 'column', column: 0 })).toBe(false);
    expect(accepts(start, source, { to: 'foundation', suit: 1 })).toBe(false);
  });

  it('un palo no entra en el hueco de otro', () => {
    const start = table([], { waste: [card('copas', 1)] });
    expect(accepts(start, { from: 'waste' }, { to: 'foundation', suit: 1 })).toBe(true);
    expect(accepts(start, { from: 'waste' }, { to: 'foundation', suit: 0 })).toBe(false);
  });
});

describe('mazo', () => {
  it('pasa de una en una y vuelve a empezar en el mismo orden', () => {
    const dealt = deal(seeded(2));
    const once = draw(dealt);
    expect(once.waste).toEqual(dealt.stock.slice(-1));
    const passed = dealt.stock.reduce((current) => draw(current), dealt);
    expect(passed.stock).toEqual([]);
    expect(draw(passed)).toEqual(dealt);
  });
});

describe('final', () => {
  it('sin cartas tapadas, subir de una en una siempre acaba ganando', () => {
    // Columnas en bajada y mazo desordenado: lo peor que puede quedar con todo a la vista.
    const runs = [
      [card('oros', 12), card('copas', 11), card('oros', 10), card('copas', 7), card('oros', 6)],
      [card('copas', 12), card('oros', 11), card('copas', 10), card('oros', 7), card('copas', 6)],
    ];
    const placed = new Set(runs.flat());
    let current = table(
      runs.map((cards) => column(cards)),
      { stock: DECK.filter((c) => !placed.has(c)) },
    );
    expect(isAllFaceUp(current)).toBe(true);
    DECK.forEach(() => {
      expect(isWon(current)).toBe(false);
      current = raiseOne(current);
    });
    expect(isWon(current)).toBe(true);
    expect(raiseOne(current)).toBe(current);
  });

  it('sabe cuándo no queda ninguna jugada que haga avanzar', () => {
    const stuck = table([
      column([card('oros', 1), card('copas', 5)], 1),
      column([card('copas', 1), card('copas', 4)], 1),
    ]);
    expect(canProgress(stuck)).toBe(false);
    expect(canProgress({ ...stuck, stock: [card('oros', 4)] })).toBe(true);
    expect(canProgress({ ...stuck, waste: [card('bastos', 1)] })).toBe(true);
  });

  it('pasear una carta sin destapar nada no cuenta como avanzar, pero dejar subir otra sí', () => {
    const start = [column([card('copas', 6), card('oros', 5)]), column([card('bastos', 6)])];
    expect(canProgress(table(start))).toBe(false);
    expect(canProgress(table(start, { foundations: [0, 5, 0, 0] }))).toBe(true);
  });
});

describe('partida', () => {
  it('deshacer vuelve jugada a jugada hasta el reparto', () => {
    const start = newSolitario(seeded(4));
    const one = advance(start, draw(start.table));
    const two = advance(one, draw(one.table));
    expect(undoSolitario(two).table).toEqual(one.table);
    expect(undoSolitario(undoSolitario(two))).toEqual(start);
    expect(undoSolitario(start)).toBe(start);
    expect(raisedCards(start)).toBe(0);
  });

  it('jugando al azar no se pierde ni se duplica ninguna carta', () => {
    const random = seeded(9);
    let current = deal(random);
    for (let step = 0; step < 500; step++) {
      const sources: Source[] = [
        { from: 'waste' },
        ...suits.map((_, suit): Source => ({ from: 'foundation', suit })),
        ...current.columns.flatMap(({ cards }, index) =>
          cards.map((_, at): Source => ({ from: 'column', column: index, index: at })),
        ),
      ];
      const moves = sources.flatMap((source) =>
        targetsFor(current, source).map((target) => ({ source, target })),
      );
      const chosen = moves[Math.floor(random() * (moves.length + 1))];
      current = chosen ? move(current, chosen.source, chosen.target) : draw(current);
      expect(allCards(current)).toEqual(DECK);
      expect(current.columns.every(({ cards, hidden }) => hidden < Math.max(cards.length, 1))).toBe(
        true,
      );
    }
  });
});

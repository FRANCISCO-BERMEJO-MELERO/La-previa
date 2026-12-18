/** Carta de la baraja española de 40: `palo × 10 + rango`, de 0 a 39. */
export type Card = number;

export const suits = ['oros', 'copas', 'espadas', 'bastos'] as const;
export type Suit = (typeof suits)[number];

export const SUIT_SIZE = 10;
export const DECK: readonly Card[] = Array.from(
  { length: suits.length * SUIT_SIZE },
  (_, card) => card,
);
/** Rango del rey: el último de los diez. */
export const KING = SUIT_SIZE - 1;

/** Sin ochos ni nueves: tras el siete va la sota, que es el diez. */
const numbers = [1, 2, 3, 4, 5, 6, 7, 10, 11, 12] as const;

export function suitOf(card: Card): number {
  return Math.floor(card / SUIT_SIZE);
}

/** De 0 (as) a 9 (rey). */
export function rankOf(card: Card): number {
  return card % SUIT_SIZE;
}

export function suitName(card: Card): Suit {
  return suits[suitOf(card)] ?? 'oros';
}

/** El número impreso en la carta. */
export function numberOf(card: Card): number {
  return numbers[rankOf(card)] ?? 0;
}

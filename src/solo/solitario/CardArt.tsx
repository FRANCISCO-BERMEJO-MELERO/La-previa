import type { ReactNode } from 'react';
import { numberOf, rankOf, suitName, suitOf, type Card, type Suit } from './deck';

// Dibujos propios hechos con formas, en el estilo de las portadas.

const suitFills: Record<Suit, string> = {
  oros: 'fill-ground',
  copas: 'fill-tomato',
  espadas: 'fill-sky',
  bastos: 'fill-lime',
};

const suitShapes: Record<Suit, ReactNode> = {
  oros: (
    <>
      <circle cx="12" cy="12" r="10" className="fill-ground" />
      <circle cx="12" cy="12" r="5.5" className="fill-orange" />
      <path d="M12 2v4.5M12 17.5V22M2 12h4.5M17.5 12H22" />
    </>
  ),
  copas: (
    <>
      <path d="M12 14v5" strokeWidth="5" />
      <path d="M4 3h16c0 7-3 11-8 11S4 10 4 3z" className="fill-tomato" />
      <path d="M5 22c0-3 3-4 7-4s7 1 7 4z" className="fill-tomato" />
    </>
  ),
  espadas: (
    <>
      <path d="M12 1.5l3 4V15H9V5.5z" className="fill-sky" />
      <path d="M5 15h14v3H5z" className="fill-ground" />
      <path d="M10 18h4v4.5h-4z" className="fill-tomato" />
    </>
  ),
  bastos: (
    <>
      <path
        d="M8.5 22.500L9 13C5.500 10 6 3 11 2c6-1 8 6 5 11l-1.500 9.500z"
        className="fill-lime"
      />
      <path d="M10.500 7l2 1M13.500 12l-2 1M11.500 17.500h1.500" />
    </>
  ),
};

function Drawing({ size, children }: { size: 24 | 40; children: ReactNode }) {
  return (
    <svg
      viewBox={`0 0 ${String(size)} ${String(size)}`}
      aria-hidden="true"
      className="block w-full fill-none stroke-ink"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

export function SuitArt({ suit }: { suit: Suit }) {
  return <Drawing size={24}>{suitShapes[suit]}</Drawing>;
}

/** Sota con boina, caballo y rey con corona, vestidos del color de su palo. */
const figures: Record<number, (fill: string) => ReactNode> = {
  7: (fill) => (
    <>
      <path d="M6 39c0-8 5-11 14-11s14 3 14 11z" className={fill} />
      <circle cx="20" cy="20" r="9" className="fill-paper" />
      <path d="M8 17c0-11 21-14 25-2-8 3-16 1-25 2z" className={fill} />
      <path d="M29 8c2-5 6-6 9-4-1 4-4 6-7 7" className="fill-paper" />
      <path d="M17 21v1M24 21v1" />
    </>
  ),
  8: (fill) => (
    <>
      <path
        d="M9 39c-1-12 3-17 5-24l-2-9 7 5c9 0 13 7 17 16l-4 5c-5-1-7-3-10-3 0 4 2 6 2 10z"
        className={fill}
      />
      <path d="M13 14C7 19 5 28 5 39M22 18v1M32 27h1" />
    </>
  ),
  9: (fill) => (
    <>
      <path d="M5 39c0-7 6-10 15-10s15 3 15 10z" className={fill} />
      <path d="M11 16v9c0 12 18 12 18 0v-9z" className="fill-paper" />
      <path d="M11 25c3 2 15 2 18 0 0 12-18 12-18 0z" className="fill-ink" />
      <path d="M9 17L7 5l7 5 6-8 6 8 7-5-2 12z" className="fill-ground" />
      <path d="M16 21v1M24 21v1" />
    </>
  ),
};

/** La pinta: los cortes del borde de arriba dicen el palo, como en la baraja de verdad. */
const edgeCuts: Record<Suit, readonly string[]> = {
  oros: [],
  copas: ['left-1/2'],
  espadas: ['left-1/3', 'left-2/3'],
  bastos: ['left-1/4', 'left-1/2', 'left-3/4'],
};

/** Lo impreso en la carta; el marco lo pone quien la usa. */
export function CardFace({ card }: { card: Card }) {
  const suit = suitName(card);
  const figure = figures[rankOf(card)];
  const digits = figure ? 'text-sm tracking-tighter' : 'text-lead';
  return (
    <>
      <span className="absolute inset-x-0.5 top-0.5 flex items-center justify-between">
        <span className={`font-display leading-none ${digits}`}>{numberOf(card)}</span>
        <span className="w-4 shrink-0">
          <SuitArt suit={suit} />
        </span>
      </span>
      <span className="absolute inset-x-1 bottom-0.5">
        {figure ? <Drawing size={40}>{figure(suitFills[suit])}</Drawing> : <SuitArt suit={suit} />}
      </span>
      {edgeCuts[suit].map((position) => (
        <span
          key={position}
          className={`absolute -top-0.5 h-0.5 w-1 -translate-x-1/2 bg-paper ${position}`}
        />
      ))}
    </>
  );
}

const frame = 'absolute aspect-5/8 rounded-naipe border-2 border-ink bg-paper text-ink';

/** Las dos cartas del botón del inicio: solo el dibujo, que a ese tamaño el número no se lee. */
export function CardPair() {
  return (
    <span aria-hidden="true" className="relative block h-10 w-10 shrink-0">
      <span className={`${frame} top-0.5 left-0 flex w-6 -rotate-9 items-center`}>
        <SuitArt suit="oros" />
      </span>
      <span className={`${frame} top-0.5 left-3.5 flex w-6 rotate-9 items-center`}>
        <Drawing size={40}>{figures[9]?.(suitFills.copas)}</Drawing>
      </span>
    </span>
  );
}

const fanPositions = [
  'left-0 top-2 -rotate-12',
  'left-9 top-0.5 -rotate-4',
  'left-18 top-0.5 rotate-4',
  'left-27 top-2 rotate-12',
] as const;

/** Cuatro cartas en abanico: la portada y el resultado. */
export function CardFan({ cards }: { cards: readonly Card[] }) {
  return (
    <span aria-hidden="true" className="relative block h-26 w-41 shrink-0">
      {cards.slice(0, fanPositions.length).map((card, index) => (
        <span key={suitOf(card)} className={`${frame} w-14 ${fanPositions[index] ?? ''}`}>
          <CardFace card={card} />
        </span>
      ))}
    </span>
  );
}

'use client';

import { useRef, type ReactNode } from 'react';
import { copy } from '@/lib/copy';
import { CardFace, SuitArt } from './CardArt';
import { rankOf, suitName, suits, type Card } from './deck';
import { topOfFoundation, type Source, type Table, type Target } from './rules';
import { spotKey, useCardMotion } from './use-card-motion';

const text = copy.solo.solitario;

function cardLabel(card: Card): string {
  return text.card(text.ranks[rankOf(card)] ?? '', text.suits[suitName(card)]);
}

const frame = 'absolute inset-x-0 top-0 block aspect-5/8 rounded-naipe border-2 border-ink';
const marked =
  'z-20 after:absolute after:-inset-1 after:rounded-control after:border-4 after:border-ink after:bg-sky/30';

type SolitarioTableProps = {
  table: Table;
  selected: Source | null;
  /** Los sitios marcados para la carta elegida. */
  targets: readonly Target[];
  /** La carta que acaba de darse la vuelta. */
  revealed: Card | null;
  /** La carta tocada que no puede ir a ningún sitio. */
  refused: Card | null;
  onPick: (source: Source, spot: Target | null) => void;
  onSpot: (spot: Target) => void;
  onDrop: (source: Source, spot: Target) => void;
  onDraw: () => void;
};

/** La mesa: los cuatro huecos, el mazo y las siete columnas. */
export function SolitarioTable({
  table,
  selected,
  targets,
  revealed,
  refused,
  onPick,
  onSpot,
  onDrop,
  onDraw,
}: SolitarioTableProps) {
  const root = useRef<HTMLDivElement>(null);
  const motion = useCardMotion(root, table, onDrop);
  const isMarked = (spot: Target) => targets.some((target) => spotKey(target) === spotKey(spot));

  const card = (value: Card, source: Source, spot: Target | null) => {
    const lifted =
      selected !== null &&
      selected.from === source.from &&
      (selected.from !== 'column' ||
        source.from !== 'column' ||
        (selected.column === source.column && selected.index <= source.index)) &&
      (selected.from !== 'foundation' ||
        source.from !== 'foundation' ||
        selected.suit === source.suit);
    const moving =
      value === revealed ? 'animate-girar' : value === refused ? 'animate-sacudida' : '';
    return (
      <button
        type="button"
        data-card={value}
        aria-label={cardLabel(value)}
        aria-pressed={lifted}
        onPointerDown={(event) => {
          motion.onCardDown(source, event);
        }}
        onClick={() => {
          if (!motion.wasDragged()) onPick(source, spot);
        }}
        className={`${frame} touch-none bg-paper text-ink select-none data-dragging:z-40 ${lifted ? 'z-10 -translate-y-1.5' : ''} ${spot && isMarked(spot) ? marked : ''} ${moving}`}
      >
        <CardFace card={value} />
      </button>
    );
  };

  return (
    <div ref={root} className="flex min-h-0 flex-1 flex-col gap-3">
      <div className="grid grid-cols-7 gap-0.75">
        {suits.map((suit, index) => {
          const spot: Target = { to: 'foundation', suit: index };
          const top = topOfFoundation(table, index);
          return (
            <Slot key={suit} spot={spot}>
              {top === undefined ? (
                <button
                  type="button"
                  aria-label={text.foundation(text.suits[suit])}
                  onClick={() => {
                    onSpot(spot);
                  }}
                  className={`${frame} border-dashed ${isMarked(spot) ? marked : ''}`}
                >
                  <span className="mx-auto block w-3/5 opacity-60">
                    <SuitArt suit={suit} />
                  </span>
                </button>
              ) : (
                <>
                  <Under card={top % 10 > 0 ? top - 1 : undefined} />
                  {card(top, { from: 'foundation', suit: index }, spot)}
                </>
              )}
            </Slot>
          );
        })}
        <span />
        <Slot>
          <Under card={table.waste.at(-2)} />
          {table.waste.slice(-1).map((value) => (
            <span key={value} className="contents">
              {card(value, { from: 'waste' }, null)}
            </span>
          ))}
        </Slot>
        <Slot>
          <Stock table={table} onDraw={onDraw} />
        </Slot>
      </div>
      <div className="grid min-h-0 flex-1 grid-cols-7 gap-0.75">
        {table.columns.map(({ cards, hidden }, column) => {
          const spot: Target = { to: 'column', column };
          return (
            <div
              // Las siete columnas son fijas: su puesto es su identidad.
              key={spotKey(spot)}
              data-spot={spotKey(spot)}
              className="relative flex min-h-0 flex-col"
            >
              {cards.length === 0 ? (
                <div className="relative aspect-5/8 shrink-0">
                  <button
                    type="button"
                    aria-label={text.emptyColumn(column + 1)}
                    onClick={() => {
                      onSpot(spot);
                    }}
                    className={`${frame} border-dashed ${isMarked(spot) ? marked : ''}`}
                  />
                </div>
              ) : null}
              {cards.map((value, index) => {
                const last = index === cards.length - 1;
                // Las de debajo asoman; si la columna es larga, se aprietan para caber.
                const height = last
                  ? 'aspect-5/8 shrink-0'
                  : index < hidden
                    ? 'h-2.25 shrink-0'
                    : 'min-h-6 basis-9.5';
                return (
                  <div key={value} className={`relative ${height}`}>
                    {index < hidden ? (
                      <span aria-hidden="true" className={`${frame} dorso`} />
                    ) : (
                      card(value, { from: 'column', column, index }, last ? spot : null)
                    )}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Slot({ spot, children }: { spot?: Target; children: ReactNode }) {
  return (
    <div {...(spot ? { 'data-spot': spotKey(spot) } : {})} className="relative aspect-5/8">
      {children}
    </div>
  );
}

/** La carta que queda debajo, para que al levantar la de encima no se vea un agujero. */
function Under({ card }: { card: Card | undefined }) {
  if (card === undefined) {
    return <span aria-hidden="true" className={`${frame} border-dashed opacity-60`} />;
  }
  return (
    <span aria-hidden="true" className={`${frame} bg-paper`}>
      <CardFace card={card} />
    </span>
  );
}

function Stock({ table, onDraw }: { table: Table; onDraw: () => void }) {
  const count = table.stock.length;
  const spent = count === 0 && table.waste.length === 0;
  const label = count > 0 ? text.stock(count) : spent ? text.noStock : text.restock;
  return (
    <button
      type="button"
      aria-label={label}
      disabled={spent}
      onClick={onDraw}
      className={`${frame} ${count > 0 ? 'dorso' : 'border-dashed'}`}
    >
      {count > 0 ? (
        <span className="absolute -right-0.5 -bottom-0.5 rounded-naipe border-2 border-ink bg-paper px-1 text-xs font-bold">
          {count}
        </span>
      ) : spent ? null : (
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="mx-auto w-3/5 fill-none stroke-ink"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M19 12a7 7 0 1 1-2-5M18 2v5h-5" />
        </svg>
      )}
    </button>
  );
}

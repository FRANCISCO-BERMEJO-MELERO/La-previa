import {
  useEffect,
  useLayoutEffect,
  useRef,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from 'react';
import { motionMs } from '@/lib/motion';
import { useReducedMotion } from '@/lib/use-reduced-motion';
import { accepts, cardsFrom, type Source, type Table, type Target } from './rules';

/** Menos que esto es un toque, aunque tiemble el dedo. */
const DRAG_START_PX = 8;

type Point = { x: number; y: number };

export function spotKey(spot: Target): string {
  return spot.to === 'foundation'
    ? `foundation-${String(spot.suit)}`
    : `column-${String(spot.column)}`;
}

function cardElements(root: HTMLElement): Map<string, HTMLElement> {
  const found = new Map<string, HTMLElement>();
  for (const element of root.querySelectorAll<HTMLElement>('[data-card]')) {
    found.set(element.dataset.card ?? '', element);
  }
  return found;
}

/** Dónde está el sitio de la carta dentro de la mesa. La carta puede estar girando; su sitio no. */
function placeOf(root: HTMLElement, element: HTMLElement): Point {
  const origin = root.getBoundingClientRect();
  const place = (element.parentElement ?? element).getBoundingClientRect();
  return { x: place.left - origin.left, y: place.top - origin.top };
}

function glide(element: HTMLElement, from: Point): void {
  if (typeof element.animate !== 'function') return;
  element.animate(
    [
      { translate: `${String(from.x)}px ${String(from.y)}px`, zIndex: 30 },
      { translate: '0px 0px', zIndex: 30 },
    ],
    { duration: motionMs.base, easing: 'cubic-bezier(0.3, 0, 0.2, 1)' },
  );
}

function overlap(a: DOMRect, b: DOMRect): number {
  const width = Math.min(a.right, b.right) - Math.max(a.left, b.left);
  const height = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
  return width > 0 && height > 0 ? width * height : 0;
}

/** De los sitios que admiten la carta, el que más tapa; así no hay que apuntar fino. */
function spotUnder(root: HTMLElement, card: DOMRect, table: Table, source: Source): Target | null {
  const spots: Target[] = [
    ...table.foundations.map((_, suit): Target => ({ to: 'foundation', suit })),
    ...table.columns.map((_, column): Target => ({ to: 'column', column })),
  ];
  let best: Target | null = null;
  let most = 0;
  for (const spot of spots) {
    const element = root.querySelector(`[data-spot="${spotKey(spot)}"]`);
    const area = element ? overlap(card, element.getBoundingClientRect()) : 0;
    if (area > most && accepts(table, source, spot)) {
      best = spot;
      most = area;
    }
  }
  return best;
}

type CardMotion = {
  onCardDown: (source: Source, event: ReactPointerEvent<HTMLElement>) => void;
  /** Si el clic que llega es el final de un arrastre y no un toque. Se consulta una vez. */
  wasDragged: () => boolean;
};

/**
 * El movimiento de las cartas: se arrastran con el dedo y, cuando cambia la mesa, se deslizan
 * desde donde estaban. La mesa nunca espera: el estado ya es el nuevo y esto solo lo acompaña.
 */
export function useCardMotion(
  root: RefObject<HTMLElement | null>,
  table: Table,
  onDrop: (source: Source, spot: Target) => void,
): CardMotion {
  const reduced = useReducedMotion();
  const places = useRef(new Map<string, Point>());
  const dragged = useRef(false);
  const listeners = useRef<AbortController | null>(null);

  useLayoutEffect(() => {
    const mesa = root.current;
    if (!mesa) return;
    const next = new Map<string, Point>();
    for (const [card, element] of cardElements(mesa)) {
      const place = placeOf(mesa, element);
      const before = places.current.get(card);
      next.set(card, place);
      if (reduced || !before) continue;
      const from = { x: before.x - place.x, y: before.y - place.y };
      if (Math.abs(from.x) + Math.abs(from.y) > DRAG_START_PX) glide(element, from);
    }
    places.current = next;
  }, [root, table, reduced]);

  useEffect(
    () => () => {
      listeners.current?.abort();
    },
    [],
  );

  const onCardDown = (source: Source, event: ReactPointerEvent<HTMLElement>) => {
    const mesa = root.current;
    dragged.current = false;
    if (!mesa || event.button !== 0 || !event.isPrimary) return;
    const elements = cardElements(mesa);
    const moving = cardsFrom(table, source).flatMap((card) => {
      const element = elements.get(String(card));
      return element ? [{ card: String(card), element }] : [];
    });
    const start = { x: event.clientX, y: event.clientY };
    let offset: Point = { x: 0, y: 0 };
    listeners.current?.abort();
    const controller = new AbortController();
    listeners.current = controller;
    const { signal } = controller;

    const onMove = (move: PointerEvent) => {
      offset = { x: move.clientX - start.x, y: move.clientY - start.y };
      if (!dragged.current && Math.hypot(offset.x, offset.y) < DRAG_START_PX) return;
      dragged.current = true;
      for (const { element } of moving) {
        element.dataset.dragging = '';
        element.style.translate = `${String(offset.x)}px ${String(offset.y)}px`;
      }
    };
    const release = (drop: boolean) => {
      controller.abort();
      if (!dragged.current) return;
      const held = moving[0]?.element.getBoundingClientRect();
      const spot = drop && held ? spotUnder(mesa, held, table, source) : null;
      for (const { card, element } of moving) {
        delete element.dataset.dragging;
        element.style.translate = '';
        const place = placeOf(mesa, element);
        // Se desliza desde donde se ha soltado, tanto si entra como si vuelve.
        if (spot) places.current.set(card, { x: place.x + offset.x, y: place.y + offset.y });
        else if (!reduced) glide(element, offset);
      }
      if (spot) onDrop(source, spot);
    };
    window.addEventListener('pointermove', onMove, { signal });
    window.addEventListener(
      'pointerup',
      () => {
        release(true);
      },
      { signal },
    );
    window.addEventListener(
      'pointercancel',
      () => {
        release(false);
      },
      { signal },
    );
  };

  const wasDragged = () => {
    const result = dragged.current;
    dragged.current = false;
    return result;
  };

  return { onCardDown, wasDragged };
}

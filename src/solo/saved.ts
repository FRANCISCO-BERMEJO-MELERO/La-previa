import { useSyncExternalStore } from 'react';
import type { z } from 'zod';

export type SavedGame<T> = {
  /** La partida guardada, o `null` si no hay ninguna que valga. */
  read: () => T | null;
  write: (game: T | null) => void;
  subscribe: (onChange: () => void) => () => void;
};

function load<T>(key: string, schema: z.ZodType<T>): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return null;
    const parsed = schema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    // Sin almacenamiento o con algo que no es JSON: es lo mismo que no tener partida.
    return null;
  }
}

function store(key: string, game: unknown): void {
  try {
    if (game === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, JSON.stringify(game));
  } catch {
    // El navegador no deja guardar (modo privado, sin espacio): la partida sigue en memoria.
  }
}

/** Una partida a medias en este móvil. Se valida al leerla y después manda la copia en memoria. */
export function createSavedGame<T>(key: string, schema: z.ZodType<T>): SavedGame<T> {
  let current: T | null | undefined;
  const listeners = new Set<() => void>();
  return {
    read: () => {
      current ??= load(key, schema);
      return current;
    },
    write: (game) => {
      current = game;
      store(key, game);
      listeners.forEach((listener) => {
        listener();
      });
    },
    subscribe: (onChange) => {
      listeners.add(onChange);
      return () => {
        listeners.delete(onChange);
      };
    },
  };
}

/** `undefined` mientras no se sabe, en el servidor y al hidratar. */
export function useSavedGame<T>(saved: SavedGame<T>): T | null | undefined {
  return useSyncExternalStore<T | null | undefined>(saved.subscribe, saved.read, () => undefined);
}

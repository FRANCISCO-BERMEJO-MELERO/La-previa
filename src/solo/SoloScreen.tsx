import Link from 'next/link';
import type { ReactNode } from 'react';
import { Pill } from '@/components/Pill';
import { copy } from '@/lib/copy';

/** El color de la mesa de cada juego; el amarillo es el de las salas y el de elegir. */
export type TableColor = 'ground' | 'sky' | 'lime';

const tableClasses: Record<TableColor, string> = {
  ground: 'bg-ground',
  sky: 'bg-sky',
  lime: 'bg-lime',
};

type BackLinkProps = { href: '/' | '/a-solas'; children: string };

export function BackLink({ href, children }: BackLinkProps) {
  return (
    <Link
      href={href}
      className="flex h-11 shrink-0 items-center gap-1 rounded-control border-3 border-ink bg-paper pr-3 pl-2 text-base font-bold"
    >
      <svg
        viewBox="0 0 20 20"
        aria-hidden="true"
        className="w-5 fill-none stroke-ink"
        strokeWidth="3"
      >
        <path d="M13 3l-7 7 7 7" />
      </svg>
      {children}
    </Link>
  );
}

type SoloScreenProps = {
  table: TableColor;
  /** El juego y, si lo tiene, el nivel. */
  pill?: string;
  onHelp?: () => void;
  /** La mesa ocupa justo el alto del móvil, con el margen mínimo. */
  fits?: boolean;
  children?: ReactNode;
};

/** Pantalla de un juego de «A solas»: volver, qué se juega y la ayuda. */
export function SoloScreen({ table, pill, onHelp, fits = false, children }: SoloScreenProps) {
  const size = fits ? 'h-dvh min-h-140 gap-3 p-3' : 'min-h-dvh gap-5 px-6 pt-6 pb-6';
  return (
    <div className={tableClasses[table]}>
      <div className={`mx-auto flex w-full max-w-md flex-col overflow-x-clip ${size}`}>
        <header className="flex items-center justify-between gap-2">
          <BackLink href="/a-solas">{copy.solo.title}</BackLink>
          {pill ? (
            <span className="flex">
              <Pill>{pill}</Pill>
            </span>
          ) : null}
          {onHelp ? (
            <button
              type="button"
              aria-label={copy.solo.help}
              aria-haspopup="dialog"
              onClick={onHelp}
              className="size-11 shrink-0 rounded-full border-3 border-ink bg-paper font-display text-xl"
            >
              ?
            </button>
          ) : (
            <span className="size-11 shrink-0" />
          )}
        </header>
        <main className={`flex min-h-0 flex-1 flex-col ${fits ? 'gap-3' : 'gap-5'}`}>
          {children}
        </main>
      </div>
    </div>
  );
}

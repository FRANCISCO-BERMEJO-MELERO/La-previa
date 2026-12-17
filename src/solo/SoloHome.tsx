'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { Pill } from '@/components/Pill';
import { copy } from '@/lib/copy';
import { useSavedGame } from './saved';
import { CardFan } from './solitario/CardArt';
import { DECK } from './solitario/deck';
import { isWon } from './solitario/rules';
import { raisedCards, savedSolitario } from './solitario/state';
import { BackLink } from './SoloScreen';
import { MiniBoard } from './sudoku/MiniBoard';
import { emptyCells, isSolved, savedSudoku } from './sudoku/state';

// As de oros, sota de copas, caballo de espadas y rey de bastos.
const COVER_CARDS = DECK.filter((card) => [0, 17, 28, 39].includes(card));

export function SoloHome() {
  const sudoku = useSavedGame(savedSudoku);
  const solitario = useSavedGame(savedSolitario);
  const sudokuText = copy.solo.sudoku;
  const solitarioText = copy.solo.solitario;
  const sudokuOver = sudoku ? isSolved(sudoku) : false;
  const solitarioOver = solitario ? isWon(solitario.table) : false;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-5 overflow-x-clip px-6 pt-6 pb-6">
      <header className="flex items-center justify-between gap-3">
        <BackLink href="/">{copy.solo.home}</BackLink>
        <p className="font-display text-title uppercase">{copy.brand}</p>
      </header>
      <main className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <h1 className="font-display text-display-md uppercase">{copy.solo.title}</h1>
          <p className="text-base font-medium">{copy.solo.intro}</p>
        </div>
        <GameLink
          href="/a-solas/sudoku"
          cover="bg-sky"
          art={<MiniBoard />}
          name={sudokuText.name}
          description={sudokuText.description}
          details={
            sudoku && !sudokuOver
              ? sudokuText.resume(sudokuText.levels[sudoku.level].name, emptyCells(sudoku))
              : sudokuText.details
          }
          unfinished={Boolean(sudoku) && !sudokuOver}
          onOpen={() => {
            if (sudokuOver) savedSudoku.write(null);
          }}
        />
        <GameLink
          href="/a-solas/solitario"
          cover="bg-lime"
          art={<CardFan cards={COVER_CARDS} />}
          name={solitarioText.name}
          description={solitarioText.description}
          details={
            solitario && !solitarioOver
              ? solitarioText.resume(raisedCards(solitario))
              : solitarioText.details
          }
          unfinished={Boolean(solitario) && !solitarioOver}
          onOpen={() => {
            if (solitarioOver) savedSolitario.write(null);
          }}
        />
      </main>
    </div>
  );
}

type GameLinkProps = {
  href: '/a-solas/sudoku' | '/a-solas/solitario';
  cover: 'bg-sky' | 'bg-lime';
  art: ReactNode;
  name: string;
  description: string;
  details: string;
  unfinished: boolean;
  /** Una partida ya terminada no se vuelve a enseñar: se empieza otra. */
  onOpen: () => void;
};

function GameLink({
  href,
  cover,
  art,
  name,
  description,
  details,
  unfinished,
  onOpen,
}: GameLinkProps) {
  return (
    <Link
      href={href}
      onClick={onOpen}
      className="flex flex-col overflow-hidden rounded-card border-3 border-ink bg-paper shadow-hard"
    >
      <span
        className={`relative flex h-37.5 items-center justify-center border-b-3 border-ink ${cover}`}
      >
        {art}
        {unfinished ? (
          <span className="absolute top-2.5 right-2.5 flex rotate-4">
            <Pill>{copy.solo.unfinished}</Pill>
          </span>
        ) : null}
      </span>
      <span className="flex flex-col gap-1 px-4 py-3.5">
        <span className="font-display text-title uppercase">{name}</span>
        <span className="text-sm font-medium">{description}</span>
        <span className="text-label font-bold">{details}</span>
      </span>
    </Link>
  );
}

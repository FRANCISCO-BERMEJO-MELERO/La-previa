'use client';

import { useEffect, useState } from 'react';
import { copy } from '@/lib/copy';
import { motionMs } from '@/lib/motion';
import { useReducedMotion } from '@/lib/use-reduced-motion';
import { useSavedGame } from '../saved';
import { SoloDialogs, type SoloDialog } from '../SoloDialogs';
import { SoloResult } from '../SoloResult';
import { SoloScreen } from '../SoloScreen';
import { CardFan } from './CardArt';
import { DECK, KING, rankOf, type Card } from './deck';
import {
  accepts,
  canProgress,
  cardsFrom,
  draw,
  isAllFaceUp,
  isWon,
  move,
  raiseOne,
  targetsFor,
  uncovered,
  type Source,
  type Table,
  type Target,
} from './rules';
import { SolitarioTable } from './SolitarioTable';
import { advance, newSolitario, savedSolitario, undoSolitario, type Solitario } from './state';

const text = copy.solo.solitario;
const KINGS = DECK.filter((card) => rankOf(card) === KING);

function dealAgain(): void {
  savedSolitario.write(newSolitario(Math.random));
}

export function SolitarioGame() {
  const game = useSavedGame(savedSolitario);

  // Se llega sin partida desde «A solas» o escribiendo la dirección: se reparte sin preguntar.
  useEffect(() => {
    if (game === null) dealAgain();
  }, [game]);

  if (!game) return <SoloScreen table="lime" pill={text.name} />;
  if (isWon(game.table)) {
    return (
      <SoloResult
        table="lime"
        pill={text.name}
        art={<CardFan cards={KINGS} />}
        title={text.solved}
        seal={text.solvedSeal}
        again={text.other}
        onAgain={dealAgain}
      />
    );
  }
  return <Play game={game} />;
}

function Play({ game }: { game: Solitario }) {
  const { table } = game;
  const reduced = useReducedMotion();
  const [selected, setSelected] = useState<Source | null>(null);
  const [revealed, setRevealed] = useState<Card | null>(null);
  const [refused, setRefused] = useState<Card | null>(null);
  const [finishing, setFinishing] = useState(false);
  const [dialog, setDialog] = useState<SoloDialog | null>(null);

  // «Terminar» sube las cartas de una en una para que se vean llegar.
  useEffect(() => {
    if (!finishing) return;
    const timer = setTimeout(() => {
      savedSolitario.write({ ...game, table: raiseOne(table) });
    }, motionMs.rapido);
    return () => {
      clearTimeout(timer);
    };
  }, [finishing, game, table]);

  const settle = (next: Solitario, shown: Card | null) => {
    setSelected(null);
    setRefused(null);
    setRevealed(shown);
    savedSolitario.write(next);
  };

  const play = (source: Source, target: Target) => {
    const next = move(table, source, target);
    settle(advance(game, next), uncovered(table, next));
  };

  const pick = (source: Source, spot: Target | null) => {
    if (selected && spot && accepts(table, selected, spot)) {
      play(selected, spot);
      return;
    }
    if (selected && sameSource(selected, source)) {
      setSelected(null);
      return;
    }
    const targets = targetsFor(table, source);
    const [only] = targets;
    if (only && targets.length === 1) {
      play(source, only);
      return;
    }
    setSelected(only ? source : null);
    setRefused(only ? null : (cardsFrom(table, source)[0] ?? null));
  };

  const allFaceUp = isAllFaceUp(table);
  const stuck = !allFaceUp && !canProgress(table);

  return (
    <SoloScreen
      table="lime"
      pill={text.name}
      fits
      onHelp={() => {
        setDialog('help');
      }}
    >
      <SolitarioTable
        table={table}
        selected={selected}
        targets={selected ? targetsFor(table, selected) : []}
        revealed={revealed}
        refused={refused}
        onPick={pick}
        onSpot={(spot) => {
          if (selected && accepts(table, selected, spot)) play(selected, spot);
          else setSelected(null);
        }}
        onDrop={play}
        onDraw={() => {
          const next = draw(table);
          settle(advance(game, next), next.waste.at(-1) ?? null);
        }}
      />
      <p role="status" className="min-h-5 text-center text-md font-bold">
        {selected ? text.pickTarget : stuck ? text.stuck : null}
      </p>
      <div className="grid grid-cols-2 gap-2">
        <ActionButton
          disabled={game.history.length === 0}
          onClick={() => {
            setFinishing(false);
            settle(undoSolitario(game), null);
          }}
        >
          {copy.solo.undo}
        </ActionButton>
        {allFaceUp ? (
          <ActionButton
            main
            disabled={finishing}
            onClick={() => {
              settle(advance(game, reduced ? raiseAll(table) : raiseOne(table)), null);
              setFinishing(!reduced);
            }}
          >
            {text.finish}
          </ActionButton>
        ) : (
          <ActionButton
            onClick={() => {
              setDialog('replace');
            }}
          >
            {text.other}
          </ActionButton>
        )}
      </div>
      <SoloDialogs
        game="solitario"
        open={dialog}
        onClose={() => {
          setDialog(null);
        }}
        onReplace={() => {
          setDialog(null);
          settle(newSolitario(Math.random), null);
        }}
      />
    </SoloScreen>
  );
}

function raiseAll(table: Table): Table {
  return DECK.reduce((current) => raiseOne(current), table);
}

function sameSource(a: Source, b: Source): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

type ActionButtonProps = {
  main?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: string;
};

function ActionButton({ main = false, disabled = false, onClick, children }: ActionButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`h-12 rounded-control border-3 border-ink text-md font-bold disabled:border-dashed disabled:bg-transparent ${main ? 'bg-tomato' : 'bg-paper'}`}
    >
      {children}
    </button>
  );
}

'use client';

import { useState } from 'react';
import { Button } from '@/components/Button';
import { copy } from '@/lib/copy';
import { useSavedGame } from '../saved';
import { SoloDialogs, type SoloDialog } from '../SoloDialogs';
import { SoloResult } from '../SoloResult';
import { SoloScreen } from '../SoloScreen';
import { CELLS, DIGITS, isRepeated } from './board';
import { levels, type Level } from './generate';
import { MiniBoard } from './MiniBoard';
import {
  canClear,
  clearCell,
  emptyCells,
  isGiven,
  isSolved,
  newSudoku,
  placeDigit,
  remaining,
  savedSudoku,
  toggleNote,
  undoSudoku,
  wrongCells,
  type Sudoku,
} from './state';
import { SudokuBoard } from './SudokuBoard';

const text = copy.solo.sudoku;

export function SudokuGame() {
  const game = useSavedGame(savedSudoku);
  if (game === undefined) return <SoloScreen table="ground" pill={text.name} />;
  if (game === null) return <LevelPicker />;
  const level = text.levels[game.level].name;
  if (isSolved(game)) {
    return (
      <SoloResult
        table="sky"
        pill={text.pill(level)}
        art={<MiniBoard />}
        title={text.solved}
        seal={text.solvedLevel(level)}
        again={text.again}
        onAgain={() => {
          savedSudoku.write(null);
        }}
      />
    );
  }
  return <Play game={game} />;
}

function LevelPicker() {
  const [level, setLevel] = useState<Level>('facil');
  const [dialog, setDialog] = useState<SoloDialog | null>(null);
  return (
    <SoloScreen
      table="ground"
      onHelp={() => {
        setDialog('help');
      }}
    >
      <h1 className="font-display text-display-md uppercase">{text.name}</h1>
      <div role="group" aria-label={text.levelLegend} className="flex flex-col gap-3.5">
        {levels.map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === level}
            onClick={() => {
              setLevel(id);
            }}
            className={`flex min-h-19 flex-col justify-center gap-1 rounded-button border-3 border-ink px-4 text-left ${id === level ? 'bg-lime shadow-hard' : 'bg-paper'}`}
          >
            <span className="font-display text-xl leading-none uppercase">
              {text.levels[id].name}
            </span>
            <span className="text-sm font-medium">{text.levels[id].text}</span>
          </button>
        ))}
      </div>
      <div className="mt-auto flex">
        <Button
          fullWidth
          onClick={() => {
            savedSudoku.write(newSudoku(level, Math.random));
          }}
        >
          {text.start}
        </Button>
      </div>
      <SoloDialogs
        game="sudoku"
        open={dialog}
        onClose={() => {
          setDialog(null);
        }}
        onReplace={() => {
          setDialog(null);
        }}
      />
    </SoloScreen>
  );
}

function Play({ game }: { game: Sudoku }) {
  const [selected, setSelected] = useState<number | null>(null);
  const [noting, setNoting] = useState(false);
  const [wrong, setWrong] = useState<readonly number[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [dialog, setDialog] = useState<SoloDialog | null>(null);

  const save = (next: Sudoku) => {
    setWrong([]);
    setNotice(null);
    savedSudoku.write(next);
  };

  const enter = (digit: number) => {
    if (selected === null) setNotice(text.notices.pickFirst);
    else if (isGiven(game, selected)) setNotice(text.notices.given);
    else if (!noting) save(placeDigit(game, selected, digit));
    else if (game.values[selected] !== 0) setNotice(text.notices.clearFirst);
    else save(toggleNote(game, selected, digit));
  };

  const clear = () => {
    if (selected !== null && canClear(game, selected)) save(clearCell(game, selected));
  };

  // Completo, sin repeticiones a la vista y aun así mal: hay que decirlo.
  const mismatch = emptyCells(game) === 0 && !CELLS.some((cell) => isRepeated(game.values, cell));
  const hint = selected === null ? text.notices.pick : null;

  return (
    <SoloScreen
      table="sky"
      pill={text.pill(text.levels[game.level].name)}
      fits
      onHelp={() => {
        setDialog('help');
      }}
    >
      <SudokuBoard
        game={game}
        selected={selected}
        wrong={wrong}
        onSelect={(cell) => {
          setSelected(cell);
          setNotice(null);
        }}
        onDigit={enter}
        onClear={clear}
      />
      <p role="status" className="min-h-5 text-center text-md font-bold">
        {notice ?? (mismatch ? text.notices.mismatch : hint)}
      </p>
      <div className="flex gap-2">
        <Tool
          disabled={game.history.length === 0}
          onClick={() => {
            save(undoSudoku(game));
          }}
        >
          {copy.solo.undo}
        </Tool>
        <Tool disabled={selected === null || !canClear(game, selected)} onClick={clear}>
          {text.clear}
        </Tool>
        <Tool
          pressed={noting}
          onClick={() => {
            setNoting(!noting);
          }}
        >
          {text.notes}
        </Tool>
        <Tool
          onClick={() => {
            const cells = wrongCells(game);
            setWrong(cells);
            setNotice(cells.length > 0 ? text.notices.wrong(cells.length) : text.notices.fine);
          }}
        >
          {text.check}
        </Tool>
      </div>
      <div className="grid grid-cols-5 gap-2">
        {DIGITS.map((digit) => {
          const left = remaining(game, digit);
          return (
            <button
              key={digit}
              type="button"
              aria-label={text.digit(digit, left)}
              disabled={left === 0}
              onClick={() => {
                enter(digit);
              }}
              className="flex h-14 flex-col items-center justify-center gap-0.5 rounded-chip border-3 border-ink bg-paper disabled:border-dashed disabled:bg-transparent"
            >
              <span className="font-display text-2xl leading-none">{digit}</span>
              <span className="text-xs leading-none font-bold">{text.left(left)}</span>
            </button>
          );
        })}
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => {
            setDialog('replace');
          }}
          className="h-14 rounded-chip border-3 border-ink text-sm font-bold"
        >
          {text.other}
        </button>
      </div>
      <SoloDialogs
        game="sudoku"
        open={dialog}
        onClose={() => {
          setDialog(null);
        }}
        onReplace={() => {
          savedSudoku.write(null);
        }}
      />
    </SoloScreen>
  );
}

type ToolProps = {
  pressed?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: string;
};

function Tool({ pressed, disabled = false, onClick, children }: ToolProps) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      disabled={disabled}
      onClick={onClick}
      className={`h-12 grow rounded-control border-3 border-ink px-1 text-sm font-bold disabled:border-dashed disabled:bg-transparent ${pressed ? 'bg-ink text-paper' : 'bg-paper'}`}
    >
      {children}
    </button>
  );
}

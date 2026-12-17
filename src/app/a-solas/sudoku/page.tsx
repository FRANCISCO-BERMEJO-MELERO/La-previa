import type { Metadata } from 'next';
import { copy } from '@/lib/copy';
import { SudokuGame } from '@/solo/sudoku/SudokuGame';

export const metadata: Metadata = { title: `${copy.solo.sudoku.name} · ${copy.brand}` };

export default function SudokuPage() {
  return <SudokuGame />;
}

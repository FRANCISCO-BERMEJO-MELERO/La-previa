/** Tablero de 81 casillas por filas; 0 es una casilla vacía. */
export type Board = readonly number[];

export const CELLS: readonly number[] = Array.from({ length: 81 }, (_, cell) => cell);
export const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

export function rowOf(cell: number): number {
  return Math.floor(cell / 9);
}

export function columnOf(cell: number): number {
  return cell % 9;
}

function boxOf(cell: number): number {
  return Math.floor(rowOf(cell) / 3) * 3 + Math.floor(columnOf(cell) / 3);
}

/** Las 9 filas, las 9 columnas y los 9 cuadros. */
export const UNITS: readonly (readonly number[])[] = [rowOf, columnOf, boxOf].flatMap((unitOf) =>
  Array.from({ length: 9 }, (_, unit) => CELLS.filter((cell) => unitOf(cell) === unit)),
);

const PEERS: readonly (readonly number[])[] = CELLS.map((cell) =>
  CELLS.filter(
    (other) =>
      other !== cell &&
      (rowOf(other) === rowOf(cell) ||
        columnOf(other) === columnOf(cell) ||
        boxOf(other) === boxOf(cell)),
  ),
);

/** Las otras 20 casillas de su fila, su columna y su cuadro. */
export function peersOf(cell: number): readonly number[] {
  return PEERS[cell] ?? [];
}

/** Los números que no chocan con ninguno de los que ya hay. */
export function candidates(board: Board, cell: number): number[] {
  const seen = new Set(peersOf(cell).map((peer) => board[peer]));
  return DIGITS.filter((digit) => !seen.has(digit));
}

/** Si el número de la casilla se repite en su fila, su columna o su cuadro. */
export function isRepeated(board: Board, cell: number): boolean {
  const value = board[cell];
  return value !== undefined && value !== 0 && peersOf(cell).some((peer) => board[peer] === value);
}

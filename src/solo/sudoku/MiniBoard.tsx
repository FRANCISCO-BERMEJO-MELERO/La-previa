const cells = ['5', '', '8', '', '2', '', '7', '', '1'] as const;
const CENTER = 4;

/** Un cuadro de sudoku: la portada y el resultado. */
export function MiniBoard() {
  return (
    <span
      aria-hidden="true"
      className="grid -rotate-4 grid-cols-3 gap-0.5 border-3 border-ink bg-ink font-display text-xl"
    >
      {cells.map((value, cell) => (
        <span
          // Nueve casillas fijas: su puesto es su identidad.
          key={`casilla-${String(cell)}`}
          className={`flex size-9.5 items-center justify-center ${cell === CENTER ? 'bg-lime' : 'bg-paper'}`}
        >
          {value}
        </span>
      ))}
    </span>
  );
}

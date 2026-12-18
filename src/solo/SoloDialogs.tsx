import { Button } from '@/components/Button';
import { Dialog } from '@/components/Dialog';
import { copy } from '@/lib/copy';

export type SoloDialog = 'help' | 'replace';

type SoloDialogsProps = {
  game: 'sudoku' | 'solitario';
  open: SoloDialog | null;
  onClose: () => void;
  onReplace: () => void;
};

/** «Cómo se juega» y la confirmación para dejar la partida por otra. */
export function SoloDialogs({ game, open, onClose, onReplace }: SoloDialogsProps) {
  const { name, howTo, replace } = copy.solo[game];
  return (
    <>
      <Dialog
        open={open === 'help'}
        title={copy.howTo.title(name)}
        closeLabel={copy.solo.understood}
        onClose={onClose}
      >
        <ol className="flex list-decimal flex-col gap-2.5 pl-5 text-base font-medium">
          {howTo.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </Dialog>
      <Dialog
        open={open === 'replace'}
        title={replace.title}
        closeLabel={replace.cancel}
        onClose={onClose}
      >
        <p className="text-base">{replace.text}</p>
        <Button fullWidth onClick={onReplace}>
          {replace.confirm}
        </Button>
      </Dialog>
    </>
  );
}

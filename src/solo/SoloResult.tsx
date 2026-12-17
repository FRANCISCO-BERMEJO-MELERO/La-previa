import type { ReactNode } from 'react';
import { Button, LinkButton } from '@/components/Button';
import { Card } from '@/components/Card';
import { copy } from '@/lib/copy';
import { SoloScreen, type TableColor } from './SoloScreen';

type SoloResultProps = {
  table: TableColor;
  pill: string;
  art: ReactNode;
  title: string;
  seal: string;
  again: string;
  onAgain: () => void;
};

export function SoloResult({ table, pill, art, title, seal, again, onAgain }: SoloResultProps) {
  return (
    <SoloScreen table={table} pill={pill}>
      <div className="my-auto">
        <Card variant="hero" tilt="left">
          <div className="flex flex-col items-center gap-6 py-3 text-center">
            {art}
            <h1 className="font-display text-display-sm uppercase">{title}</h1>
            <span className="animate-sello tilt-pill-right rounded-control border-3 border-ink bg-lime px-3.5 py-1.5 font-display text-lg uppercase">
              {seal}
            </span>
          </div>
        </Card>
      </div>
      <Button fullWidth onClick={onAgain}>
        {again}
      </Button>
      <LinkButton href="/a-solas" variant="secondary" fullWidth>
        {copy.solo.otherGame}
      </LinkButton>
    </SoloScreen>
  );
}

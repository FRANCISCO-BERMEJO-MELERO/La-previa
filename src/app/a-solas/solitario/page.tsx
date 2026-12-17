import type { Metadata } from 'next';
import { copy } from '@/lib/copy';
import { SolitarioGame } from '@/solo/solitario/SolitarioGame';

export const metadata: Metadata = { title: `${copy.solo.solitario.name} · ${copy.brand}` };

export default function SolitarioPage() {
  return <SolitarioGame />;
}

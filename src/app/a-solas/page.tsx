import type { Metadata } from 'next';
import { copy } from '@/lib/copy';
import { SoloHome } from '@/solo/SoloHome';

export const metadata: Metadata = { title: `${copy.solo.title} · ${copy.brand}` };

export default function SoloPage() {
  return <SoloHome />;
}

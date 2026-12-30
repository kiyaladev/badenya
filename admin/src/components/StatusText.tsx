import type { Tone } from '../utils/ui';

const toneText: Record<Tone, string> = {
  success: 'text-success',
  warning: 'text-warning',
  danger: 'text-danger',
  neutral: 'text-ink-muted',
};
const toneDot: Record<Tone, string> = {
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
  neutral: 'bg-ink-subtle',
};

/** État affiché en texte coloré précédé d'un point de 6 px (DESIGN.md). */
export default function StatusText({ tone, children }: { tone: Tone; children: string }) {
  return <span className={`inline-flex items-center gap-1.5 text-sm font-medium whitespace-nowrap ${toneText[tone]}`}>
    <span aria-hidden="true" className={`h-1.5 w-1.5 shrink-0 rounded-full ${toneDot[tone]}`} />{children}
  </span>;
}

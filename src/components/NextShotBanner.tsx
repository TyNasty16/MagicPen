import { nextShotBanner } from '../lib/nextShotBanner';

/**
 * The next shot on a strip of blue washi tape under Home's date (workflow 58, mockup A). Tap opens Doses. Facts only,
 * the same calm look in every state; nothing when no date can be worked out.
 */
export default function NextShotBanner({ next }: { next: { date: Date; daysAway: number } | null }) {
  if (!next) return null;
  const t = nextShotBanner(next.daysAway, next.date);
  return (
    <a
      href="#/injections?from=home"
      aria-label={t.label}
      className="-mx-1.5 flex min-h-11 flex-wrap items-baseline gap-x-2 bg-tape-blue px-4 py-2 text-pen no-underline"
      style={{ transform: 'rotate(-0.8deg)', clipPath: 'polygon(0 6%, 2% 0, 98% 4%, 100% 0, 99% 50%, 100% 100%, 97% 96%, 3% 100%, 0 94%, 1% 50%)' }}
    >
      <span className="font-script text-[24px] leading-tight font-bold">{t.main}</span>
      <span className="font-hand text-[16px] text-pen">{t.small}</span>
      <span aria-hidden className="ml-auto font-script text-[22px]">→</span>
    </a>
  );
}

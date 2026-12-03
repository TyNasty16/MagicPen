import { useEffect, useRef, useState } from 'react';
import type { Celebration } from '../lib/milestoneCheck';
import { confettiBurst } from './confetti';

const SHOW_MS = 5000;

/** Milestone pop-up (workflow 12): a title that slams in, the factual lines, a confetti burst. Closes after 5 s or on any tap. */
export default function MilestonePopup({ celebration, onClose }: { celebration: Celebration; onClose: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [leaving, setLeaving] = useState(false);
  // Lets the protein shaker wait for this pop-up to close before its goal moment (workflow 16).
  useEffect(() => {
    document.body.dataset.milestone = 'open';
    return () => { delete document.body.dataset.milestone; };
  }, []);
  useEffect(() => {
    setLeaving(false);
    const stop = canvas.current ? confettiBurst(canvas.current) : () => undefined;
    const fade = setTimeout(() => setLeaving(true), SHOW_MS - 400);
    const done = setTimeout(onClose, SHOW_MS);
    return () => { stop(); clearTimeout(fade); clearTimeout(done); };
  }, [celebration, onClose]);

  return (
    // A tap anywhere, on the card or away from it, closes it.
    // Centred, with the app blurred and dimmed behind it so it stands out (owner, 2026-11-27).
    <div className={`fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/25 py-[max(1rem,env(safe-area-inset-top))] backdrop-blur-md ${leaving ? 'milestone-leave' : ''}`} onClick={onClose}>
      <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" />
      <div className="relative w-full max-w-md px-4">
        <div role="status" aria-live="polite" className="milestone-card hand-box bg-paper p-5 text-center shadow-[0_10px_30px_rgb(77_71_64/0.18)]">
          <p className="sr-only">Milestone reached</p>
          <p className="sr-only">{celebration.title}</p>
          <div aria-hidden className="milestone-title"><Stamp title={celebration.title} /></div>
          <ul className="mt-2 space-y-1 text-lg">
            {celebration.lines.map((l) => <li key={`${l.series}-${l.n}`}>{l.text}</li>)}
          </ul>
          <p className="mt-3 text-[15px] text-pencil">tap to close</p>
          <button type="button" className="sr-only focus:not-sr-only focus:mt-2 focus:underline" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}

/**
 * The milestone title as an inked rubber stamp (workflow 35): a double-bordered rust frame pressed on a little crooked,
 * with a few paper-coloured specks where the ink didn't take. Long titles ("NO STOPPING YOU") are squeezed to fit.
 */
function Stamp({ title }: { title: string }) {
  return (
    <svg viewBox="0 0 260 112" className="mx-auto w-[min(100%,260px)] -rotate-[7deg]">
      <rect x="6" y="8" width="248" height="96" rx="14" fill="none" stroke="#9a3f27" strokeWidth="4" />
      <rect x="14" y="16" width="232" height="80" rx="9" fill="none" stroke="#9a3f27" strokeWidth="1.5" />
      <text x="130" y="70" textAnchor="middle" textLength={title.length > 11 ? 232 : undefined} lengthAdjust="spacingAndGlyphs" style={{ fontFamily: 'var(--font-script)' }} fontWeight="700" fontSize="40" fill="#9a3f27" letterSpacing="1.5">{title}</text>
      <g fill="#fbf8f1" opacity=".6">
        <circle cx="40" cy="30" r="1.4" /><circle cx="180" cy="86" r="1.6" /><circle cx="110" cy="58" r="1.1" /><circle cx="214" cy="38" r="1.2" /><circle cx="76" cy="84" r="1.3" /><circle cx="148" cy="24" r="1" />
      </g>
    </svg>
  );
}

import type { ReactNode } from 'react';

// Shared parts of the journal look (workflow 27): washi-tape headings, circled choices, bullet-journal signifiers,
// and the hand-drawn wobble filter for static drawings.

export type TapeColour = 'rose' | 'blue' | 'sage' | 'butter';
const TAPE: Record<TapeColour, string> = { rose: 'bg-tape-rose', blue: 'bg-tape-blue', sage: 'bg-tape-sage', butter: 'bg-tape-butter' };

/** A section heading written on a strip of washi tape, a little crooked. */
export function Tape({ children, colour = 'rose', tilt = -1.5, as: Tag = 'h2' }: { children: ReactNode; colour?: TapeColour; tilt?: number; as?: 'h2' | 'h3' | 'span' }) {
  return (
    <Tag className={`inline-block px-3 py-0.5 font-script text-[22px] leading-tight font-bold text-pen ${TAPE[colour]}`} style={{ transform: `rotate(${tilt}deg)` }}>
      {children}
    </Tag>
  );
}

/** Choices written in a row; the chosen one is circled by hand. Buttons are at least 44 px tall. */
export function Circled<T extends string>({ label, value, onChange, options }: { label: string; value: T; onChange: (v: T) => void; options: { id: T; label: string; aria?: string }[] }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center gap-1">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={value === o.id}
          aria-label={o.aria}
          onClick={() => onChange(o.id)}
          className={`min-h-11 min-w-11 px-2.5 font-script text-[21px] leading-none ${value === o.id ? 'rounded-[50%] border-[1.5px] border-pen text-pen' : 'text-pencil'}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Bullet-journal signifiers: • done, × injection, − symptom, ○ coming up. */
export const SIGNIFIERS = { done: '•', injection: '×', symptom: '−', upcoming: '○' } as const;
export type Signifier = keyof typeof SIGNIFIERS;

/** One line of a bullet-journal log. The mark is decoration; the text carries the meaning. */
export function LogLine({ mark, children }: { mark: Signifier; children: ReactNode }) {
  return (
    <li className="flex items-baseline gap-3 text-lg">
      <span aria-hidden className="w-3.5 shrink-0 font-bold">{SIGNIFIERS[mark]}</span>
      <span className="min-w-0">{children}</span>
    </li>
  );
}

/** The key that explains the signifiers. */
export function SignifierKey() {
  return <p className="text-[15px] text-pencil">• done · × injection · − symptom · ○ coming up</p>;
}

/**
 * The hand-drawn wobble, a gentle SVG displacement used on still drawings only (never on animated ones, which would
 * redraw it every frame). Render once per screen and set `filter="url(#ink-wobble)"` on a drawing's group.
 * `WOBBLE_ON` is the off switch (a future "plain mode", I-135, can turn it off).
 */
export const WOBBLE_ON = true;
export const wobble = WOBBLE_ON ? 'url(#ink-wobble)' : undefined;
export function InkFilters() {
  return (
    <svg width="0" height="0" aria-hidden className="absolute">
      <defs>
        <filter id="ink-wobble" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="1" seed="7" />
          <feDisplacementMap in="SourceGraphic" scale="1.1" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
  );
}

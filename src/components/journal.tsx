import { useState, type ReactNode } from 'react';
import { KEYS, type KeyScreen } from '../lib/keys';
import { tapeLook } from '../lib/tapeStyle';
import BottomSheet from './BottomSheet';
import { BackIcon } from './icons';

// Shared parts of the journal look (workflow 27): washi-tape headings, circled choices, bullet-journal signifiers,
// and the hand-drawn wobble filter for static drawings.

export type TapeColour = 'rose' | 'blue' | 'sage' | 'butter';
const TAPE: Record<TapeColour, string> = { rose: 'bg-tape-rose', blue: 'bg-tape-blue', sage: 'bg-tape-sage', butter: 'bg-tape-butter' };

/** A section heading written on a strip of washi tape, a little crooked. */
export function Tape({ children, colour = 'rose', tilt = -1.5, as: Tag = 'h2', id }: { children: ReactNode; colour?: TapeColour; tilt?: number; as?: 'h2' | 'h3' | 'span'; id?: string }) {
  // Cut a little differently per heading (workflow 32): width, tilt, shade and torn ends come from its words.
  const look = tapeLook(typeof children === 'string' ? children : (id ?? colour + tilt));
  return (
    <Tag
      id={id}
      className={`inline-block py-0.5 font-script text-[22px] leading-tight font-bold text-pen ${TAPE[colour]}`}
      style={{ transform: `rotate(${tilt + look.tiltDelta}deg)`, paddingInline: look.padX, filter: `brightness(${look.shade})`, clipPath: look.torn }}
    >
      {children}
    </Tag>
  );
}

/** A page title in script, with a back link that stays in reach while the page scrolls. */
export function JournalHeader({ title, backHref, size = 44, children }: { title: string; backHref?: string; size?: number; children?: ReactNode }) {
  return (
    <div className="sticky top-0 z-10 -mx-1 flex items-center gap-1 bg-paper/95 px-1 py-1">
      {backHref && <a href={backHref} aria-label="Back" className="-ml-2 grid size-11 place-items-center text-pen"><BackIcon /></a>}
      <h1 className="font-script leading-none font-bold" style={{ fontSize: size }}>{title}</h1>
      {children && <span className="ml-auto">{children}</span>}
    </div>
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

/** A minor heading: handwriting with a pen underline (workflow 30), so washi tape is kept for the main sections. */
export function Underlined({ children, id, as: Tag = 'h2', className = '' }: { children: ReactNode; id?: string; as?: 'h2' | 'h3'; className?: string }) {
  return (
    <Tag id={id} className={`relative inline-block pb-1.5 font-script text-[23px] leading-tight font-bold text-pen ${className}`}>
      {children}
      <svg aria-hidden viewBox="0 0 120 8" preserveAspectRatio="none" className="absolute bottom-0 left-0 h-[7px] w-full">
        <path d="M2 5 C30 2 60 7 90 4 S110 3 118 5" stroke="#776c5e" strokeWidth="1.6" fill="none" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
    </Tag>
  );
}

/** The circled "?" by a screen's title (workflow 30): opens that screen's short key, so the page itself explains less. */
export function KeyButton({ screen }: { screen: KeyScreen }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" aria-label="How to read this page" onClick={() => setOpen(true)} className="grid size-11 shrink-0 place-items-center">
        <span aria-hidden className="grid size-8 place-items-center rounded-[48%_52%_50%_46%] border-[1.5px] border-pen font-script text-[22px] leading-none font-bold">?</span>
      </button>
      {open && (
        <BottomSheet title="How to read this page" onClose={() => setOpen(false)} footer={<button type="button" onClick={() => setOpen(false)} className="min-h-11 w-full bg-pen text-lg text-paper">Got it</button>}>
          <ul className="space-y-2.5 text-lg leading-snug">{KEYS[screen].map((k) => <li key={k}>{k}</li>)}</ul>
        </BottomSheet>
      )}
    </>
  );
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

/**
 * The main "+ log …" button, drawn differently on each screen so no two look stamped (workflow 31): a crooked pen box
 * (Doses), a circled + beside underlined handwriting (Body), a strip of washi tape (Symptoms). Words and 44px stay.
 * It draws itself in over half a second when the screen opens (workflow 32; Reduce Motion turns that off).
 */
export function LogButton({ look, onClick, children }: { look: 'box' | 'circle' | 'tape'; onClick: () => void; children: string }) {
  if (look === 'circle') {
    return (
      <button type="button" onClick={onClick} className="draw-in flex min-h-11 items-center gap-2.5 text-xl text-pen">
        <span aria-hidden className="grid size-9 place-items-center rounded-[48%_52%_50%_46%] border-[1.8px] border-rust font-script text-[28px] leading-none font-bold text-rust">+</span>
        <span className="border-b-[1.6px] border-pen leading-tight">{children.replace(/^\+ /, '')}</span>
      </button>
    );
  }
  const cls = look === 'box' ? 'hand-box !border-[1.8px] !border-pen -rotate-[0.6deg] bg-[#fffdf8] text-xl' : '-rotate-[1.2deg] bg-tape-sage font-script text-[22px] font-bold shadow-[0_1px_0_#b9c7a4]';
  return <button type="button" onClick={onClick} className={`draw-in min-h-11 w-full text-pen ${cls}`}>{children}</button>;
}

/**
 * A tick box drawn by hand (workflow 32): a wobbly pen square, and a rust tick when ticked. The real checkbox sits on
 * top, invisible but full-size (44px), so taps, keyboards and VoiceOver work as before.
 */
export function HandCheck({ checked, onChange, disabled, role, 'aria-label': ariaLabel, className = '' }: { checked: boolean; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; disabled?: boolean; role?: 'switch'; 'aria-label'?: string; className?: string }) {
  return (
    <span className={`relative inline-grid size-11 shrink-0 place-items-center ${className}`}>
      <input type="checkbox" role={role} aria-label={ariaLabel} checked={checked} disabled={disabled} onChange={onChange} className="peer absolute inset-0 m-0 size-full cursor-pointer opacity-0 disabled:cursor-default" />
      <svg aria-hidden width="28" height="28" viewBox="0 0 28 28" className="pointer-events-none rounded-md peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink-blue">
        <path d="M5 6 C11 4.5 18 5 23 5.5 C23.5 11 23 18 22.5 23 C16 23.5 10 23 5.5 22.5 C5 16 4.6 11 5 6 Z" fill="#fffdf8" stroke="#4d4740" strokeWidth="1.7" strokeLinejoin="round" />
        {checked && <path d="M8 14 C10 16 11.5 18.5 12.5 20 C15 13 19 8 25 3" fill="none" stroke="#9a3f27" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />}
      </svg>
    </span>
  );
}

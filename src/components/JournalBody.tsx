import { useId, useState } from 'react';
import { calendarIndex, monthCells, tapeShare } from '../lib/journalFood';
import { wobble } from './journal';
import { wordsThatFit } from '../lib/miniGoals';

// Hand-drawn parts of the journal-look Body screen (workflow 27c): the tape from start to goal, and the month page.

const PEN = '#4d4740';

export interface TapeMark { share: number; label: string; spoken: string; state: 'reached' | 'next' | 'upcoming'; goal: boolean }

/**
 * A tape measure from the start weight to the goal, coloured in up to where you are now (facts only). With `marks`
 * (workflow 57), each mini goal sits on the tape: ✓ when reached, a bold circle for the next, a dashed tick for the rest,
 * its weight underneath; the goal gets a ★ by the flag. No dates on the tape (owner).
 */
export function TapeMeasure({ startKg, goalKg, nowKg, show, marks }: { startKg: number; goalKg: number; nowKg: number; show: (kg: number) => string; marks?: TapeMark[] }) {
  const id = useId().replace(/:/g, '');
  const share = tapeShare(startKg, goalKg, nowKg);
  const x = 8 + 310 * share;
  const steps = marks?.filter((m) => !m.goal) ?? [];
  // Words clear of each other and of the start and goal labels at the ends (x = 8 + 310 × share).
  const valueAt = wordsThatFit(steps, 30, [0.175, 0.82], 'next');
  const reachedAt = wordsThatFit(steps.filter((m) => m.state === 'reached'), 48, [0.175, 0.74]);
  const goalMark = marks?.find((m) => m.goal);
  const said = marks?.length ? ` Mini goals every 5%: ${marks.map((m) => `${m.goal ? 'goal ' : ''}${m.spoken}, ${m.state === 'reached' ? 'reached' : m.state === 'next' ? 'next' : 'not yet'}`).join('; ')}.` : '';
  return (
    <svg width="100%" viewBox={`0 0 346 ${marks?.length ? 90 : 72}`} role="img" aria-label={`Tape from your start, ${show(startKg)}, to your goal, ${show(goalKg)}. You are at ${show(nowKg)}, ${Math.round(share * 100)}% of the way.${said}`}>
      <defs><pattern id={`${id}h`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0 V6" stroke="#9a3f27" strokeWidth="2" /></pattern></defs>
      <g filter={wobble}>
        <path d="M8 26 C60 24 120 28 200 26 S300 24 318 26 L318 46 C300 48 220 44 140 46 S40 48 8 46 Z" fill="#fbe9b0" opacity=".7" transform="translate(2 -1.6)" />
        <path d="M8 26 C60 24 120 28 200 26 S300 24 318 26 L318 46 C300 48 220 44 140 46 S40 48 8 46 Z" fill="#fbe9b0" stroke="#776c5e" strokeWidth="1.5" />
        {x > 9 && <path d={`M8 26 L${x} 26 L${x} 46 L8 46 Z`} fill={`url(#${id}h)`} />}
        <g stroke="#776c5e" strokeWidth="1">{Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${38 + i * 30} 26 v${i % 2 ? 10 : 6}`} />)}</g>
        <path d={`M${x} 18 V54`} stroke="#9a3f27" strokeWidth="2" />
        <path d="M318 8 V50 M318 8 L338 14 L318 20" stroke={PEN} strokeWidth="1.5" fill="#d9e3c9" />
      </g>
      <g style={{ fontFamily: 'var(--font-script)' }} fontSize="16">
        <text x="4" y="66" fill="#776c5e">{show(startKg)}</text>
        <text x={Math.min(Math.max(x - 12, 0), 280)} y="13" fill="#9a3f27">you</text>
        <text x="344" y="66" fill="#776c5e" textAnchor="end">{show(goalKg)}</text>
      </g>
      {marks?.length ? (
        <g>
          {steps.map((m) => {
            const mx = 8 + 310 * m.share;
            const bold = m.state === 'next';
            const ink = bold ? PEN : '#776c5e';
            return (
              <g key={m.label}>
                <path d={`M${mx} 24 V48`} stroke={PEN} strokeWidth={bold ? 2.2 : 1.4} strokeDasharray={m.state === 'upcoming' ? '3 2' : undefined} />
                <circle cx={mx} cy="36" r="7" fill={m.state === 'reached' ? '#cfdcc0' : '#fffaf0'} stroke={PEN} strokeWidth={bold ? 2.2 : 1.3} />
                {m.state === 'reached' && <text x={mx} y="40.5" textAnchor="middle" fontSize="11" fill={PEN}>✓</text>}
                {valueAt.has(m) && <text x={mx} y="66" textAnchor="middle" fontSize="16" fill={ink} fontWeight={bold ? 700 : 400} style={{ fontFamily: 'var(--font-script)' }}>{m.label}</text>}
                {reachedAt.has(m) && <text x={mx} y="84" textAnchor="middle" fontSize="14" fill={ink} style={{ fontFamily: 'var(--font-hand)' }}>reached</text>}
              </g>
            );
          })}
          <text x="4" y="84" fontSize="14" fill="#776c5e" style={{ fontFamily: 'var(--font-hand)' }}>start</text>
          <path d={`M${x} 18 V54`} stroke="#9a3f27" strokeWidth="2" />
          {goalMark && <text x="344" y="84" textAnchor="end" fontSize="14" fill="#776c5e" style={{ fontFamily: 'var(--font-hand)' }}>{goalMark.state === 'reached' ? '★ goal reached' : '★ goal'}</text>}
        </g>
      ) : null}
    </svg>
  );
}

const MONTHS = (y: number, m: number) => new Date(y, m, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

/**
 * A month page: weigh-in days circled with the weight written small, photo days circled twice. A day with one
 * weigh-in and no photo opens it (the same edit and delete as the old list); otherwise the day's weigh-ins are listed
 * below, each with its photo.
 */
export function WeighInCalendar<E extends { id?: number; date: string }>({ entries, photoIds, weightOf, onOpen, onPhoto, today }: { entries: E[]; photoIds: Set<number>; weightOf: (e: E) => string; onOpen: (e: E) => void; onPhoto: (e: E) => void; today: string }) {
  const { byDay, hasPhoto, first, last } = calendarIndex(entries, photoIds, today);
  const [y0, m0] = today.split('-').map(Number);
  const [want, setWant] = useState(y0 * 12 + m0 - 1);
  const [picked, setPicked] = useState<string>();
  const ym = Math.min(last, Math.max(first, want)); // stays inside the months that have weigh-ins (or today)
  const y = Math.floor(ym / 12), m = ym % 12;
  const { blanks, days } = monthCells(y, m);
  const dayLabel = (d: string) => new Date(`${d}T12:00`).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
  const tap = (d: string) => {
    const list = byDay.get(d)!;
    if (list.length === 1 && !hasPhoto(d)) onOpen(list[0]);
    else setPicked(picked === d ? undefined : d);
  };
  const shown = picked && picked.startsWith(`${y}-${String(m + 1).padStart(2, '0')}`) ? byDay.get(picked) : undefined;
  return (
    <div>
      <div className="flex items-center justify-between">
        <button type="button" disabled={ym <= first} onClick={() => { setWant(ym - 1); setPicked(undefined); }} className="min-h-11 min-w-11 font-script text-xl text-ink-blue disabled:opacity-0">← earlier</button>
        <p className="font-script text-[26px] font-bold" aria-live="polite">{MONTHS(y, m)}</p>
        <button type="button" disabled={ym >= last} onClick={() => { setWant(ym + 1); setPicked(undefined); }} className="min-h-11 min-w-11 font-script text-xl text-ink-blue disabled:opacity-0">later →</button>
      </div>
      <div className="mt-1 grid grid-cols-7 gap-0.5 text-center">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <span key={i} aria-hidden className="font-script text-lg text-pencil">{d}</span>)}
        {Array.from({ length: blanks }, (_, i) => <span key={`b${i}`} />)}
        {days.map((d) => {
          const list = byDay.get(d);
          const n = Number(d.slice(8));
          if (!list) return <span key={d} className="grid min-h-12 place-items-center font-script text-lg text-pencil">{n}</span>;
          const photo = hasPhoto(d);
          return (
            <button
              key={d}
              type="button"
              onClick={() => tap(d)}
              aria-expanded={list.length > 1 || photo ? picked === d : undefined}
              aria-label={`${dayLabel(d)}, ${weightOf(list[0])}${list.length > 1 ? `, ${list.length} weigh-ins` : ''}${photo ? ', with a photo' : ''}.`}
              className={`flex min-h-12 flex-col items-center justify-center leading-none ${photo ? 'rounded-full border-[3px] border-double border-rust' : 'rounded-[48%_52%_50%_46%] border-[1.5px] border-rust'} ${picked === d ? 'bg-tape-butter' : ''}`}
            >
              <span className="font-script text-lg">{n}</span>
              <span className="font-script text-[15px] text-[#7f1d1d]">{weightOf(list[0]).split(' ')[0]}</span>
            </button>
          );
        })}
      </div>
      {shown && (
        <ul className="mt-2 border-l-4 border-tape-butter pl-3" aria-label={dayLabel(picked!)}>
          {shown.map((e) => (
            <li key={e.id} className="flex items-center">
              <button type="button" onClick={() => onOpen(e)} className="flex min-h-11 flex-1 items-center gap-3 text-left text-lg">
                <span aria-hidden className="font-bold">•</span>{weightOf(e)}<span className="text-pencil">· open</span>
              </button>
              {photoIds.has(e.id!) && <button type="button" onClick={() => onPhoto(e)} className="min-h-11 px-2 font-script text-xl text-ink-blue underline">see photo</button>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** A small bathroom-scale doodle for the Body heading. */
export function ScaleDoodle() {
  return (
    <svg width="42" height="34" viewBox="0 0 42 34" aria-hidden className="-rotate-6">
      <g filter={wobble}>
        <path d="M4 10 C4 5 8 3 21 3 C34 3 38 5 38 10 V28 C38 31 36 32 33 32 H9 C6 32 4 31 4 28 Z" fill="#f3e9da" stroke="#776c5e" strokeWidth="1.5" />
        <path d="M12 12 A9 9 0 0 1 30 12" fill="#fffdf8" stroke="#776c5e" strokeWidth="1.3" />
        <path d="M21 12 L25 7" stroke="#9a3f27" strokeWidth="1.4" strokeLinecap="round" />
      </g>
    </svg>
  );
}

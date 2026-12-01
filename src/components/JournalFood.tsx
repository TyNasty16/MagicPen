import { useId } from 'react';
import { plateLabel, plateStage, tenths } from '../lib/journalFood';
import { wobble } from './journal';

// Hand-drawn food for the journal-look Food screen (workflow 27c): the calorie plate seen from above, and the
// colour-in rows for carbs, fat and fiber. Pen outlines; the colour lands a little outside the lines.

const PEN = '#5a5149';

/** Broccoli floret, drumstick, rice heap, bread roll and cookie, each centred on (0,0), seen from above. */
function FoodDefs({ id }: { id: string }) {
  return (
    <defs>
      <g id={`${id}broc`}>
        <ellipse cx="7" cy="7" rx="3.2" ry="2.4" fill="#dbe6c4" stroke={PEN} strokeWidth="1.2" />
        <g fill="#b4c99a" stroke={PEN} strokeWidth="1.2"><circle cx="-5" cy="-3" r="5.4" /><circle cx="3" cy="-6" r="5.6" /><circle cx="6" cy="2" r="5" /><circle cx="-2" cy="4" r="5" /><circle cx="0" cy="-1" r="5" /></g>
        <g fill="#7f9a68"><circle cx="-6" cy="-4" r="1" /><circle cx="-3" cy="-1" r=".9" /><circle cx="2" cy="-7" r="1" /><circle cx="5" cy="-4" r=".9" /><circle cx="7" cy="2" r="1" /><circle cx="1" cy="1" r=".9" /><circle cx="-3" cy="5" r="1" /></g>
      </g>
      <g id={`${id}drum`}>
        <path d="M0 0 C0 -9 10 -13 22 -11 C30 -10 34 -5 34 0 C34 5 30 10 22 11 C10 13 0 9 0 0 Z" fill="#e6bf93" stroke={PEN} strokeWidth="1.5" />
        <g fill="#c99566"><circle cx="9" cy="-4" r="1.6" /><circle cx="16" cy="3" r="1.4" /><circle cx="22" cy="-5" r="1.3" /><circle cx="11" cy="5" r="1.2" /></g>
        <path d="M33 -3 L45 -2.2 L45 2.2 L33 3 Z" fill="#fdf9f1" stroke={PEN} strokeWidth="1.2" />
        <circle cx="47" cy="-3" r="3.6" fill="#fdf9f1" stroke={PEN} strokeWidth="1.2" />
        <circle cx="47" cy="3" r="3.6" fill="#fdf9f1" stroke={PEN} strokeWidth="1.2" />
      </g>
      <g id={`${id}rice`}>
        <path d="M-15 2 C-15 -9 -6 -15 3 -14 C12 -13 16 -6 15 3 C14 11 6 15 -3 14 C-11 13 -15 9 -15 2 Z" fill="#fffaf0" stroke={PEN} strokeWidth="1.2" />
        <g fill="#fff" stroke={PEN} strokeWidth=".5">
          {[[-8, -4, -20], [-2, -9, 15], [6, -8, -35], [10, -1, 25], [2, -2, 60], [-6, 4, 10], [3, 6, -50], [9, 8, 5], [-2, 10, 30], [-11, 1, 80]].map(([x, y, r]) => (
            <ellipse key={`${x}${y}`} cx={x} cy={y} rx="2.4" ry="1" transform={`rotate(${r} ${x} ${y})`} />
          ))}
        </g>
      </g>
      <g id={`${id}roll`}>
        <circle r="10" fill="#efcd9f" stroke={PEN} strokeWidth="1.5" />
        <path d="M-5 -5 L5 5 M5 -5 L-5 5" stroke="#b98a5a" strokeWidth="1.6" strokeLinecap="round" />
      </g>
      <g id={`${id}cookie`}>
        <circle r="10" fill="#ead0a6" stroke={PEN} strokeWidth="1.5" />
        <g fill="#8a6a50"><path d="M-5 -5 l3 -1 l1 2.5 l-2.5 1.5 z" /><path d="M2 -2 l3 0 l0.5 3 l-3 0.5 z" /><path d="M-4 2 l2.5 0.5 l-0.5 2.5 l-2.5 -1 z" /><path d="M3 4 l2 1 l-1 2 l-2 -1 z" /></g>
      </g>
    </defs>
  );
}

/** One food, drawn twice: its colour nudged a little off, then the outlined drawing on top. */
function Food({ id, kind, at }: { id: string; kind: string; at: string }) {
  return (
    <>
      <g transform={`${at} translate(1.4 -1.2)`} opacity=".55"><use href={`#${id}${kind}`} /></g>
      <use href={`#${id}${kind}`} transform={at} />
    </>
  );
}

/** The calorie plate, seen from above (owner, 2026-11-30): food piles on as the day fills; a full day is one regular plate. */
export function CaloriePlate({ kcal, target, width = 170 }: { kcal: number; target: number; width?: number }) {
  const id = useId().replace(/:/g, '');
  const s = plateStage(kcal, target);
  return (
    <svg width={width} height={(width * 100) / 150} viewBox="0 0 150 100" role="img" aria-label={plateLabel(s)}>
      <FoodDefs id={id} />
      <g filter={wobble}>
        <path d="M14 18 V84 M10 18 V34 M18 18 V34 M10 34 C10 40 18 40 18 34" stroke="#b5a796" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        <path d="M134 18 C141 30 141 42 134 48 L134 84" stroke="#b5a796" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        <circle cx="75" cy="50" r="45" fill="#fffdf8" stroke={PEN} strokeWidth="1.8" />
        <circle cx="75.8" cy="49.4" r="44.6" fill="none" stroke={PEN} strokeWidth=".8" opacity=".5" />
        <circle cx="75" cy="50" r="34" fill="none" stroke="#c9bfae" strokeWidth="1.2" strokeDasharray="3 3" />
        {s.extra2 && <Food id={id} kind="rice" at="translate(56 66) scale(1.15)" />}
        {s.carb && <Food id={id} kind="rice" at="translate(66 64)" />}
        {s.veg && <><Food id={id} kind="broc" at="translate(58 34)" /><Food id={id} kind="broc" at="translate(71 29) scale(.9)" /><Food id={id} kind="broc" at="translate(51 46) scale(.8)" /></>}
        {s.protein && <Food id={id} kind="drum" at="translate(82 50) rotate(-25)" />}
        {s.extra3 && <><Food id={id} kind="drum" at="translate(80 68) rotate(12)" /><Food id={id} kind="broc" at="translate(44 34) scale(.8)" /></>}
        {s.extra1 && <Food id={id} kind="roll" at="translate(104 22)" />}
        {s.extra4 && <Food id={id} kind="cookie" at="translate(36 16)" />}
      </g>
    </svg>
  );
}

const SHAPES = {
  grain: { fill: '#e8cf8f', d: 'M9 2 C14 6 14 16 9 20 C4 16 4 6 9 2 Z', vein: 'M9 6 V17' },
  drop: { fill: '#f0d98c', d: 'M9 2 C12 8 15 11 15 14 A6 6 0 0 1 3 14 C3 11 6 8 9 2 Z', vein: '' },
  leaf: { fill: '#b9cc9c', d: 'M3 19 C3 9 9 3 16 3 C16 11 11 18 3 19 Z', vein: 'M3 19 L12 8' },
};

/** Ten little shapes, one coloured in for every tenth of the target (the bullet-journal way to fill a bar). */
export function ColourInRow({ amount, target, shape }: { amount: number; target: number; shape: keyof typeof SHAPES }) {
  const n = tenths(amount, target);
  const sh = SHAPES[shape];
  return (
    <span aria-hidden className="flex gap-[3px]">
      {Array.from({ length: 10 }, (_, i) => (
        <svg key={i} width="18" height="22" viewBox="0 0 18 22">
          {i < n && <path d={sh.d} fill={sh.fill} opacity=".6" transform="translate(1.1 -0.9)" />}
          <path d={sh.d} fill={i < n ? sh.fill : '#fffdf8'} stroke={PEN} strokeWidth="1.3" />
          {sh.vein && <path d={sh.vein} stroke={PEN} strokeWidth=".8" />}
        </svg>
      ))}
    </span>
  );
}

/** A small peach doodle for the corner of the Food page. */
export function PeachDoodle() {
  return (
    <svg width="46" height="50" viewBox="0 0 54 58" aria-hidden className="shrink-0 rotate-6">
      <g filter={wobble}>
        <path d="M27 18 C14 10 4 20 6 34 C8 48 18 54 27 50 C36 54 46 48 48 34 C50 20 40 10 27 18 Z" fill="#f3d7cc" opacity=".7" transform="translate(1.4 -1.2)" />
        <path d="M27 18 C14 10 4 20 6 34 C8 48 18 54 27 50 C36 54 46 48 48 34 C50 20 40 10 27 18 Z" fill="#f3d7cc" stroke="#b5a796" strokeWidth="1.6" />
        <path d="M27 18 C27 12 29 7 33 4" stroke="#b5a796" strokeWidth="1.6" fill="none" />
        <path d="M29 9 C34 4 42 5 44 9 C38 12 33 12 29 9 Z" fill="#dbe5cc" stroke="#b5a796" strokeWidth="1.4" />
      </g>
    </svg>
  );
}

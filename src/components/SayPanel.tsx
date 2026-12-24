import { useState } from 'react';
import type { Meal } from '../db/db';
import { fromUsda, loadFoods, matches, portionsOf, searchFoods, words, type UsdaFood } from '../lib/foodSearch';
import { MEAL_GROUPS, SERVINGS_MAX, SERVINGS_MIN, whole } from '../lib/nutrition';
import { lineValues, parseSaid, type OwnFood, type SayFood, type SayLine } from '../lib/sayParser';
import { parseNum } from '../lib/units';
import BottomSheet from './BottomSheet';
import { Button, inputClass } from './ui';

/** What the check screen hands back: values for one serving, and how many servings. */
export type SayPick = { values: NonNullable<ReturnType<typeof lineValues>>; servings: number };

const SAY_HINT = 'Use the 🎙 key on your keyboard, or type.';

/** "Say it" box at the top of Log food (workflow 70). The owner dictates with the iPhone keyboard mic; Steady reads the words on this phone. */
export function SayBox({ text, onText, onFind, busy, error }: { text: string; onText: (t: string) => void; onFind: () => void; busy: boolean; error?: string }) {
  return (
    <div>
      <label htmlFor="say-it" className="mb-1 block text-sm font-medium">Say it</label>
      <textarea id="say-it" rows={2} className={`${inputClass} block py-2 leading-snug`} value={text} onChange={(e) => onText(e.target.value)} placeholder="e.g. two eggs and toast for breakfast" autoComplete="off" />
      <div className="mt-1.5 flex items-center justify-between gap-2">
        <p className="text-sm text-pencil">{SAY_HINT}</p>
        <button type="button" onClick={onFind} disabled={busy || !text.trim()} className="min-h-11 flex-none bg-pen px-4 text-lg text-paper disabled:opacity-50">{busy ? 'Finding…' : 'Find foods'}</button>
      </div>
      {error && <p role="alert" className="mt-1 text-sm text-danger">{error}</p>}
    </div>
  );
}

/** Reads the sentence against the food list (loaded on first use, then cached). */
export async function findFoods(text: string, own: OwnFood[]) {
  const foods = await loadFoods();
  return { foods, ...parseSaid(text, foods, own) };
}

const foodName = (f: SayFood) => (f.kind === 'mine' ? f.v.name : f.p.name);
const amountText = (l: SayLine) => {
  const v = lineValues(l);
  const per = v?.servingDesc ?? '1 serving';
  return l.servings === 1 ? per : `${Math.round(l.servings * 100) / 100} × ${per}`;
};

/** The check screen: every line can be changed, swapped or removed; nothing is saved until "Log N foods". */
/** `onBack` hands back the edited lines and meal, so going back to fix the sentence's wording doesn't lose them unless the sentence changes. */
export default function SayPanel({ text, foods, own, initial, meal: saidMeal, onBack, onLog }: {
  text: string; foods: UsdaFood[]; own: OwnFood[]; initial: SayLine[]; meal?: Meal; onBack: (lines: SayLine[], meal: Meal) => void; onLog: (picks: SayPick[], meal: Meal) => void;
}) {
  const [lines, setLines] = useState(initial);
  const [meal, setMeal] = useState<Meal>(saidMeal ?? 'none');
  const [logging, setLogging] = useState(false); // one tap logs once
  const [open, setOpen] = useState<number>();
  const set = (i: number, l: SayLine) => setLines((ls) => ls.map((x, j) => (j === i ? l : x)));
  const picks = lines.flatMap((l) => { const v = lineValues(l); return v && l.servings > 0 ? [{ values: v, servings: l.servings }] : []; });
  const total = picks.reduce((t, p) => ({ p: t.p + p.values.proteinG * p.servings, k: t.k + p.values.kcal * p.servings }), { p: 0, k: 0 });
  const n = picks.length;

  return (
    <BottomSheet title="Check foods" closeLabel="Back" onClose={() => onBack(lines, meal)} footer={<Button className="w-full" disabled={n === 0 || logging} onClick={() => { setLogging(true); onLog(picks, meal); }}>Log {n} {n === 1 ? 'food' : 'foods'}</Button>}>
      <p className="mb-2 text-sm text-pencil italic">“{text.trim()}”</p>
      <div role="group" aria-label="Meal" className="mb-2 flex flex-wrap gap-1.5">
        {MEAL_GROUPS.map((m) => (
          <button key={m.id} type="button" aria-pressed={meal === m.id} onClick={() => setMeal(m.id)} className={`min-h-11 flex-1 border-[1.5px] px-2 text-sm ${meal === m.id ? 'border-pen bg-pen text-paper' : 'border-[#7a6a5c] bg-[#fffdf8]'}`}>{m.label}</button>
        ))}
      </div>
      {lines.length === 0 && <p className="py-2 text-pencil">No foods found in that sentence. Go back and try again, or add one below.</p>}
      <ul role="list" className="divide-y divide-line">
        {lines.map((l, i) => {
          const v = lineValues(l);
          return (
            <li key={i} className="py-2">
              <div className="flex items-start justify-between gap-2">
                <button type="button" onClick={() => setOpen(open === i ? undefined : i)} aria-expanded={open === i} className="min-h-11 flex-1 text-left">
                  {l.food ? (
                    <>
                      <span className="block">{foodName(l.food)}{l.food.kind === 'mine' && <span className="text-xs text-pencil"> · My food</span>}</span>
                      <span className="block text-sm text-pencil">{l.servings > 0 ? amountText(l) : <span className="text-[#8a3a2a]">Enter how many — not logged</span>}{l.assumed && <span className="ml-1.5 bg-[#fbf1dc] px-1.5 text-xs text-[#8a5a20]">assumed</span>}</span>
                    </>
                  ) : (
                    <>
                      <span className="block text-[#8a3a2a]">“{l.phrase || 'New food'}”</span>
                      <span className="block text-sm text-[#8a3a2a]">Not found — not logged · <span className="text-ink-blue underline">Search</span></span>
                    </>
                  )}
                </button>
                {v && <span className="pt-1 text-sm whitespace-nowrap text-pencil">{whole(v.proteinG * l.servings)} g P · {whole(v.kcal * l.servings)} kcal</span>}
                <button type="button" onClick={() => { setLines((ls) => ls.filter((_, j) => j !== i)); setOpen(undefined); }} aria-label={`Remove ${l.food ? foodName(l.food) : l.phrase || 'new food'}`} className="min-h-11 min-w-11 text-xl text-ink-blue">×</button>
              </div>
              {open === i && <LineEditor line={l} foods={foods} own={own} onChange={(x) => set(i, x)} />}
            </li>
          );
        })}
      </ul>
      <div className="mt-2 flex items-center justify-between text-sm text-pencil">
        <button type="button" className="min-h-11 text-ink-blue underline" onClick={() => { setLines((ls) => [...ls, { phrase: '', servings: 1, amount: 0, assumed: false }]); setOpen(lines.length); }}>+ Add a food</button>
        <span>Total {whole(total.p)} g protein · {whole(total.k)} kcal</span>
      </div>
      <p className="mt-1 text-sm text-pencil">Steady matched these on your phone. Check the amounts: “assumed” means no amount was said.</p>
    </BottomSheet>
  );
}

/** Opened under a line: change how many, the portion, or swap the food (own foods and the Steady list). */
function LineEditor({ line, foods, own, onChange }: { line: SayLine; foods: UsdaFood[]; own: OwnFood[]; onChange: (l: SayLine) => void }) {
  const [query, setQuery] = useState(line.food ? '' : line.phrase);
  const [count, setCount] = useState(String(line.servings));
  const q = query.trim();
  const typed = words(q);
  const mine = typed.length ? own.filter((f) => { const w = words(f.name); return typed.every((x) => w.some((y) => matches(y, x))); }).slice(0, 3) : [];
  const listHits = q ? searchFoods(foods, q, 6) : [];
  const portions = line.food?.kind === 'list' ? line.food.p.portions : undefined;
  const choose = (food: SayFood) => {
    if (food.kind === 'mine') return onChange({ ...line, food, amount: 1, portionLabel: undefined, assumed: false });
    const [label, amount] = food.p.portions[0];
    onChange({ ...line, food, amount, portionLabel: label, assumed: false });
    setQuery('');
  };
  return (
    <div className="hand-box mt-1 space-y-2 bg-[#fffdf8] p-3">
      {line.food && (
        <div className="flex items-end gap-2">
          <label className="w-20 flex-none text-sm">How many
            {/* Outside the servings limits the line is set to 0 and not logged until fixed. */}
            <input className={`${inputClass} mt-0.5 px-2`} inputMode="decimal" value={count} aria-invalid={line.servings === 0} onChange={(e) => { setCount(e.target.value); const c = parseNum(e.target.value); onChange({ ...line, servings: c !== undefined && c >= SERVINGS_MIN && c <= SERVINGS_MAX ? c : 0, assumed: false }); }} />
          </label>
          {portions && (
            <label className="min-w-0 flex-1 text-sm">Portion
              <select className={`${inputClass} mt-0.5 px-2 text-base`} value={line.portionLabel ?? `${line.amount}`} onChange={(e) => { const p = portions.find((x) => x[0] === e.target.value); if (p) onChange({ ...line, portionLabel: p[0], amount: p[1], assumed: false }); }}>
                {!line.portionLabel && <option value={`${line.amount}`}>{line.amount} g</option>}
                {portions.map(([label, g]) => <option key={label} value={label}>{label}{label.startsWith('100 ') ? '' : ` (${g} g)`}</option>)}
              </select>
            </label>
          )}
        </div>
      )}
      <label className="block text-sm">{line.food ? 'Swap for another food' : 'Search for this food'}
        <input className={`${inputClass} mt-0.5`} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search foods" autoComplete="off" />
      </label>
      {(mine.length > 0 || listHits.length > 0) && (
        <ul role="list" className="divide-y divide-line">
          {mine.map((f) => <li key={`m-${f.name}`}><button type="button" className="min-h-11 w-full text-left" onClick={() => choose({ kind: 'mine', v: f })}>{f.name} <span className="text-xs text-pencil">· My food</span></button></li>)}
          {listHits.map((f) => <li key={f[0]}><button type="button" className="min-h-11 w-full text-left" onClick={() => choose({ kind: 'list', p: fromUsda(f) })}>{f[0]} <span className="text-xs text-pencil">· {portionsOf(f)[0][0]}</span></button></li>)}
        </ul>
      )}
    </div>
  );
}

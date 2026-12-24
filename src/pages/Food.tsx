import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useRef, useState } from 'react';
import { useNow } from '../lib/useNow';
import BottomSheet from '../components/BottomSheet';
import FoodSheet from '../components/FoodSheet';
import { ShakerDrawing } from '../components/ProteinShaker';
import { CaloriePlate, ColourInRow, PeachDoodle } from '../components/JournalFood';
import { EmptyNote, HandCheck, KeyButton, LogNote, Tape } from '../components/journal';
import { BackIcon, ChevronIcon } from '../components/icons';
import { Button } from '../components/ui';
import {
  addFoodLogs, deleteFoodLogs, MEAL_PHOTO_NOTE_KEY, addWater, deleteFood, deleteWater, removeWater, listDayMarksSince, listFoodLogSince, listFoods, listWaterSince, listWeights, saveFoodLog, setLowIntake,
  type Food as FoodRecord, type FoodLogEntry, type Profile,
} from '../db/db';
import { dayKey, fromDayKey, shortDate } from '../lib/dates';
import { dayTotals, entryTotals, proteinLowDays, proteinNote, shiftDay, whole } from '../lib/nutrition';
import { effectiveTargets } from '../lib/profileTargets';
import { clearAddParam } from '../lib/route';
import { announceFill, holdFill, undoFill } from '../lib/fillEvents';
import UndoChip from '../components/UndoChip';
import WaterGlass, { GlassDrawing, REST } from '../components/WaterGlass';
import { usePour } from '../lib/usePour';
import { bonusCupMl, waterAmount, waterStep, waterUnit } from '../lib/water';
import { latestWeightKg } from '../lib/weight';
import MealPhoto, { MEAL_PHOTO_NOTE } from '../components/MealPhoto';
import { MEALS } from '../lib/nutrition';
import { newPlateId, plateKey, relogEntries, type Plate } from '../lib/plates';

const readNoteAck = () => { try { return localStorage.getItem(MEAL_PHOTO_NOTE_KEY) === '1'; } catch { return false; } };

type Sheet = { kind: 'log' } | { kind: 'edit'; entry: FoodLogEntry } | { kind: 'favourites' };

export default function Food({ profile, backHref, startAdding }: { profile: Profile; backHref?: string; startAdding?: boolean }) {
  const now = useNow(); // refreshes when the app returns to the foreground, e.g. the next morning
  const today = dayKey(now);
  const [day, setDay] = useState(today);
  // If the date rolled over while "today" was shown, follow it to the new day.
  const [shownToday, setShownToday] = useState(today);
  if (shownToday !== today) {
    setShownToday(today);
    if (day === shownToday) setDay(today);
  }
  const [lastWater, setLastWater] = useState<{ tap: number; id?: number; day?: string }>({ tap: 0 });
  const { pour, pending, done } = usePour(day === today);
  const heldRef = useRef<number>(); // the glass's last level, held while a pour is on its way (workflow 34)
  const [sheet, setSheet] = useState<Sheet | undefined>(startAdding ? { kind: 'log' } : undefined);
  // Same plate again (workflow 68): the last plate logged, for Undo; the photo note shows once, after the first photo.
  const [lastPlate, setLastPlate] = useState<{ tap: number; ids?: number[]; n: number; day?: string }>({ tap: 0, n: 0 });
  const [photoNote, setPhotoNote] = useState(false);
  // A Recent plate (workflow 68) or the foods checked on "Say it" (workflow 70): logged together, with one Undo.
  const logMany = (entries: FoodLogEntry[]) => {
    setSheet(undefined);
    const tap = Date.now();
    setLastPlate({ tap, n: entries.length, day });
    addFoodLogs(entries).then(
      (ids) => setLastPlate((l) => (l.tap === tap ? { ...l, ids } : l)),
      () => setLastPlate((l) => (l.tap === tap ? { tap: 0, n: 0 } : l)), // nothing saved: no "Added" line
    );
  };
  const logPlate = (p: Plate) => logMany(relogEntries(p, day, newPlateId(), new Date()));
  const photoAdded = () => { if (!readNoteAck()) setPhotoNote(true); };
  useEffect(() => {
    if (startAdding) clearAddParam();
  }, [startAdding]);
  // While a food sheet is open, protein added shows as one fill pop-up when it closes (workflow 20).
  const sheetOpen = !!sheet;
  useEffect(() => {
    if (!sheetOpen) return;
    holdFill('protein');
    return () => announceFill('protein');
  }, [sheetOpen]);

  // Load from whichever is earlier: the shown day or the start of the 7-day protein window.
  const since = [day, shiftDay(today, -7)].sort()[0];
  const entries = useLiveQuery(() => listFoodLogSince(since), [since]);
  const water = useLiveQuery(() => listWaterSince(since), [since]);
  const marks = useLiveQuery(() => listDayMarksSince(since), [since]);
  const weights = useLiveQuery(listWeights);
  if (!entries || !water || !marks || !weights) return null;

  const targets = effectiveTargets(profile, latestWeightKg(weights));
  const dayEntries = entries.filter((e) => e.date === day);
  const totals = dayTotals(dayEntries);
  const dayWater = water.filter((w) => w.date === day);
  const waterMl = dayWater.reduce((s, w) => s + w.ml, 0);
  const u = profile.units;
  const step = waterStep(u);
  const waterTarget = targets ? Math.round(targets.waterMl) : 0;
  const waterOf = targets ? `of ${waterAmount(targets.waterMl, u)} ${waterUnit(u)}` : waterUnit(u);
  // Below the goal: the share of it; past it: how far into the current bonus cup (as on Home).
  const waterOver = Math.max(0, Math.round(waterMl) - waterTarget);
  const waterLevel = waterTarget <= 0 ? 0 : Math.round(waterMl) < waterTarget ? waterMl / waterTarget : (waterOver % bonusCupMl(u)) / bonusCupMl(u);
  if (!pending || heldRef.current === undefined) heldRef.current = waterLevel;
  const heldWater = heldRef.current;
  const marked = marks.some((m) => m.date === day);
  const pl = targets ? proteinLowDays(entries, marks.map((m) => m.date), targets.proteinG, now) : undefined;
  const note = pl ? proteinNote(pl.low, pl.logged) : null;

  // Newest first (workflow 27c). Foods of one meal sit together under the meal's name, which holds its photo (workflow 68);
  // foods with no meal stay as plain lines.
  const newestFirst = [...dayEntries].sort((x, y) => (y.createdAt || '').localeCompare(x.createdAt || ''));
  const eaten: ({ kind: 'meal'; key: string; label: string } | { kind: 'food'; e: FoodLogEntry })[] = [];
  const placed = new Set<string>();
  for (const e of newestFirst) {
    if (e.meal === 'none') { eaten.push({ kind: 'food', e }); continue; }
    const key = plateKey(e);
    if (placed.has(key)) continue;
    placed.add(key);
    eaten.push({ kind: 'meal', key, label: MEALS.find((m) => m.id === e.meal)?.label ?? '' });
    for (const x of newestFirst) if (x.meal !== 'none' && plateKey(x) === key) eaten.push({ kind: 'food', e: x });
  }
  const proteinLevel = targets && targets.proteinG > 0 ? Math.min(1, totals.proteinG / targets.proteinG) : 0;
  const toGo = targets ? Math.max(0, targets.proteinG - Math.round(totals.proteinG)) : 0;

  return (
    <div className="space-y-6 pt-1">
      <div className="flex items-center gap-1">
        {backHref && (
          <a href={backHref} aria-label="Back" className="-ml-2 grid size-11 place-items-center text-pen"><BackIcon /></a>
        )}
        <h1 className="font-script text-[40px] leading-none font-bold">Food</h1>
        <span className="ml-auto flex items-center gap-1"><PeachDoodle /><KeyButton screen="food" /></span>
      </div>

      <div className="-mt-3 flex items-center justify-between">
        <button type="button" aria-label="Previous day" onClick={() => { setLastWater({ tap: 0 }); setDay(shiftDay(day, -1)); }} className="grid size-11 place-items-center text-pen">
          <BackIcon />
        </button>
        <p className="font-script text-[28px] leading-none font-bold" aria-live="polite">{day === today ? 'Today · ' : ''}{shortDate(fromDayKey(day))}</p>
        <button type="button" aria-label="Next day" disabled={day >= today} onClick={() => { setLastWater({ tap: 0 }); setDay(shiftDay(day, 1)); }} className="grid size-11 place-items-center text-pen disabled:opacity-30">
          <ChevronIcon />
        </button>
      </div>

      {/* With no profile there is no shaker, so the note sits under the date (owner decision, workflow 47). */}
      {!targets && <div className="pl-2"><LogNote what="food" onClick={() => setSheet({ kind: 'log' })} /></div>}

      <section aria-labelledby="food-protein">
        <Tape><span id="food-protein">Protein</span></Tape>
        {targets ? (
          <div className="mt-2 flex flex-wrap items-end gap-4">
            <ShakerDrawing pose={{ level: proteinLevel, angle: 0, slosh: 0, cover: 0, drink: false }} goal={targets.proteinG} width={76} ink rough />
            <div className="pb-2">
              <p className="font-script text-[56px] leading-[0.9] font-bold">{whole(totals.proteinG)} g</p>
              <p className="text-pencil">of {targets.proteinG} g{toGo > 0 ? ` · ${toGo} g to go` : ' · goal reached ✓'}</p>
            </div>
            {/* The empty space right of the shaker holds "+ log food" (owner's idea, workflow 47); on narrow phones it wraps below. */}
            <div className="ml-auto self-center pr-2"><LogNote what="food" onClick={() => setSheet({ kind: 'log' })} /></div>
          </div>
        ) : (
          <p className="mt-2">{whole(totals.proteinG)} g protein · {whole(totals.carbsG)} g carbs · {whole(totals.fatG)} g fat · {whole(totals.fiberG)} g fiber. <a href="#/profile?from=food" className="text-ink-blue underline">Set up your profile</a> to see targets.</p>
        )}
        {note && <p className="mt-1 text-[15px] text-pencil">{note}</p>}
      </section>

      <section aria-labelledby="food-calories">
        <Tape colour="butter" tilt={1}><span id="food-calories">Calories</span></Tape>
        <div className="mt-1 flex items-center gap-3">
          <CaloriePlate kcal={totals.kcal} target={targets?.calories ?? 0} width={160} />
          <div>
            <p className="font-script text-[34px] leading-none font-bold">{whole(totals.kcal)} <span className="text-[22px] font-medium">kcal</span></p>
            {targets ? <p className="text-pencil">of {targets.calories.toLocaleString()}</p> : <a href="#/profile?from=food" className="text-ink-blue underline">Set a target</a>}
          </div>
        </div>
        {targets && (
          <>
            <dl className="mt-1 grid grid-cols-[3.5rem_minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1.5">
              <dt>carbs</dt><dd><ColourInRow amount={totals.carbsG} target={targets.carbsG} shape="grain" /></dd><dd className="text-right font-script text-xl">{whole(totals.carbsG)} / {targets.carbsG} g</dd>
              <dt>fat</dt><dd><ColourInRow amount={totals.fatG} target={targets.fatG} shape="drop" /></dd><dd className="text-right font-script text-xl">{whole(totals.fatG)} / {targets.fatG} g</dd>
              <dt>fiber</dt><dd><ColourInRow amount={totals.fiberG} target={targets.fiberG} shape="leaf" /></dd><dd className="text-right font-script text-xl">{whole(totals.fiberG)} / {targets.fiberG} g</dd>
            </dl>
          </>
        )}
      </section>

      <section aria-labelledby="food-water">
        <Tape colour="blue" tilt={1}><span id="food-water">Water</span></Tape>
        {/* Workflow 18: the same glass as Home, shown still, with one "−" and one "+" step. */}
        <p className="sr-only" aria-live="polite">{`Water ${waterAmount(waterMl, u)} ${waterOf}.`}</p>
        <div className="mt-2 flex items-end gap-4">
          {/* Water pours in here when you tap "+" today (workflow 34). */}
          <span aria-hidden>{pour ? <WaterGlass key={pour.n} from={pour.from} level={pour.level} play={pour.play} width={62} ink onSettled={done} /> : <GlassDrawing pose={REST(heldWater)} width={62} ink rough />}</span>
          <div className="min-w-0 flex-1 pb-1">
            <p aria-hidden className="font-script text-[44px] leading-[0.9] font-bold">{waterAmount(waterMl, u)} <span className="text-[22px] font-medium">{waterUnit(u)}</span></p>
            <p aria-hidden className="text-pencil">{waterOf}</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button type="button" aria-label={`Remove ${step.amount} water`} disabled={dayWater.length === 0} onClick={() => { setLastWater({ tap: 0 }); void removeWater(day, step.ml); }} className="min-h-11 border-[1.5px] border-dashed border-pen text-lg disabled:opacity-40">− {step.amount}</button>
              <button type="button" aria-label={`Add ${step.amount} water`} onClick={() => { if (day === today) announceFill('water'); const tap = Date.now(); setLastWater({ tap, day }); void addWater(day, step.ml).then((id) => setLastWater((l) => (l.tap === tap ? { tap, id, day } : l))); }} className="min-h-11 border-[1.5px] border-dashed border-pen text-lg">+ {step.amount}</button>
            </div>
          </div>
        </div>
        <UndoChip key={day} tap={lastWater.day === day ? lastWater.tap : 0} text={`Added ${step.amount}`} onUndo={() => { if (lastWater.id === undefined) return false; if (day === today) undoFill('water'); void deleteWater(lastWater.id); setLastWater({ tap: 0 }); return true; }} />
      </section>

      <section aria-labelledby="food-eaten">
        <Tape colour="sage" tilt={-1}><span id="food-eaten">{day === today ? 'Eaten today' : 'Eaten this day'}</span></Tape>
        {eaten.length === 0 ? (
          <EmptyNote doodle="plate" className="mt-2">{day === today ? 'an empty plate so far today' : 'nothing logged this day'}</EmptyNote>
        ) : (
          <ul className="mt-2">
            {eaten.map((item) => {
              if (item.kind === 'meal')
                return (
                  <li key={`m-${item.key}`} className="mt-2 flex min-h-11 items-center justify-between gap-2 font-bold first:mt-0">
                    <span>{item.label}</span>
                    <span className="flex items-center gap-2"><MealPhoto plateKey={item.key} label={`${item.label}, ${shortDate(fromDayKey(day))}`} onAdded={photoAdded} /></span>
                  </li>
                );
              const e = item.e;
              const t = entryTotals(e);
              return (
                <li key={e.id}>
                  <button type="button" onClick={() => setSheet({ kind: 'edit', entry: e })} className="flex min-h-11 w-full items-baseline gap-3 py-1.5 text-left text-lg">
                    <span aria-hidden className="w-3.5 shrink-0 font-bold">•</span>
                    <span className="min-w-0">{e.name} <span className="text-pencil">· {servingsLabel(e.servings)}</span></span>
                    <span className="ml-auto flex-none text-[16px] text-pencil">{whole(t.proteinG)} g P · {whole(t.kcal)} kcal</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        {photoNote && (
          <div role="status" className="mt-2 border-l-[3px] border-[#b8742a] bg-[#fbf1dc] px-3 py-2 text-[15px]">
            {MEAL_PHOTO_NOTE}{' '}
            <button type="button" className="min-h-11 px-1 text-ink-blue underline" onClick={() => { try { localStorage.setItem(MEAL_PHOTO_NOTE_KEY, '1'); } catch { /* blocked: shows again next time */ } setPhotoNote(false); }}>OK</button>
          </div>
        )}
        <UndoChip floating key={`plate-${day}`} tap={lastPlate.day === day ? lastPlate.tap : 0} text={`Added ${lastPlate.n} ${lastPlate.n === 1 ? 'food' : 'foods'}`} onUndo={() => { if (!lastPlate.ids) return false; void deleteFoodLogs(lastPlate.ids); setLastPlate({ tap: 0, n: 0 }); return true; }} />
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <button type="button" onClick={() => setSheet({ kind: 'log' })} className="min-h-11 bg-pen text-lg text-paper">+ log food</button>
          <button type="button" onClick={() => setSheet({ kind: 'favourites' })} className="min-h-11 border-[1.5px] border-dashed border-pen text-lg">my foods</button>
        </div>
        <label className="mt-2 flex min-h-11 items-center gap-2.5 font-script text-[22px]">
          <HandCheck checked={marked} onChange={(ev) => setLowIntake(day, ev.target.checked)} />
          barely ate {day === today ? 'today' : 'this day'}
        </label>
      </section>

      {sheet?.kind === 'log' && <FoodSheet day={day} onDone={() => setSheet(undefined)} onPlate={logPlate} onSay={logMany} />}
      {sheet?.kind === 'edit' && <FoodSheet day={day} initial={sheet.entry} onDone={() => setSheet(undefined)} />}
      {sheet?.kind === 'favourites' && <MyFoods day={day} onDone={() => setSheet(undefined)} />}
    </div>
  );
}

const servingsLabel = (s: number) => (s === 0.5 ? '½' : s === 1.5 ? '1½' : String(s));

/** Favourites: one tap logs one serving to the shown day. */
function MyFoods({ day, onDone }: { day: string; onDone: () => void }) {
  const foods = useLiveQuery(listFoods);
  const [added, setAdded] = useState<string>();
  const log = async (f: FoodRecord) => {
    await saveFoodLog({ name: f.name, servingDesc: f.servingDesc, kcal: f.kcal, proteinG: f.proteinG, carbsG: f.carbsG, fatG: f.fatG, fiberG: f.fiberG, ...(f.steadyId ? { steadyId: f.steadyId } : {}), date: day, meal: 'none', servings: 1, createdAt: new Date().toISOString() });
    setAdded(f.name);
  };
  const remove = async (f: FoodRecord) => {
    if (window.confirm(`Remove “${f.name}” from My Foods? Past entries stay in your log.`)) await deleteFood(f.id!);
  };
  return (
    <BottomSheet title="My Foods" onClose={onDone} footer={<Button className="w-full" onClick={onDone}>Done</Button>}>
      <p role="status" className="mb-2 min-h-5 text-sm text-muted">{added ? `Added ${added} (1 serving). Tap it in the list to change meal or servings.` : 'Tap a food to log 1 serving.'}</p>
      {foods && foods.length === 0 && <EmptyNote>nothing saved yet · tick “Save to My Foods” when you log one</EmptyNote>}
      <ul className="divide-y divide-line">
        {foods?.map((f) => (
          <li key={f.id} className="flex items-center gap-2">
            <button type="button" onClick={() => log(f)} className="flex min-h-11 min-w-0 flex-1 items-center justify-between gap-2 py-2 text-left text-sm">
              <span className="min-w-0">{f.name}{f.servingDesc && <span className="block text-xs text-muted">{f.servingDesc}</span>}</span>
              <span className="flex-none text-muted">{whole(f.proteinG)} g P · {whole(f.kcal)} kcal</span>
            </button>
            <button type="button" aria-label={`Remove ${f.name} from My Foods`} onClick={() => remove(f)} className="grid size-11 flex-none place-items-center text-muted">✕</button>
          </li>
        ))}
      </ul>
    </BottomSheet>
  );
}

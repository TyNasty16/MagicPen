import { useLiveQuery } from 'dexie-react-hooks';
import { useCallback, useEffect, useRef, useState } from 'react';
import ProteinShaker from './ProteinShaker';
import WaterGlass from './WaterGlass';
import { listFoodLogSince, listWaterSince, listWeights, type FoodLogEntry, type Profile, type WaterEntry } from '../db/db';
import { dayKey } from '../lib/dates';
import { onFill, sendPour, type FillKind } from '../lib/fillEvents';
import { closeAfterMs, planFill, PROTEIN_WAIT_MS, WATER_WAIT_MS, type FillPlan } from '../lib/fillPopup';
import { dayTotals, whole } from '../lib/nutrition';
import { effectiveTargets } from '../lib/profileTargets';
import { loadShakerMemory, saveShakerMemory, SHAKER_KEY, WATER_GLASS_KEY } from '../lib/shaker';
import { useNow } from '../lib/useNow';
import { bonusCupMl, waterAmount, waterUnit } from '../lib/water';
import { latestWeightKg } from '../lib/weight';

// Fill pop-up (workflow 20): protein fills play here, big and centred. Water pours in place in the glass on screen
// (workflow 34): this host works it out and sends it there. This is the only place that updates the fill memory, so a
// fill shows once and never replays.

interface Item { id: number; kind: FillKind; plan: FillPlan; amount: string; of: string; goal: number }
const KEY: Record<FillKind, string> = { protein: SHAKER_KEY, water: WATER_GLASS_KEY };
let nextId = 1;
const milestoneOpen = () => document.body.dataset.milestone === 'open';
const proteinOn = (day: string, rows: FoodLogEntry[]) => Math.round(dayTotals(rows.filter((e) => e.date === day)).proteinG);
const waterOn = (day: string, rows: WaterEntry[]) => Math.round(rows.filter((w) => w.date === day).reduce((s, w) => s + w.ml, 0));

export default function FillPopupHost({ profile }: { profile: Profile }) {
  const today = dayKey(useNow());
  // Each result says which day it was read for, so a new day's totals are never taken from the old day's rows.
  const food = useLiveQuery(async () => ({ day: today, total: proteinOn(today, await listFoodLogSince(today)) }), [today]);
  const water = useLiveQuery(async () => ({ day: today, total: waterOn(today, await listWaterSince(today)) }), [today]);
  const weights = useLiveQuery(listWeights);
  const targets = weights ? effectiveTargets(profile, latestWeightKg(weights)) : null;
  const ready = food?.day === today && water?.day === today && !!targets;
  const now = { protein: food?.total ?? 0, water: water?.total ?? 0 };
  // The latest values, for timers that fire later.
  const latest = useRef({ ready, today, now, targets, profile });
  latest.current = { ready, today, now, targets, profile };
  const held = useRef<Record<FillKind, boolean>>({ protein: false, water: false });
  const timers = useRef<Record<FillKind, number | undefined>>({ protein: undefined, water: undefined });
  const [queue, setQueue] = useState<Item[]>([]);

  const target = (k: FillKind) => (k === 'protein' ? latest.current.targets!.proteinG : Math.round(latest.current.targets!.waterMl));
  const cup = (k: FillKind) => (k === 'water' ? bonusCupMl(latest.current.profile.units) : 0);

  // Compare with the remembered level, keep the new one, and show what changed. Today's total is read straight from
  // the database, so a food saved just before the sheet closed is always counted.
  const show = async (k: FillKind) => {
    const { ready: ok, today: day, profile: p } = latest.current;
    if (!ok) { held.current[k] = false; return; }
    const totals = { ...latest.current.now };
    totals[k] = k === 'protein' ? proteinOn(day, await listFoodLogSince(day)) : waterOn(day, await listWaterSince(day));
    held.current[k] = false;
    if (timers.current[k] !== undefined) return; // a new note arrived meanwhile: that one will show it
    const t = target(k);
    const { next, popup } = planFill(day, totals[k], t, cup(k), loadShakerMemory(KEY[k]), p.showFillPopups !== false);
    saveShakerMemory(next, KEY[k]);
    if (k === 'water') { sendPour(popup); return; } // the glass on Home or Food pours it, or just settles (workflow 34)
    if (!popup) return;
    const u = p.units;
    const item: Item = k === 'protein'
      ? { id: nextId++, kind: k, plan: popup, amount: `${whole(totals.protein)} g`, of: `of ${t} g`, goal: t }
      : { id: nextId++, kind: k, plan: popup, amount: waterAmount(totals.water, u), of: `of ${waterAmount(t, u)} ${waterUnit(u)}`, goal: t };
    setQueue((q) => [...q, item]);
  };

  useEffect(() => onFill(({ type, kind }) => {
    clearTimeout(timers.current[kind]);
    held.current[kind] = true;
    timers.current[kind] = undefined;
    if (type === 'go') timers.current[kind] = window.setTimeout(() => { timers.current[kind] = undefined; void show(kind); }, kind === 'water' ? WATER_WAIT_MS : PROTEIN_WAIT_MS);
  }), []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { clearTimeout(timers.current.protein); clearTimeout(timers.current.water); }, []);

  // Any other change (a delete, "−", a restore, a new day, the first look): remember it quietly.
  useEffect(() => {
    if (!ready) return;
    for (const k of ['protein', 'water'] as const) {
      if (held.current[k]) continue;
      saveShakerMemory(planFill(today, now[k], target(k), cup(k), loadShakerMemory(KEY[k]), false).next, KEY[k]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, today, now.protein, now.water, targets?.proteinG, targets?.waterMl, profile.units]);

  // A milestone pop-up goes first: wait until it has closed.
  const [blocked, setBlocked] = useState(false);
  useEffect(() => {
    if (!queue.length) return;
    const check = () => setBlocked(milestoneOpen());
    check();
    const id = window.setInterval(check, 250);
    return () => clearInterval(id);
  }, [queue.length]);

  const close = useCallback(() => setQueue((q) => q.slice(1)), []);
  const item = queue[0];
  // Wait for a milestone before starting; a card already showing stays (the milestone appears above it).
  const started = useRef<number>();
  if (item && !blocked) started.current = item.id;
  if (!item || (blocked && started.current !== item.id)) return null;
  return <FillCard key={item.id} item={item} onClose={close} />;
}

function FillCard({ item, onClose }: { item: Item; onClose: () => void }) {
  const { kind, plan } = item;
  const [settled, setSettled] = useState(false);
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);
  useEffect(() => {
    if (!settled) return;
    const ms = closeAfterMs(plan.play);
    const fade = window.setTimeout(() => setLeaving(true), ms - 400);
    const done = window.setTimeout(onClose, ms);
    return () => { clearTimeout(fade); clearTimeout(done); };
  }, [settled, plan.play, onClose]);
  // "Goal reached" and the bonus cup appear once the goal moment or the cup's drink has finished.
  const after = settled || (plan.play !== 'goal' && plan.play !== 'cup');
  const goalLine = plan.reached && after ? 'Goal reached ✓' : '';
  const cupLine = kind === 'water' && plan.cups >= 1 && after ? `Bonus cup ${plan.cups + 1}` : '';
  const name = kind === 'protein' ? 'Protein' : 'Water';
  return (
    // A tap anywhere closes it. Centred with the app blurred behind it, like the milestone pop-up.
    <div className={`fixed inset-0 z-40 flex items-center justify-center bg-black/25 backdrop-blur-md ${leaving ? 'milestone-leave' : ''}`} onClick={onClose}>
      <div className="w-full max-w-md px-6">
        <div role="status" aria-live="polite" className="milestone-card hand-box bg-paper px-5 pt-4 pb-4 text-center shadow-[0_10px_30px_rgb(77_71_64/0.18)]">
          <p className="sr-only">{`${name} ${item.amount} ${item.of}.${goalLine ? ' Goal reached.' : ''}${cupLine ? ` ${cupLine}.` : ''}`}</p>
          <div aria-hidden>
            <p className="font-script text-xl text-pencil">{name}</p>
            <div className="flex h-[310px] items-center justify-center">
              {kind === 'protein'
                ? <ProteinShaker from={plan.from} level={plan.level} play={plan.play} goal={item.goal} width={160} ink onSettled={() => setSettled(true)} />
                : <WaterGlass from={plan.from} level={plan.level} play={plan.play} width={150} ink onSettled={() => setSettled(true)} />}
            </div>
            <p className="font-script text-5xl leading-none font-bold">{item.amount}</p>
            <p className="mt-1 text-sm text-muted">{item.of}</p>
            <p className={`mt-1.5 text-sm font-semibold text-[#3b7a57] ${goalLine ? '' : 'invisible'}`}>{goalLine || 'Goal reached ✓'}{cupLine && <span className="font-normal text-muted"> · {cupLine}</span>}</p>
            <p className="mt-2 text-xs text-muted">Tap to close</p>
          </div>
          <button type="button" className="sr-only focus:not-sr-only focus:mt-2 focus:underline" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}

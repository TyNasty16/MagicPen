import { HandCheck } from './journal';
import { useEffect, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { deleteFoodLog, listFoodLogSince, listFoods, saveFood, saveFoodLog, type FoodLogEntry, type FoodValues, type Meal } from '../db/db';
import { addDays, dayKey } from '../lib/dates';
import { recentFoods, RECENT_DAYS, type RecentFood } from '../lib/recentFoods';
import { RESTAURANT_NOTE, words, fromUsda, isRestaurant, loadFoods, pickValues, searchFoods, statesAmount, type Pickable, type PickedValues, type UsdaFood } from '../lib/foodSearch';
import { lookupBarcode, searchOnline } from '../lib/offClient';
import { BARCODE_TEXT, lookupCodes, type ShortFormat } from '../lib/barcode';
import { BRANDED_LABEL, BRANDED_PRIVACY, brandedUnit, fromBranded, loadManifest, loadPiece, lookupBranded, pieceKey, searchBranded, type BrandedManifest, type BrandedRow } from '../lib/brandedFoods';
import BarcodeScanner from './BarcodeScanner';
import { hiddenLine, OFF_CREDIT, OFF_MESSAGES, OFF_NOTICE, OFF_WARNING, offSavedName, type OffProduct } from '../lib/offSearch';
import { MEALS, validateFood, whole } from '../lib/nutrition';
import { parseNum } from '../lib/units';
import BottomSheet from './BottomSheet';
import { Button, Field, inputClass } from './ui';

type NumKey = 'kcal' | 'proteinG' | 'carbsG' | 'fatG' | 'fiberG';
// Protein first (owner decision, workflow 05).
const NUM_FIELDS: { key: NumKey; label: string }[] = [
  { key: 'proteinG', label: 'Protein g' },
  { key: 'kcal', label: 'Calories' },
  { key: 'carbsG', label: 'Carbs g' },
  { key: 'fatG', label: 'Fat g' },
];
const QUICK_SERVINGS: [string, string][] = [['½', '0.5'], ['1', '1'], ['1½', '1.5']];
const chip = (on: boolean) => `min-h-11 rounded-full border px-4 text-sm font-semibold transition ${on ? 'border-pen bg-tape-butter font-bold text-pen' : 'border-[#c9bfae] bg-[#fffdf8] text-pencil'}`;
const num = (n?: number) => (n === undefined ? '' : String(Math.round(n * 10) / 10));

/** Log a food (with optional USDA search) or edit one log entry. */
export default function FoodSheet({ day, initial, onDone }: { day: string; initial?: FoodLogEntry; onDone: () => void }) {
  const [name, setName] = useState(initial?.name ?? '');
  const [servingDesc, setServingDesc] = useState(initial?.servingDesc);
  const [nums, setNums] = useState<Record<NumKey, string>>({
    kcal: num(initial?.kcal), proteinG: num(initial?.proteinG), carbsG: num(initial?.carbsG), fatG: num(initial?.fatG), fiberG: num(initial?.fiberG),
  });
  const [servings, setServings] = useState(initial ? String(initial.servings) : '1');
  const [meal, setMeal] = useState<Meal>(initial?.meal ?? 'none');
  const [favourite, setFavourite] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  // Recent foods (workflow 21): read when the sheet opens (nothing else writes the log while it is open); not shown when editing.
  const recent = useLiveQuery(async () => (initial ? [] : recentFoods(await listFoodLogSince(dayKey(addDays(new Date(), -RECENT_DAYS))), await listFoods())), []) ?? [];

  // A new pick fills the name; changing grams keeps whatever name is in the box. Online picks pre-tick My Foods.
  const fill = (v: PickedValues, newPick: boolean, online: boolean) => {
    if (newPick) setName(v.name);
    if (newPick) setFavourite(online); // online picks pre-tick My Foods; a later built-in pick clears it
    setServingDesc(v.servingDesc);
    setNums({ kcal: String(Math.round(v.kcal)), proteinG: num(v.proteinG), carbsG: num(v.carbsG), fatG: num(v.fatG), fiberG: num(v.fiberG) });
    setErrors({});
  };

  const values = (): FoodValues & { servings?: number } => ({
    name: name.trim(),
    servingDesc,
    kcal: parseNum(nums.kcal) as number,
    proteinG: parseNum(nums.proteinG) as number,
    carbsG: parseNum(nums.carbsG) as number,
    fatG: parseNum(nums.fatG) as number,
    fiberG: nums.fiberG.trim() ? (parseNum(nums.fiberG) ?? NaN) : undefined,
    servings: parseNum(servings),
  });

  const save = async () => {
    const v = values();
    const e = validateFood(v);
    setErrors(e);
    if (Object.keys(e).length > 0) return;
    const { servings: s, ...food } = v;
    await saveFoodLog({ ...food, ...(initial?.id ? { id: initial.id } : {}), date: initial?.date ?? day, meal, servings: s!, createdAt: initial?.createdAt ?? new Date().toISOString() });
    if (favourite) await saveFood(food);
    onDone();
  };

  const remove = async () => {
    if (initial?.id && window.confirm('Delete this entry?')) {
      await deleteFoodLog(initial.id);
      onDone();
    }
  };

  const s = parseNum(servings) ?? 0;
  const p = parseNum(nums.proteinG);
  const k = parseNum(nums.kcal);
  const preview = p !== undefined && k !== undefined && s > 0 ? ` · ${whole(p * s)} g protein · ${whole(k * s)} kcal` : '';

  return (
    <BottomSheet
      title={initial ? 'Edit food' : 'Log food'}
      onClose={onDone}
      footer={<Button className="w-full" onClick={save}>Save{preview}</Button>}
    >
      <div className="space-y-4">
        {!initial && <FoodSearch onPick={fill} recent={recent} onRecent={(r) => { fill(r, true, false); setServings(String(r.servings)); }} />}
        <Field label="Name" htmlFor="fname" error={errors.name} hint={servingDesc ? `Per serving: ${servingDesc}` : undefined}>
          <input id="fname" className={inputClass} value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" />
        </Field>
        <div className="grid grid-cols-4 gap-2">
          {NUM_FIELDS.map((f) => (
            <div key={f.key}>
              <label htmlFor={`f-${f.key}`} className="mb-1 block text-[13px] font-medium whitespace-nowrap">{f.label}</label>
              <input id={`f-${f.key}`} className={`${inputClass} px-2 ${errors[f.key] ? 'border-danger' : ''}`} inputMode="decimal" value={nums[f.key]} aria-invalid={!!errors[f.key]} onChange={(e) => { setNums({ ...nums, [f.key]: e.target.value }); setServingDesc(undefined); }} />
            </div>
          ))}
        </div>
        {NUM_FIELDS.some((f) => errors[f.key]) && <p role="alert" className="-mt-2 text-sm text-danger">Enter a number (0 or more) in each box.</p>}
        <Field label="Fiber g (optional)" htmlFor="f-fiberG" error={errors.fiberG}>
          <input id="f-fiberG" className={inputClass} inputMode="decimal" value={nums.fiberG} onChange={(e) => { setNums({ ...nums, fiberG: e.target.value }); setServingDesc(undefined); }} />
        </Field>
        <div>
          <p className="mb-1 text-sm font-medium" id="servings-label">Servings</p>
          <div className="flex flex-wrap gap-1.5" role="group" aria-labelledby="servings-label">
            {QUICK_SERVINGS.map(([label, v]) => (
              <button key={v} type="button" aria-pressed={servings === v} onClick={() => setServings(v)} className={`${chip(servings === v)} min-w-11 px-3`}>{label}</button>
            ))}
            <input aria-label="Servings" className={`${inputClass} w-24! flex-none`} inputMode="decimal" value={servings} onChange={(e) => setServings(e.target.value)} />
          </div>
          {errors.servings && <p role="alert" className="mt-1 text-sm text-danger">Servings: {errors.servings}</p>}
        </div>
        <div>
          <p className="mb-1 text-sm font-medium" id="meal-label">Meal</p>
          <div className="flex flex-wrap gap-1.5" role="group" aria-labelledby="meal-label">
            {MEALS.map((m) => (
              <button key={m.id} type="button" aria-pressed={meal === m.id} onClick={() => setMeal(m.id)} className={chip(meal === m.id)}>{m.label}</button>
            ))}
          </div>
        </div>
        <label className="flex min-h-11 items-center gap-3 text-sm">
          <HandCheck checked={favourite} onChange={(e) => setFavourite(e.target.checked)} />
          Save to My Foods
        </label>
        {initial && <button type="button" onClick={remove} className="min-h-11 w-full text-sm font-medium text-danger">Delete entry</button>}
      </div>
    </BottomSheet>
  );
}

const OFF_ACK_KEY = 'steady.offNoticeAck';
const SCAN_ACK_KEY = 'steady.barcodeNoticeAck';
const OFF_COOLDOWN_MS = 3000;
const readAck = (key: string) => {
  try {
    return localStorage.getItem(key) === '1';
  } catch {
    return false; // storage blocked: the notice shows each time
  }
};
const saveAck = (key: string) => {
  try {
    localStorage.setItem(key, '1');
  } catch {
    /* storage blocked: ask again next time */
  }
};

type Scan = { state: 'idle' } | { state: 'notice' } | { state: 'open' } | { state: 'looking' } | { state: 'message'; text: string };

type Online = { state: 'idle' } | { state: 'notice' } | { state: 'loading' } | { state: 'done'; shown: OffProduct[]; hidden: number } | { state: 'error'; message: string };

/**
 * Search box: the built-in USDA list (on the phone) first; "Search online" sends the words to Open Food Facts only when tapped.
 * Picking a food and a portion fills the form.
 */
function FoodSearch({ onPick, recent, onRecent }: { onPick: (v: PickedValues, newPick: boolean, online: boolean) => void; recent: RecentFood[]; onRecent: (r: RecentFood) => void }) {
  const [foods, setFoods] = useState<UsdaFood[]>();
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<{ food: Pickable; online: boolean }>();
  const [portion, setPortion] = useState<string>();
  const [amount, setAmount] = useState('');
  const [online, setOnline] = useState<Online>({ state: 'idle' });
  const [coolingDown, setCoolingDown] = useState(false);
  const [scan, setScan] = useState<Scan>({ state: 'idle' });
  // USDA Branded piece for the typed word (workflow 44): fetched from our own site, kept for offline.
  const [branded, setBranded] = useState<{ key?: string; rows?: BrandedRow[]; state: 'idle' | 'loading' | 'error' }>({ state: 'idle' });
  const [brandList, setBrandList] = useState<BrandedManifest | 'failed'>();
  const brandKey = picked || !brandList || brandList === 'failed' ? undefined : pieceKey(brandList, query);
  useEffect(() => {
    if (!brandKey) return;
    let live = true;
    setBranded((b) => (b.key === brandKey && b.rows ? b : { key: brandKey, state: 'loading' }));
    loadPiece(brandKey).then(
      (rows) => live && setBranded({ key: brandKey, rows, state: 'idle' }),
      () => live && setBranded({ key: brandKey, state: 'error' }),
    );
    return () => { live = false; };
  }, [brandKey]);
  const loading = useRef(false);
  const request = useRef(0); // ignores a late reply once the words changed or a newer search started
  const scanRequest = useRef(0); // the same for barcode lookups (typing in the search box doesn't cancel one)
  const cooldownTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const onlineButton = useRef<HTMLButtonElement>(null);
  useEffect(() => () => {
    request.current++;
    scanRequest.current++;
    clearTimeout(cooldownTimer.current);
  }, []);

  const start = () => {
    if (!brandList || brandList === 'failed') loadManifest().then(setBrandList, () => setBrandList('failed')); // first use offline: retried on the next keystroke
    if (foods || loading.current) return;
    loading.current = true;
    setFailed(false);
    loadFoods().then(setFoods, () => setFailed(true)).finally(() => (loading.current = false));
  };

  const choose = (p: Pickable, isOnline: boolean, [label, amt]: [string, number], newPick = false) => {
    setPortion(label);
    setAmount(String(amt));
    const v = pickValues(p, amt, label);
    if (v) onPick(v, newPick, isOnline);
  };
  const pick = (p: Pickable, isOnline: boolean) => {
    setPicked({ food: p, online: isOnline });
    choose(p, isOnline, p.portions[0], true);
  };
  const typeAmount = (text: string) => {
    setAmount(text);
    setPortion(undefined);
    const a = parseNum(text);
    const v = picked && a !== undefined ? pickValues(picked.food, a) : null;
    if (v) onPick(v, false, picked!.online);
  };

  const runOnline = async () => {
    setOnline({ state: 'loading' });
    setCoolingDown(true);
    clearTimeout(cooldownTimer.current);
    cooldownTimer.current = setTimeout(() => setCoolingDown(false), OFF_COOLDOWN_MS);
    const id = ++request.current;
    const r = await searchOnline(query);
    if (id !== request.current) return;
    setOnline(r.ok ? { state: 'done', shown: r.shown, hidden: r.hidden } : { state: 'error', message: OFF_MESSAGES[r.error] });
  };
  const askOnline = () => {
    if (coolingDown || online.state === 'loading' || !query.trim()) return;
    if (readAck(OFF_ACK_KEY)) void runOnline();
    else setOnline({ state: 'notice' });
  };
  const acceptNotice = () => {
    saveAck(OFF_ACK_KEY);
    void runOnline();
  };

  const startScan = () => !coolingDown && setScan(readAck(SCAN_ACK_KEY) ? { state: 'open' } : { state: 'notice' });
  const acceptScanNotice = () => {
    saveAck(SCAN_ACK_KEY);
    setScan({ state: 'open' });
  };
  // `code` has passed cleanBarcode (in the scanner); only this number is sent.
  const onCode = async (code: string, format?: ShortFormat) => {
    setScan({ state: 'looking' });
    setOnline({ state: 'idle' });
    const id = ++scanRequest.current;
    // The USDA list on our own site first (workflow 44); Open Food Facts only when it's not there.
    const codes = lookupCodes(code, format);
    const hit = await lookupBranded(codes);
    if (id !== scanRequest.current) return;
    if (hit) {
      setScan({ state: 'idle' });
      setQuery('');
      return pick(fromBranded(hit), false);
    }
    setCoolingDown(true); // same 3 s gap between Open Food Facts requests as online search
    clearTimeout(cooldownTimer.current);
    cooldownTimer.current = setTimeout(() => setCoolingDown(false), OFF_COOLDOWN_MS);
    const r = await lookupBarcode(code, format);
    if (id !== scanRequest.current) return;
    if (!r.ok) return setScan({ state: 'message', text: OFF_MESSAGES[r.error] });
    if (r.kind === 'notfound') return setScan({ state: 'message', text: BARCODE_TEXT.notFound });
    if (r.kind === 'nonutrition') return setScan({ state: 'message', text: BARCODE_TEXT.noNutrition });
    setScan({ state: 'idle' });
    setQuery('');
    pick({ ...r.product, name: offSavedName(r.product) }, true);
  };

  const results = foods && !picked ? searchFoods(foods, query) : [];
  const brandResults = !picked && branded.key === brandKey && branded.rows ? searchBranded(branded.rows, query) : [];
  const brandLoading = !!brandKey && branded.key === brandKey && branded.state === 'loading';
  const unit = picked?.food.unit ?? 'g';
  const [recentUsed, setRecentUsed] = useState(false);
  return (
    <div className="hand-box bg-[#fffdf8] p-3">
      {recent.length > 0 && !query && !picked && !recentUsed && (
        <div className="mb-3">
          <p className="mb-1 text-sm font-medium" id="recent-label">Recent</p>
          <ul role="list" className="divide-y divide-line overflow-hidden rounded-xl bg-surface" aria-labelledby="recent-label">
            {recent.map((r, i) => (
              <li key={`${r.name}-${i}`}>
                <button type="button" onClick={() => { setRecentUsed(true); onRecent(r); }} className="flex min-h-11 w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm">
                  <span className="min-w-0 truncate font-medium">{r.name}</span>
                  <span className="shrink-0 text-xs text-muted">{whole(r.proteinG)} g protein · {whole(r.kcal)} kcal</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <label htmlFor="fsearch" className="mb-1 block text-sm font-medium">Search foods</label>
      <input
        id="fsearch"
        type="search"
        className={inputClass}
        placeholder="e.g. chocolate chip muffin"
        value={query}
        autoComplete="off"
        onFocus={start}
        onChange={(e) => {
          setQuery(e.target.value);
          setPicked(undefined);
          setOnline({ state: 'idle' });
          request.current++;
          start();
        }}
      />
      {!picked && (
        <div className="mt-2">
          {scan.state === 'notice' ? (
            <div role="group" aria-label="Scan a barcode?" className="hand-box bg-[#fffdf8] p-3">
              <p>{BARCODE_TEXT.notice}</p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setScan({ state: 'idle' })} className="min-h-11 border-[1.5px] border-dashed border-pen text-lg">Cancel</button>
                <button type="button" autoFocus onClick={acceptScanNotice} className="min-h-11 bg-pen text-lg text-paper">Scan</button>
              </div>
            </div>
          ) : (
            <button type="button" onClick={startScan} disabled={scan.state === 'looking' || coolingDown} className="min-h-11 w-full border-[1.5px] border-dashed border-pen px-3 text-lg disabled:opacity-60">
              {scan.state === 'looking' ? 'Looking up…' : coolingDown ? 'Wait…' : 'Scan barcode'}
            </button>
          )}
          <div aria-live="polite">{scan.state === 'message' && <p className="mt-2 text-sm text-danger">{scan.text}</p>}</div>
        </div>
      )}
      {scan.state === 'open' && <BarcodeScanner onCode={(c, f) => void onCode(c, f)} onClose={() => setScan({ state: 'idle' })} />}
      {failed && <p role="alert" className="mt-2 text-sm text-danger">The food list couldn’t load. You can still type the values below.</p>}
      {query.trim() && !picked && (foods || brandResults.length > 0 || brandLoading) && (
        <ul className="mt-2 max-h-64 divide-y divide-line overflow-y-auto rounded-xl bg-surface" aria-label="Built-in results">
          {foods && results.length === 0 && brandResults.length === 0 && !brandLoading && <li className="p-3 text-sm text-muted">No match. Try fewer words, or type the values below.</li>}
          {results.map((f, i) => (
            <li key={i}>
              <button type="button" onClick={() => pick(fromUsda(f), false)} className="flex min-h-11 w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm">
                <span>{f[0]}{isRestaurant(f) && <span className="block text-xs text-muted">{RESTAURANT_NOTE}</span>}</span>
                <span className="flex-none text-xs text-muted">{Math.round(f[1])} kcal/100 g</span>
              </button>
            </li>
          ))}
          {brandResults.map((r, i) => (
            <li key={`b${i}`}>
              <button type="button" onClick={() => pick(fromBranded(r), false)} className="flex min-h-11 w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm">
                <span className="min-w-0">{r[0]}<span className="block text-xs text-muted">{r[1] ? `${r[1]} · ` : ''}{BRANDED_LABEL}</span></span>
                <span className="flex-none text-xs text-muted">{Math.round(r[2])} kcal/100 {brandedUnit(r)}</span>
              </button>
            </li>
          ))}
          {brandLoading && <li className="p-3 text-sm text-muted">Searching brand foods…</li>}
          {((brandKey && branded.key === brandKey && branded.state === 'error') || (brandList === 'failed' && words(query).some((w) => w.length >= 3))) && <li className="p-3 text-sm text-muted">Brand foods need a connection the first time you search these letters.</li>}
        </ul>
      )}

      {query.trim() && !picked && (
        <div className="mt-2">
          {online.state === 'notice' ? (
            <div role="group" aria-label="Search online?" className="hand-box bg-[#fffdf8] p-3">
              <p>{OFF_NOTICE}</p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button type="button" onClick={() => { setOnline({ state: 'idle' }); setTimeout(() => onlineButton.current?.focus()); }} className="min-h-11 border-[1.5px] border-dashed border-pen text-lg">Cancel</button>
                <button type="button" autoFocus onClick={acceptNotice} className="min-h-11 bg-pen text-lg text-paper">Search</button>
              </div>
            </div>
          ) : (
            <button ref={onlineButton} type="button" onClick={askOnline} disabled={coolingDown || online.state === 'loading'} className="min-h-11 w-full border-[1.5px] border-dashed border-pen px-3 text-lg disabled:opacity-60">
              {online.state === 'loading' ? 'Searching…' : coolingDown ? 'Wait…' : `Search online for “${query.trim()}”`}
            </button>
          )}
          <div aria-live="polite">
            {online.state === 'error' && <p className="mt-2 text-sm text-danger">{online.message}</p>}
            {online.state === 'done' && (
              <>
                <ul className="mt-2 max-h-72 divide-y divide-line overflow-y-auto rounded-xl bg-surface" aria-label="Online results">
                  {online.shown.length === 0 && <li className="p-3 text-sm text-muted">{OFF_MESSAGES.empty}</li>}
                  {online.shown.map((p, i) => (
                    <li key={i}>
                      <button type="button" onClick={() => pick({ ...p, name: offSavedName(p) }, true)} className="flex min-h-11 w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm">
                        <span className="min-w-0">
                          {p.name}
                          {p.brand && <span className="block text-xs text-muted">{p.brand}</span>}
                        </span>
                        <span className="flex-none text-xs text-muted">{Math.round(p.per100.kcal)} kcal/100 {p.unit}</span>
                      </button>
                    </li>
                  ))}
                </ul>
                {hiddenLine(online.hidden) && <p className="mt-1 text-xs text-muted">{hiddenLine(online.hidden)}</p>}
                <p className="mt-1 text-xs text-muted">{OFF_CREDIT}</p>
              </>
            )}
          </div>
        </div>
      )}

      {picked && (
        <div className="mt-3">
          {picked.online && <p className="mb-2 rounded-xl bg-warn/10 px-3 py-2 text-sm font-medium">{OFF_WARNING}</p>}
          <p className="mb-1 text-sm font-medium" id="portion-label">Portion · {picked.food.name}</p>
          {picked.food.note && <p className="mb-1 text-xs text-muted">{picked.food.note}</p>}
          <div className="flex flex-wrap gap-1.5" role="group" aria-labelledby="portion-label">
            {picked.food.portions.map((p) => (
              <button key={p[0]} type="button" aria-pressed={portion === p[0]} onClick={() => choose(picked.food, picked.online, p)} className={chip(portion === p[0])}>
                {p[0]}
                {p[0] !== `100 ${unit}` && !statesAmount(p[0], p[1], unit) && <span className="font-normal opacity-80"> · {p[1]} {unit}</span>}
              </button>
            ))}
          </div>
          <div className="mt-2 flex items-center gap-2">
            <input aria-label={unit === 'ml' ? 'Millilitres' : 'Grams'} className={`${inputClass} w-28!`} inputMode="decimal" value={amount} onChange={(e) => typeAmount(e.target.value)} />
            <span className="text-sm text-muted">{unit === 'ml' ? 'ml' : 'grams'}</span>
          </div>
          {picked.online && <p className="mt-2 text-xs text-muted">{OFF_CREDIT}</p>}
        </div>
      )}
      <p className="mt-2 text-xs text-muted">Food data: USDA FoodData Central (public domain; restaurant items from 2018; brand foods from labels). {BRANDED_PRIVACY}</p>
    </div>
  );
}

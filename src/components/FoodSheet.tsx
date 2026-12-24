import { HandCheck } from './journal';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { deleteFoodLog, listFoodLogSince, listFoods, saveFood, saveFoodLog, saveFoodLogEdit, type Food, type FoodLogEntry, type FoodValues, type Meal } from '../db/db';
import { addDays, dayKey } from '../lib/dates';
import { recentFoods, RECENT_DAYS, type RecentFood } from '../lib/recentFoods';
import { RESTAURANT_NOTE, fromUsda, loadFoods, pickValues, statesAmount, type Pickable, type PickedValues, type UsdaFood } from '../lib/foodSearch';
import { mergeResults, SOURCE_TAG, type FoodHit, type FoodSource } from '../lib/foodResults';
import { lookupBarcode, searchOnline } from '../lib/offClient';
import { BARCODE_TEXT, lookupCodes, type ShortFormat } from '../lib/barcode';
import { BRANDED_PRIVACY_SHORT, TYPING_PAUSE_MS, brandWaitMs, brandWaitState, brandedUnit, fromBranded, hasPieceWord, loadManifest, loadPiece, lookupBranded, pieceKey, type BrandedManifest, type BrandedRow } from '../lib/brandedFoods';
import BarcodeScanner from './BarcodeScanner';
import RecentPlates from './RecentPlates';
import { PLATE_DAYS, plateIdFor, recentPlates, type Plate } from '../lib/plates';
import LabelPanel, { type LabelState } from './LabelPanel';
import SayPanel, { SayBox, findFoods, type SayPick } from './SayPanel';
import type { OwnFood, SayResult } from '../lib/sayParser';
import { readLabel } from '../lib/labelReader';
import { scaleValues, type LabelKey, type LabelRead, type LabelValues } from '../lib/labelParser';
import { hiddenLine, OFF_CREDIT, OFF_MESSAGES, OFF_NOTICE, OFF_WARNING, offSavedName, type OffProduct } from '../lib/offSearch';
import { MEALS, validateFood, whole } from '../lib/nutrition';
import { parseNum } from '../lib/units';
import BottomSheet from './BottomSheet';
import { Button, Field, inputClass } from './ui';

type NumKey = 'kcal' | 'proteinG' | 'carbsG' | 'fatG' | 'fiberG';
// Protein first (owner decision, workflow 05); fiber (optional) joins the grid (workflow 46).
const NUM_FIELDS: { key: NumKey; label: string }[] = [
  { key: 'proteinG', label: 'Protein g' },
  { key: 'kcal', label: 'Calories' },
  { key: 'carbsG', label: 'Carbs g' },
  { key: 'fatG', label: 'Fat g' },
  { key: 'fiberG', label: 'Fiber g' },
];
const QUICK_SERVINGS: [string, string][] = [['½', '0.5'], ['1', '1'], ['1½', '1.5']];
const chip = (on: boolean) => `min-h-11 rounded-full border px-4 text-sm font-semibold transition ${on ? 'border-pen bg-tape-butter font-bold text-pen' : 'border-[#c9bfae] bg-[#fffdf8] text-pencil'}`;
const num = (n?: number) => (n === undefined ? '' : String(Math.round(n * 10) / 10));

/** Log a food (with optional USDA search) or edit one log entry. */
/** `onPlate` (workflow 68): a tapped Recent plate; the caller logs it and closes the sheet. */
/** `onSay` (workflow 70): foods checked on the "Say it" screen; the caller logs them together and closes the sheet. */
export default function FoodSheet({ day, initial, onDone, onPlate, onSay }: { day: string; initial?: FoodLogEntry; onDone: () => void; onPlate?: (p: Plate) => void; onSay?: (entries: FoodLogEntry[]) => void }) {
  const [name, setName] = useState(initial?.name ?? '');
  const [servingDesc, setServingDesc] = useState(initial?.servingDesc);
  const [nums, setNums] = useState<Record<NumKey, string>>({
    kcal: num(initial?.kcal), proteinG: num(initial?.proteinG), carbsG: num(initial?.carbsG), fatG: num(initial?.fatG), fiberG: num(initial?.fiberG),
  });
  const [servings, setServings] = useState(initial ? String(initial.servings) : '1');
  const [meal, setMeal] = useState<Meal>(initial?.meal ?? 'none');
  const [favourite, setFavourite] = useState(false);
  // Steady ID of the list food this entry came from (workflow 64): kept through renames and edits, cleared by an Open Food Facts pick.
  const [steadyId, setSteadyId] = useState(initial?.steadyId);
  const [errors, setErrors] = useState<Record<string, string>>({});
  // Label reader (workflow 66): the photo lives only in memory while this sheet is open; fields it was unsure of are marked.
  const [label, setLabel] = useState<LabelState>();
  const [unsure, setUnsure] = useState<LabelKey[]>([]);
  const labelRun = useRef<AbortController | null>(null);
  const stopLabel = () => { labelRun.current?.abort(); labelRun.current = null; };
  useEffect(() => () => { if (label) URL.revokeObjectURL(label.url); }, [label?.url]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => stopLabel, []); // closing the sheet mid-read stops the reader
  // Recent foods (workflow 21) and My Foods (searchable here, workflow 46): read when the sheet opens; not used when editing.
  const lists = useLiveQuery(async () => {
    if (initial) return { mine: [], recent: [], plates: [] };
    const mine = await listFoods();
    const logged = await listFoodLogSince(dayKey(addDays(new Date(), -RECENT_DAYS)));
    return { mine, recent: recentFoods(logged, mine), plates: recentPlates(logged, dayKey(addDays(new Date(), -PLATE_DAYS)), day) };
  }, []);

  // "Say it" (workflow 70): the sentence stays only while this sheet is open (owner decision: not saved with the foods).
  const [sayText, setSayText] = useState('');
  const [say, setSay] = useState<SayResult & { foods: UsdaFood[]; text: string }>();
  const sayDraft = useRef<SayResult & { foods: UsdaFood[]; text: string }>(undefined); // edits kept through Back while the sentence is unchanged
  const sayLogged = useRef(false);
  const [sayBusy, setSayBusy] = useState(false);
  const [sayError, setSayError] = useState<string>();
  const own: OwnFood[] = [...(lists?.mine ?? []), ...(lists?.recent ?? [])].map(({ name, servingDesc, kcal, proteinG, carbsG, fatG, fiberG, steadyId }) => ({ name, servingDesc, kcal, proteinG, carbsG, fatG, fiberG, ...(steadyId ? { steadyId } : {}) }));
  const findSaid = async () => {
    setSayBusy(true);
    setSayError(undefined);
    try {
      const d = sayDraft.current;
      setSay(d && d.text === sayText ? d : { ...(await findFoods(sayText, own)), text: sayText });
    } catch {
      setSayError("The food list couldn't load. Check your connection once, then try again.");
    } finally {
      setSayBusy(false);
    }
  };
  const logSaid = async (picks: SayPick[], m: Meal) => {
    if (sayLogged.current) return;
    sayLogged.current = true;
    const plateId = m === 'none' ? undefined : plateIdFor(await listFoodLogSince(day).then((l) => l.filter((x) => x.date === day)), day, m);
    const now = new Date().toISOString();
    onSay?.(picks.map(({ values, servings: n }) => ({ ...values, date: day, meal: m, servings: n, createdAt: now, ...(plateId ? { plateId } : {}) })));
  };

  // A new pick fills the name; changing grams keeps whatever name is in the box. Online picks pre-tick My Foods.
  const fill = (v: PickedValues, newPick: boolean, online: boolean) => {
    if (newPick) setName(v.name);
    if (newPick) setSteadyId(v.steadyId);
    if (newPick) setFavourite(online); // online picks pre-tick My Foods; a later built-in pick clears it
    setServingDesc(v.servingDesc);
    setNums({ kcal: String(Math.round(v.kcal)), proteinG: num(v.proteinG), carbsG: num(v.carbsG), fatG: num(v.fatG), fiberG: num(v.fiberG) });
    setErrors({});
  };

  // Fills the form from a label; marks stay as they are (set once per photo, cleared as fields are edited).
  const showLabel = (v: LabelValues, servingDesc: string | undefined) => {
    setServingDesc(servingDesc);
    setNums({ kcal: num(v.kcal), proteinG: num(v.proteinG), carbsG: num(v.carbsG), fatG: num(v.fatG), fiberG: num(v.fiberG) });
    setErrors({});
  };
  const onLabel = async (file: File) => {
    stopLabel();
    const run = new AbortController();
    labelRun.current = run;
    setLabel({ url: URL.createObjectURL(file), state: 'loading' });
    // A new photo starts from a clean form: nothing from an earlier pick or label can be saved by mistake.
    setUnsure([]);
    setSteadyId(undefined);
    setFavourite(true);
    showLabel({}, undefined);
    let read: LabelRead | null = null;
    let failed: 'unread' | 'offline' = 'unread';
    try {
      read = await readLabel(file, (st) => !run.signal.aborted && setLabel((l) => l && { ...l, state: st }), run.signal);
    } catch {
      if (!navigator.onLine) failed = 'offline';
    }
    if (run.signal.aborted) return;
    labelRun.current = null;
    if (!read) return setLabel((l) => l && { ...l, state: failed });
    setLabel((l) => l && { ...l, state: 'done', read, per: 'serving' });
    setUnsure(read.unsure); // includes values no serving can have (parseLabel checks the bounds)
    showLabel(read.values, read.servingText);
  };
  // Serving / 100 g: the label's own numbers, scaled (typed changes are replaced, as the amounts change).
  const switchPer = (per: 'serving' | '100') => {
    const r = label?.read;
    if (!r) return;
    setLabel({ ...label, per });
    if (per === 'serving' || !r.servingG) showLabel(r.values, r.servingText);
    else showLabel(scaleValues(r.values, 100 / r.servingG), `100 ${r.servingUnit ?? 'g'}`);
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
    const { servings: s, ...rest } = v;
    const food = { ...rest, ...(steadyId ? { steadyId } : {}) };
    const date = initial?.date ?? day;
    // Foods logged into a meal join that meal's plate (workflow 68); an edit keeps its plate unless the meal changed.
    const plateId = initial && initial.meal === meal ? initial.plateId : plateIdFor(await listFoodLogSince(date).then((l) => l.filter((x) => x.date === date)), date, meal, initial?.id);
    const entry: FoodLogEntry = { ...food, ...(initial?.id ? { id: initial.id } : {}), date, meal, servings: s!, createdAt: initial?.createdAt ?? new Date().toISOString(), ...(plateId ? { plateId } : {}) };
    if (initial?.id) await saveFoodLogEdit(entry, initial);
    else await saveFoodLog(entry);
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

  if (say) return <SayPanel text={say.text} foods={say.foods} own={own} initial={say.lines} meal={say.meal} onBack={(lines, m) => { sayDraft.current = { ...say, lines, meal: m }; setSay(undefined); }} onLog={(p, m) => void logSaid(p, m)} />;

  return (
    <BottomSheet
      title={initial ? 'Edit food' : 'Log food'}
      onClose={onDone}
      footer={<Button className="w-full" onClick={save}>Save{preview}</Button>}
    >
      <div className="space-y-4">
        {!initial && onSay && <SayBox text={sayText} onText={setSayText} onFind={() => void findSaid()} busy={sayBusy} error={sayError} />}
        {!initial && <FoodSearch onPick={(v, n, o) => { stopLabel(); setLabel(undefined); setUnsure([]); fill(v, n, o); }} recent={lists?.recent ?? []} mine={lists?.mine} plates={onPlate && lists?.plates.length ? <RecentPlates plates={lists.plates} onPick={onPlate} /> : undefined} onSaved={(f, n) => { stopLabel(); setLabel(undefined); setUnsure([]); fill(f, true, false); setServings(String(n)); }} onLabel={onLabel} />}
        {label && <LabelPanel label={label} values={{ kcal: parseNum(nums.kcal), proteinG: parseNum(nums.proteinG), carbsG: parseNum(nums.carbsG), fatG: parseNum(nums.fatG) }} onPer={switchPer} onClose={() => { stopLabel(); setLabel(undefined); setUnsure([]); }} />}
        <Field label="Name" htmlFor="fname" error={errors.name} hint={servingDesc ? `Per serving: ${servingDesc}` : undefined}>
          <input id="fname" className={inputClass} value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" placeholder={label?.state === 'done' ? 'Type a name' : undefined} />
        </Field>
        <div className="grid grid-cols-3 gap-2">
          {NUM_FIELDS.map((f) => (
            <div key={f.key}>
              <label htmlFor={`f-${f.key}`} className="mb-1 block text-[13px] font-medium whitespace-nowrap">{f.label}</label>
              <input id={`f-${f.key}`} className={`${inputClass} px-2 ${errors[f.key] ? 'border-danger' : unsure.includes(f.key) ? 'border-2 border-[#b8742a] bg-[#fff6e6]' : ''}`} inputMode="decimal" value={nums[f.key]} aria-invalid={!!errors[f.key]} aria-describedby={unsure.includes(f.key) ? 'label-unsure' : undefined} onChange={(e) => { setNums({ ...nums, [f.key]: e.target.value }); setServingDesc(undefined); setUnsure((u) => u.filter((k) => k !== f.key)); }} />
            </div>
          ))}
        </div>
        {unsure.length > 0 && <p id="label-unsure" className="-mt-2 text-sm text-pencil">Marked: the reader wasn't sure. Check against the photo.</p>}
        {NUM_FIELDS.some((f) => errors[f.key]) && <p role="alert" className="-mt-2 text-sm text-danger">Enter a number (0 or more) in each box. Fiber can be left empty.</p>}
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
 * Search box with Scan beside it, Recent under it while the box is empty (workflow 46). Typing lists your saved foods,
 * then USDA brand, generic and restaurant foods, shown together once every list has answered.
 * "Search online" sends the words to Open Food Facts only when tapped. Picking a food and a portion fills the form.
 */
function FoodSearch({ onPick, recent, mine, onSaved, onLabel, plates }: { onPick: (v: PickedValues, newPick: boolean, online: boolean) => void; recent: RecentFood[]; mine?: Food[]; onSaved: (f: FoodValues, servings: number) => void; onLabel: (photo: File) => void; plates?: ReactNode }) {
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
  // Pieces already loaded stay here, so going back to earlier letters shows results at once (no "Searching…" flash).
  const [pieces, setPieces] = useState<Record<string, BrandedRow[]>>({});
  const [branded, setBranded] = useState<{ key?: string; state: 'idle' | 'loading' | 'error' }>({ state: 'idle' });
  const [brandList, setBrandList] = useState<BrandedManifest | 'failed'>();
  const brandKey = picked || !brandList || brandList === 'failed' ? undefined : pieceKey(brandList, query);
  // Workflow 61: online, fetch a part only once typing pauses; offline there's no data to save, so no pause.
  const [netOn, setNetOn] = useState(() => navigator.onLine);
  useEffect(() => {
    const on = () => setNetOn(navigator.onLine);
    window.addEventListener('online', on);
    window.addEventListener('offline', on);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', on); };
  }, []);
  const [settled, setSettled] = useState(query);
  useEffect(() => {
    const t = setTimeout(() => setSettled(query), TYPING_PAUSE_MS);
    return () => clearTimeout(t);
  }, [query]);
  const fetchKey = settled === query || !netOn ? brandKey : undefined;
  useEffect(() => {
    const key = fetchKey;
    if (!key || pieces[key]) return;
    let live = true;
    setBranded({ key, state: 'loading' });
    loadPiece(key).then(
      (rows) => { setPieces((p) => ({ ...p, [key]: rows })); if (live) setBranded({ key, state: 'idle' }); },
      () => live && setBranded({ key, state: 'error' }),
    );
    return () => { live = false; };
  }, [fetchKey, pieces]);
  // Brand foods are waited for (4 s online, 0.5 s offline) so the list appears once and nothing jumps (owner decision, workflow 46).
  const brandWait = brandList === undefined ? 'manifest' : brandKey;
  const [gaveUp, setGaveUp] = useState<string>();
  const [recentUsed, setRecentUsed] = useState(false);
  const searching = !!query.trim() && !picked;
  useEffect(() => {
    setGaveUp(undefined); // each new set of letters gets its own wait
    if (!brandWait || !searching) return;
    const t = setTimeout(() => setGaveUp(brandWait), brandWaitMs(netOn));
    return () => clearTimeout(t);
  }, [brandWait, searching, netOn]);
  const loading = useRef(false);
  const request = useRef(0); // ignores a late reply once the words changed or a newer search started
  const scanRequest = useRef(0); // the same for barcode lookups (typing in the search box doesn't cancel one)
  const cooldownTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const offReadyAt = useRef(0); // the 3 s gap between Open Food Facts requests, which a scan waits out quietly (workflow 61)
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
    offReadyAt.current = Date.now() + OFF_COOLDOWN_MS;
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

  const startScan = () => setScan(readAck(SCAN_ACK_KEY) ? { state: 'open' } : { state: 'notice' });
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
    const gap = offReadyAt.current - Date.now(); // same 3 s gap between Open Food Facts requests as online search
    if (gap > 0) { await new Promise((r) => setTimeout(r, gap)); if (id !== scanRequest.current) return; }
    offReadyAt.current = Date.now() + OFF_COOLDOWN_MS;
    setCoolingDown(true);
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

  const typed = searching;
  const brandRows = brandKey ? pieces[brandKey] : undefined;
  const brandReady = !!brandRows;
  const brandFailed = (!!brandKey && branded.key === brandKey && branded.state === 'error') || (brandList === 'failed' && hasPieceWord(query));
  // Waiting: the built-in list (unless it failed), the brand list of contents, and the brand piece for these letters.
  const brandState = brandWaitState({ cached: brandReady, error: brandFailed, online: netOn, timedOut: gaveUp === brandWait });
  const brandPending = typed && brandState === 'waiting' && (brandList === undefined ? hasPieceWord(query) : !!brandKey);
  const waiting = typed && ((!foods && !failed) || brandPending);
  const hits: FoodHit[] = typed && !waiting ? mergeResults(query, { mine, brand: brandRows, usda: foods }) : [];
  const brandMissing = typed && !waiting && (brandState === 'failed' || (!!brandWait && (brandState === 'gaveUp' || brandState === 'offline') && hasPieceWord(query)));
  const pickHit = (h: FoodHit) => {
    if (h.source === 'mine') {
      setQuery('');
      setRecentUsed(true);
      setOnline({ state: 'idle' });
      request.current++;
      return onSaved(h.food, 1);
    }
    pick(h.source === 'brand' ? fromBranded(h.row) : fromUsda(h.food), false);
  };
  const unit = picked?.food.unit ?? 'g';
  return (
    <div>
      <div className="flex gap-2">
        <input
          id="fsearch"
          type="search"
          aria-label="Search foods"
          className={`${inputClass} min-w-0 flex-1`}
          placeholder="Search foods"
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
        {!picked && scan.state !== 'notice' && (
          <button type="button" onClick={startScan} disabled={scan.state === 'looking'} className="min-h-11 flex-none border-[1.5px] border-dashed border-pen px-3 text-lg disabled:opacity-60">
            {scan.state === 'looking' ? 'Looking…' : <>Scan<span className="sr-only"> barcode</span></>}
          </button>
        )}
        {!picked && scan.state !== 'notice' && (
          // Label reader (workflow 66): take or pick a photo of a Nutrition Facts panel; it is read on this phone.
          <label className="flex min-h-11 flex-none cursor-pointer items-center border-[1.5px] border-dashed border-pen px-3 text-lg focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-pen">
            Label<span className="sr-only"> (read a nutrition label photo)</span>
            <input type="file" accept="image/*" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) onLabel(f); }} />
          </label>
        )}
      </div>
      {!picked && scan.state === 'notice' && (
        <div role="group" aria-label="Scan a barcode?" className="hand-box mt-2 bg-[#fffdf8] p-3">
          <p>{BARCODE_TEXT.notice}</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setScan({ state: 'idle' })} className="min-h-11 border-[1.5px] border-dashed border-pen text-lg">Cancel</button>
            <button type="button" autoFocus onClick={acceptScanNotice} className="min-h-11 bg-pen text-lg text-paper">Scan</button>
          </div>
        </div>
      )}
      <div aria-live="polite">{scan.state === 'message' && <p className="mt-2 text-sm text-danger">{scan.text}</p>}</div>
      {scan.state === 'open' && <BarcodeScanner onCode={(c, f) => void onCode(c, f)} onClose={() => setScan({ state: 'idle' })} />}
      {failed && <p role="alert" className="mt-2 text-sm text-danger">The food list couldn’t load. You can still type the values below.</p>}

      {!query && !picked && !recentUsed && plates}
      {recent.length > 0 && !query && !picked && !recentUsed && (
        <div className="mt-3">
          <p className="mb-1 text-sm font-medium" id="recent-label">Recent</p>
          <ul role="list" className="divide-y divide-line" aria-labelledby="recent-label">
            {recent.map((r, i) => (
              <li key={`${r.name}-${i}`}>
                <button type="button" onClick={() => { setRecentUsed(true); onSaved(r, r.servings); }} className="flex min-h-11 w-full items-center justify-between gap-3 py-2 text-left text-sm">
                  <span className="min-w-0 truncate font-medium">{r.name}{r.mine && <Tag source="mine" />}</span>
                  <span className="shrink-0 text-xs text-muted">{whole(r.proteinG)} g protein · {whole(r.kcal)} kcal</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div aria-live="polite">
        {typed && (waiting ? (
            <p className="mt-2 py-2 text-sm text-muted">Searching…</p>
          ) : (
            (foods || hits.length > 0) && (
              <ul className="mt-2 divide-y divide-line" aria-label="Search results">
                {hits.length === 0 && <li className="py-3 text-sm text-muted">No match. Try fewer words, or type the values below.</li>}
                {hits.map((h, i) => (
                  <li key={`${h.source}${i}`}>
                    <button type="button" onClick={() => pickHit(h)} className="flex min-h-11 w-full items-center justify-between gap-2 py-2 text-left text-sm">
                      <HitName h={h} />
                      <span className="flex-none text-xs text-muted">{hitAmount(h)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )
          ))}
        {brandMissing && <p className="mt-1 text-sm text-muted">Brand foods need a connection the first time you search these letters.</p>}
      </div>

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
                <ul className="mt-2 divide-y divide-line" aria-label="Online results">
                  {online.shown.length === 0 && <li className="py-3 text-sm text-muted">{OFF_MESSAGES.empty}</li>}
                  {online.shown.map((p, i) => (
                    <li key={i}>
                      <button type="button" onClick={() => pick({ ...p, name: offSavedName(p) }, true)} className="flex min-h-11 w-full items-center justify-between gap-2 py-2 text-left text-sm">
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
      <p className="mt-2 text-xs text-muted">{BRANDED_PRIVACY_SHORT} <a href="#/settings" className="inline-block py-3 -my-3 px-1 text-ink-blue underline">More<span className="sr-only"> about food data</span></a></p>
    </div>
  );
}

const TAG_CLASS: Record<FoodSource, string> = {
  mine: 'bg-tape-sage text-pen',
  brand: 'bg-tape-blue text-pen',
  generic: 'bg-tape-butter text-pen',
  restaurant: 'bg-tape-rose text-pen',
};
/** Small source tag after a name (workflow 46). */
function Tag({ source }: { source: FoodSource }) {
  return <span className={`ml-1.5 inline-block rounded-md px-1.5 align-middle text-xs font-normal ${TAG_CLASS[source]}`}>{SOURCE_TAG[source]}</span>;
}

function HitName({ h }: { h: FoodHit }) {
  const sub = h.source === 'brand' ? h.row[1] : h.source === 'restaurant' ? RESTAURANT_NOTE : h.source === 'mine' ? h.food.servingDesc : undefined;
  const name = h.source === 'mine' ? h.food.name : h.source === 'brand' ? h.row[0] : h.food[0];
  return (
    <span className="min-w-0">
      {name}<Tag source={h.source} />
      {sub && <span className="block text-xs text-muted">{sub}</span>}
    </span>
  );
}

const hitAmount = (h: FoodHit) =>
  h.source === 'mine' ? `${whole(h.food.kcal)} kcal` : h.source === 'brand' ? `${Math.round(h.row[2])} kcal/100 ${brandedUnit(h.row)}` : `${Math.round(h.food[1])} kcal/100 g`;

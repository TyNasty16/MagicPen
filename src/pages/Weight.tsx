import { horizonFor } from '../lib/trend';
import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useRef, useState } from 'react';
import { BackIcon, CameraIcon } from '../components/icons';
import { Circled, EmptyNote, KeyButton, LogButton, PencilLabel, Tape } from '../components/journal';
import { ScaleDoodle, TapeMeasure, WeighInCalendar } from '../components/JournalBody';
import PhotoViewer from '../components/PhotoViewer';
import { Button, Card, Field, inputClass } from '../components/ui';
import { TrendNotes } from '../components/TrendNotes';
import TrendChart from '../components/TrendChart';
import { BMI_HINT, bmiChart, bmiColourStatus } from '../lib/body';
import Measurements from './Measurements';
import { deleteWeight, getPhoto, listInjections, listWeights, saveWeighIn, weightIdsWithPhotos, type Profile, type WeightEntry } from '../db/db';
import { dayKey, fromDayKey, shortDate } from '../lib/dates';
import { doseChanges, doseMarkLabel, filterRange, rangeStart, RANGES, type Range } from '../lib/range';
import { rangeChange } from '../lib/weightChange';
import { resizeToJpeg } from '../lib/image';
import { clearAddParam } from '../lib/route';
import { displayWeight, weightToKg, weightUnit } from '../lib/units';
import { dailyWeights, weightStats } from '../lib/weight';

type View = 'weight' | 'measurements';

/** The "Body" tab: weight and measurements. */
export default function Body(props: { profile: Profile; backHref?: string; startAdding: boolean; focusPhoto: boolean; view?: View }) {
  const [view, setView] = useState<View>(props.view ?? 'weight');
  const [range, setRange] = useState<Range>('90d'); // kept here so it survives switching views
  return (
    <div className="space-y-5 pt-1">
      <div className="flex flex-wrap items-center gap-x-2">
        {props.backHref && <a href={props.backHref} aria-label="Back" className="-ml-2 grid size-11 place-items-center text-pen"><BackIcon /></a>}
        <h1 className="font-script text-[44px] leading-none font-bold">Body</h1>
        <ScaleDoodle />
        <KeyButton screen="body" />
        <span className="ml-auto">
          <Circled label="Body section" value={view} onChange={setView} options={[{ id: 'weight', label: 'weight' }, { id: 'measurements', label: 'measure', aria: 'Measurements' }]} />
        </span>
      </div>
      {view === 'weight' ? <Weight {...props} range={range} setRange={setRange} /> : <Measurements profile={props.profile} />}
    </div>
  );
}

function Weight({ profile, startAdding, focusPhoto, range, setRange }: { profile: Profile; startAdding: boolean; focusPhoto: boolean; range: Range; setRange: (r: Range) => void }) {
  const entries = useLiveQuery(listWeights);
  const photoIds = useLiveQuery(weightIdsWithPhotos);
  const injections = useLiveQuery(listInjections);
  const [editing, setEditing] = useState<WeightEntry | 'new' | null>(startAdding ? 'new' : null);
  const [viewing, setViewing] = useState<{ id: number; caption: string }>();
  if (!entries || !photoIds || !injections) return null;

  const u = profile.units;
  const unit = weightUnit(u);
  const daily = dailyWeights(entries);
  const stats = weightStats(daily, profile.startWeightKg, profile.goalWeightKg);
  const byId = new Map(entries.map((e) => [e.id!, e]));
  const photoDays = new Map<string, number>();
  for (const e of entries) if (photoIds.has(e.id!) && !photoDays.has(e.date)) photoDays.set(e.date, e.id!);
  const caption = (e: WeightEntry) => `${shortDate(fromDayKey(e.date))} · ${displayWeight(e.weightKg, u)} ${unit}`;

  const all = daily.map((d) => ({ date: d.date, value: displayWeight(d.kg, u) }));
  const points = filterRange(all, range);
  // The trend uses at least the last 30 days, so a 7-day view still has a steady pace (workflow 37).
  const fitPoints = range === '7d' ? filterRange(all, '30d') : undefined;
  const horizonDays = horizonFor(range); // 7 days ahead on 7d, else 4 weeks (workflow 38)
  const today = dayKey(new Date());
  const from = rangeStart(range);
  const changeLine = rangeChange(daily, range, u);
  const doseMarks = doseChanges(injections).map((c) => ({ date: c.date, label: doseMarkLabel(c) }));

  return (
    <div className="space-y-4">
      {editing ? (
        <WeightForm
          key={editing === 'new' ? 'new' : editing.id}
          initial={editing === 'new' ? undefined : editing}
          profile={profile}
          focusPhoto={focusPhoto && editing === 'new'}
          onDone={() => {
            clearAddParam();
            setEditing(null);
          }}
        />
      ) : (
        <>
          {stats && (
            <div className="grid grid-cols-3 gap-2.5">
              <Stat label="now" value={displayWeight(stats.currentKg, u)} note={unit} />
              {stats.lostKg !== undefined && (
                <Stat label={stats.lostKg >= 0 ? 'lost' : 'gained'} value={displayWeight(Math.abs(stats.lostKg), u)} note={`${unit} · ${Math.abs(stats.lostPct ?? 0)}%`} accent tilt />
              )}
              {stats.toGoalKg !== undefined && <Stat label="to goal" value={displayWeight(stats.toGoalKg, u)} note={stats.toGoalKg === 0 ? 'goal reached' : unit} />}
            </div>
          )}
          {stats && profile.startWeightKg !== undefined && profile.goalWeightKg !== undefined && profile.startWeightKg !== profile.goalWeightKg && (
            <section aria-label="From start to goal">
              <p className="text-[15px] text-pencil">the tape: from your start to your goal</p>
              <TapeMeasure startKg={profile.startWeightKg} goalKg={profile.goalWeightKg} nowKg={stats.currentKg} show={(kg) => `${displayWeight(kg, u)} ${unit}`} />
            </section>
          )}
          <section aria-labelledby="body-trend">
            <Tape><span id="body-trend">Trend</span></Tape>
            {daily.length > 0 && (
              <div className="mt-1">
                <Circled label="Graph range" value={range} onChange={setRange} options={RANGES.map((r) => ({ id: r.id, label: r.id === 'all' ? 'all' : r.id, aria: r.label }))} />
                <TrendNotes changeLine={changeLine} points={points} fitPoints={fitPoints} horizonDays={horizonDays} unit={unit} goal={profile.goalWeightKg === undefined ? undefined : displayWeight(profile.goalWeightKg, u)} />
              </div>
            )}
            <div className="mt-2">
              {daily.length === 0 ? (
                <EmptyNote>log your first weigh-in to start your graph</EmptyNote>
              ) : points.length === 0 ? (
                <p className="py-8 text-center text-pencil">No weigh-ins in the last {range === '7d' ? '7' : range === '30d' ? '30' : '90'} days. Choose “all” to see earlier ones.</p>
              ) : (
                <TrendChart
                  points={points}
                  seriesLabel="Weigh-ins"
                  pointLabel="Weigh-in"
                  trend={{ forecast: true, minHalf: u === 'imperial' ? 0.5 : 0.25, fitPoints, horizonDays }}
                  unit={unit}
                  goal={profile.goalWeightKg === undefined ? undefined : displayWeight(profile.goalWeightKg, u)}
                  goalNearWithin={u === 'imperial' ? 15 : 7}
                  window={from ? [from, today] : undefined}
                  doseMarks={doseMarks}
                  photoDays={photoDays}
                  onPhoto={(id) => setViewing({ id, caption: caption(byId.get(id)!) })}
                  bmi={bmiColourStatus(profile) === 'ok' ? bmiChart(profile.heightCm!, u) : undefined}
                />
              )}
              {points.length > 1 && BMI_HINT[bmiColourStatus(profile)] && <p className="mt-2 text-[15px] text-pencil">{BMI_HINT[bmiColourStatus(profile)]}</p>}
            </div>
          </section>
          <LogButton look="circle" onClick={() => setEditing('new')}>+ log weight</LogButton>
          {entries.length > 0 && (
            <section aria-labelledby="body-weighins">
              <Tape colour="blue" tilt={1}><span id="body-weighins">Weigh-ins</span></Tape>
              <div className="mt-2">
                <WeighInCalendar entries={entries} photoIds={photoIds} today={today} weightOf={(e) => `${displayWeight(e.weightKg, u)} ${unit}`} onOpen={(e) => setEditing(e)} onPhoto={(e) => setViewing({ id: e.id!, caption: caption(e) })} />
              </div>
            </section>
          )}
        </>
      )}
      {viewing && <PhotoViewer weightId={viewing.id} caption={viewing.caption} onClose={() => setViewing(undefined)} />}
    </div>
  );
}

function Stat({ label, value, note, accent, tilt }: { label: string; value: number; note: string; accent?: boolean; tilt?: boolean }) {
  return (
    <div className={`hand-box px-2.5 py-2 ${tilt ? '-rotate-1' : ''}`}>
      <p><PencilLabel>{label}</PencilLabel></p>
      <p className={`font-script text-[34px] leading-none font-bold ${accent ? 'text-rust' : ''}`}>{value}</p>
      <p className="text-[15px] text-pencil">{note}</p>
    </div>
  );
}

type PhotoChange = { kind: 'keep' } | { kind: 'new'; blob: Blob } | { kind: 'remove' };

function WeightForm({ initial, profile, focusPhoto, onDone }: { initial?: WeightEntry; profile: Profile; focusPhoto: boolean; onDone: () => void }) {
  const u = profile.units;
  const [date, setDate] = useState(initial?.date ?? dayKey(new Date()));
  const [text, setText] = useState(initial ? String(displayWeight(initial.weightKg, u)) : '');
  const [error, setError] = useState<string>();
  const existing = useLiveQuery(async () => (initial?.id ? await getPhoto(initial.id) : undefined), [initial?.id]);
  const [photo, setPhotoChange] = useState<PhotoChange>({ kind: 'keep' });
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const photoBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (focusPhoto) photoBtnRef.current?.focus();
  }, [focusPhoto]);

  const previewBlob = photo.kind === 'new' ? photo.blob : photo.kind === 'keep' ? existing?.blob : undefined;
  const [previewUrl, setPreviewUrl] = useState<string>();
  useEffect(() => {
    if (!previewBlob) return setPreviewUrl(undefined);
    const url = URL.createObjectURL(previewBlob);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [previewBlob]);

  const pick = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    try {
      setPhotoChange({ kind: 'new', blob: await resizeToJpeg(file) });
      setError(undefined);
    } catch {
      setError('That photo could not be used. Try another one.');
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const save = async () => {
    const weightKg = weightToKg(text, u);
    if (!date) return setError('Choose a date.');
    if (weightKg === undefined || weightKg < 35 || weightKg > 350) return setError(`Enter a weight between ${u === 'imperial' ? '77 and 770 lb' : '35 and 350 kg'}.`);
    // Keep the stored value when the displayed number was not changed (avoids rounding drift).
    const unchanged = initial && text === String(displayWeight(initial.weightKg, u));
    try {
      await saveWeighIn({ ...(initial?.id ? { id: initial.id } : {}), date, weightKg: unchanged ? initial.weightKg : weightKg }, photo);
      onDone();
    } catch {
      setError('Could not save — your phone may be low on storage. Nothing was changed.');
    }
  };

  const remove = async () => {
    if (initial?.id && window.confirm('Delete this weigh-in (and its photo, if any)?')) {
      await deleteWeight(initial.id);
      onDone();
    }
  };

  return (
    <Card title={initial ? 'Edit weigh-in' : 'Log weight'}>
      <div className="space-y-4">
        <Field label="Date" htmlFor="wdate">
          <input id="wdate" type="date" className={inputClass} value={date} max={dayKey(new Date())} onChange={(e) => setDate(e.target.value)} />
        </Field>
        <Field label={`Weight (${weightUnit(u)})`} htmlFor="wvalue">
          <input id="wvalue" className={inputClass} inputMode="decimal" autoFocus={!focusPhoto} value={text} onChange={(e) => setText(e.target.value)} />
        </Field>
        <div>
          <p className="mb-1 text-sm font-medium">Progress photo <span className="font-normal text-muted">(optional)</span></p>
          <input ref={fileRef} id="wphoto" type="file" accept="image/*" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
          {previewUrl ? (
            <div className="flex items-center gap-3">
              <img src={previewUrl} alt="Selected progress photo" className="size-20 rounded-xl object-cover" />
              <div className="flex flex-col">
                <button type="button" className="min-h-11 text-left text-sm font-semibold text-accent" onClick={() => fileRef.current?.click()}>Replace photo</button>
                <button type="button" className="min-h-11 text-left text-sm font-semibold text-danger" onClick={() => setPhotoChange({ kind: 'remove' })}>Remove photo</button>
              </div>
            </div>
          ) : (
            <button
              ref={photoBtnRef}
              type="button"
              disabled={busy}
              onClick={() => fileRef.current?.click()}
              className={`flex min-h-12 w-full items-center justify-center gap-2 border-[1.5px] border-dashed text-lg ${focusPhoto ? 'border-ink-blue bg-tape-blue/30' : 'border-pen'}`}
            >
              <CameraIcon width={20} height={20} /> {busy ? 'Preparing photo…' : 'Add a photo'}
            </button>
          )}
          <p className="mt-1 text-xs text-muted">Photos stay on this device.</p>
        </div>
        {error && <p role="alert" className="text-sm text-danger">{error}</p>}
        <div className="flex gap-2">
          <Button className="flex-1" disabled={busy} onClick={save}>Save</Button>
          <Button variant="quiet" onClick={onDone}>Cancel</Button>
        </div>
        {initial && <button type="button" onClick={remove} className="min-h-11 w-full text-sm font-medium text-danger">Delete weigh-in</button>}
      </div>
    </Card>
  );
}

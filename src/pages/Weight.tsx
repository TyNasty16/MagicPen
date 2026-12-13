import { chartStyleFor } from '../lib/trend';
import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { BackIcon } from '../components/icons';
import { Circled, EmptyNote, KeyButton, LogButton, PencilLabel, Tape } from '../components/journal';
import { ScaleDoodle, TapeMeasure, WeighInCalendar } from '../components/JournalBody';
import PhotoViewer from '../components/PhotoViewer';
import WeightForm from '../components/WeightForm';
import { TrendNotes } from '../components/TrendNotes';
import TrendChart from '../components/TrendChart';
import GrowTrack from '../components/GrowTrack';
import { BMI_HINT, bmiChart, bmiColourStatus } from '../lib/body';
import Measurements from './Measurements';
import { listInjections, listWeights, weightIdsWithPhotos, type Profile, type WeightEntry } from '../db/db';
import { dayKey, fromDayKey, shortDate } from '../lib/dates';
import { doseChanges, doseMarkLabel, filterRange, rangeStart, RANGES, type Range } from '../lib/range';
import { clearAddParam } from '../lib/route';
import { displayWeight, weightUnit, type UnitSystem } from '../lib/units';
import { dailyWeights, weightStats } from '../lib/weight';
import { miniGoals, tapeMarks } from '../lib/miniGoals';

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
  const style = chartStyleFor(range); // curve smoothness and look-ahead per range (workflows 38, change 40)
  const today = dayKey(new Date());
  const from = rangeStart(range);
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
              <TapeMeasure startKg={profile.startWeightKg} goalKg={profile.goalWeightKg} nowKg={stats.currentKg} show={(kg) => `${displayWeight(kg, u)} ${unit}`} marks={tapeMarksFor(profile.startWeightKg, profile.goalWeightKg, stats.currentKg, u, unit)} />
            </section>
          )}
          <GrowTrack watch={`${range}:${points.length}:${daily.length}`} enabled={points.length > 0}>
          <section aria-labelledby="body-trend">
            <Tape><span id="body-trend">Trend</span></Tape>
            {daily.length > 0 && (
              <div className="mt-1">
                <Circled label="Graph range" value={range} onChange={setRange} options={RANGES.map((r) => ({ id: r.id, label: r.id === 'all' ? 'all' : r.id, aria: r.label }))} />
                <TrendNotes points={points} fitPoints={fitPoints} style={style} unit={unit} goal={profile.goalWeightKg === undefined ? undefined : displayWeight(profile.goalWeightKg, u)} />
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
                  trend={{ forecast: true, minHalf: u === 'imperial' ? 0.5 : 0.25, fitPoints, style }}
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
          </GrowTrack>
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

/** Body's tape marks (workflow 57): the same 5% mini goals as Home, in display units, with no dates. The red line is drawn again over them. */
function tapeMarksFor(startKg: number, goalKg: number, nowKg: number, u: UnitSystem, unit: string) {
  const start = displayWeight(startKg, u), goal = displayWeight(goalKg, u);
  const items = miniGoals({ start, goal, current: displayWeight(nowKg, u), perDay: null, today: new Date() });
  return tapeMarks(items, start, goal).map((m) => ({ share: m.share, label: String(m.value), spoken: `${m.value} ${unit}`, state: m.state, goal: m.goal }));
}

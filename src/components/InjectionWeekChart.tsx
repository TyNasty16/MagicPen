import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis, type TooltipProps } from 'recharts';
import { fromDayKey } from '../lib/dates';
import { formatDose } from '../lib/injections';
import type { InjectionWeek } from '../lib/symptomMap';
import { usePinnedDetails } from '../lib/usePinnedDetails';

const LINE = '#4d4740'; // pen
const GRID = '#e2dace'; // dot
const AXIS = '#776c5e'; // pencil
const DOSE = '#776c5e';
const SHOT = '#9a3f27'; // faint band behind each shot day (workflow 26)

/** Average severity per injection week, with dashed lines where the logged dose changed (facts only). */
export default function InjectionWeekChart({ weeks, label }: { weeks: InjectionWeek[]; label: string }) {
  const rows = weeks.map((w, i) => ({
    ...w,
    name: fromDayKey(w.start).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    changed: i > 0 && w.doseMg !== weeks[i - 1].doseMg,
  }));
  // Tap a dot to read that week; it stays until you tap away (I-134, workflow 26), as on the weight chart.
  const { details, box, handlers } = usePinnedDetails(`${label}|${weeks[0]?.start}|${weeks.length}`);
  const summary = rows.map((r) => `${r.name} (${formatDose(r.doseMg)}) ${r.average ?? 'none'}`).join(', ');
  return (
    <div ref={box} className="h-44 touch-pan-y select-none [-webkit-touch-callout:none]" {...handlers} role="img" aria-label={`${label}, average severity per injection week: ${summary}.`}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={rows} margin={{ top: 22, right: 18, bottom: 0, left: -24 }}>
          <CartesianGrid vertical={false} stroke={GRID} />
          {/* Each point is a week's shot day: a faint band behind it (workflow 26). */}
          {rows.map((r) => <ReferenceLine key={`band-${r.start}`} x={r.name} stroke={SHOT} strokeOpacity={0.1} strokeWidth={16} />)}
          <XAxis dataKey="name" height={34} tick={<ShotTick count={rows.length} />} axisLine={{ stroke: GRID }} tickLine={false} interval={0} />
          <YAxis domain={[0, 5]} ticks={[0, 1, 2, 3, 4, 5]} tick={{ fill: AXIS, fontSize: 13 }} axisLine={false} tickLine={false} />
          {rows.filter((r) => r.changed).map((r) => (
            <ReferenceLine key={r.name} x={r.name} stroke={DOSE} strokeDasharray="3 3" strokeWidth={1.5} label={{ value: formatDose(r.doseMg), position: 'top', fill: AXIS, fontSize: 12, fontWeight: 600 }} />
          ))}
          <Tooltip active={details ? undefined : false} content={<Tip />} cursor={details ? { stroke: AXIS, strokeWidth: 1 } : false} />
          <Line dataKey="average" stroke={LINE} strokeWidth={2} connectNulls dot={{ r: 4, fill: LINE, stroke: '#fbf8f1', strokeWidth: 2 }} activeDot={details ? { r: 6, fill: LINE, stroke: '#fbf8f1', strokeWidth: 2 } : false} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Date under each week's point, with a 💉 below it: every point is a shot day. */
function ShotTick({ x, y, payload, index, count }: { x?: number; y?: number; payload?: { value: string }; index?: number; count?: number }) {
  if (x === undefined || y === undefined || !payload) return null;
  // Many weeks on a narrow phone: every other date (the 💉 stays under each), always the latest.
  const skipDate = (count ?? 0) > 7 && (index ?? 0) % 2 === 1 && index !== (count ?? 0) - 1;
  return (
    <g transform={`translate(${x},${y})`}>
      {!skipDate && <text dy={10} textAnchor="middle" fill={AXIS} fontSize={12}>{payload.value}</text>}
      <text dy={24} textAnchor="middle" fontSize={12} aria-hidden>💉</text>
    </g>
  );
}

function Tip({ active, payload }: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null;
  const w = payload[0].payload as InjectionWeek & { name: string };
  return (
    <div className="rounded-xl border border-line bg-surface px-3 py-2 text-xs text-ink shadow-soft">
      <p className="font-semibold">Week of {fromDayKey(w.start).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} · {formatDose(w.doseMg)}</p>
      <p>{w.count ? `Average ${w.average} of 5 · ${w.count} ${w.count === 1 ? 'entry' : 'entries'}` : 'No entries'}</p>
    </div>
  );
}

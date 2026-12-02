import { ComposedChart, Line, ReferenceDot, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis, type TooltipProps } from 'recharts';
import { fromDayKey } from '../lib/dates';
import { usePinnedDetails } from '../lib/usePinnedDetails';
import { doseNotesByPoint, placeDoseMarks } from '../lib/range';
import { BMI_BOUNDARIES, BMI_CATS, bmiCat, bmiCategory, bmiColoursOn, type BmiCat } from '../lib/body';

// Drawn in pen (workflow 30): rust values, a dashed pencil 7-day average, pen axes and handwritten labels.
// The lines are named where they end ("you", "avg") instead of in a key above; only the BMI colours keep a key.
const VALUE = '#9a3f27';
const PEN = '#4d4740';
const AXIS_TEXT = '#776c5e';
const DOSE = '#776c5e';
const DAY = 864e5;
const AVERAGE = '#776c5e'; // pencil; blue would read as Overweight when BMI colours are on
export const BMI_NOTE = 'Line colour = adult BMI category for your height (CDC); a screening measure, not a diagnosis.';

export interface TrendPoint {
  date: string; // YYYY-MM-DD
  value: number; // already in display units
  avg?: number;
}

export interface DoseMark {
  date: string;
  label: string; // e.g. "0.5 mg" or "Start 0.25 mg"
}

interface Props {
  points: TrendPoint[];
  seriesLabel: string; // legend: "Weigh-ins", "Waist"…
  pointLabel?: string; // tap details for one point: "Weigh-in"; defaults to seriesLabel
  unit: string;
  avgLabel?: string;
  goal?: number;
  goalNearWithin?: number; // draw the goal line only when within this distance of the data
  window?: [string, string]; // fixed x range (range toggle); data-fitted when omitted
  doseMarks?: DoseMark[];
  photoDays?: Map<string, number>; // day → weigh-in id with a photo
  onPhoto?: (weightId: number, date: string) => void;
  /** BMI colours (workflow 15): converts a shown value to BMI and back. Pass only when the profile allows it (height, adult). */
  bmi?: { toBmi: (value: number) => number; valueAt: (bmi: number) => number };
}

type Row = { t: number; date: string; value: number; avg?: number; dose?: string; cat?: BmiCat; cross?: boolean } & Partial<Record<BmiCat, number>>;

const round1 = (v: number) => Math.round(v * 10) / 10;
/** The two categories meeting at a boundary: just below it and from it upwards (categories use BMI rounded to 1 decimal). */
const catsAt = (x: number): [BmiCat, BmiCat] => [bmiCat(x - 0.1), bmiCat(x)];
/**
 * Splits the line by BMI category: each point fills its category's series, and where the line crosses a category
 * boundary between two points an extra (unmarked) point sits exactly on the boundary in both series, so the colour
 * changes right there.
 */
export function bmiRows(rows: Row[], toBmi: (v: number) => number, valueAt: (b: number) => number): Row[] {
  const out: Row[] = [];
  rows.forEach((r, i) => {
    const b = toBmi(r.value);
    const cat = bmiCat(b);
    out.push({ ...r, cat, [cat]: r.value });
    const n = rows[i + 1];
    if (!n) return;
    const nb = toBmi(n.value);
    const crossings = BMI_BOUNDARIES.filter((x) => (round1(b) < x) !== (round1(nb) < x)).map((x) => {
      // Kept between the two weigh-ins: with rounding, a point at BMI 29.96 already counts as 30.0.
      const v = Math.min(Math.max(valueAt(x), Math.min(r.value, n.value)), Math.max(r.value, n.value));
      const f = (v - r.value) / (n.value - r.value || 1);
      return { x, v, t: r.t + (n.t - r.t) * Math.min(1, Math.max(0, f)) };
    });
    crossings.sort((p, q) => p.t - q.t);
    for (const c of crossings) {
      const [below, above] = catsAt(c.x);
      out.push({ t: c.t, date: '', value: c.v, cross: true, [below]: c.v, [above]: c.v });
    }
  });
  return out;
}

/**
 * Where to write "avg" (workflow 31): at the end of its line, unless the two ends would sit within 16px of each other;
 * then about a fifth of the way back from the right, so "you" and "avg" never touch. Returns a point index.
 */
export function avgLabelIndex(count: number, endGap: number, span: number, plotPx = 160): number {
  const last = count - 1;
  if (count < 3 || span <= 0) return last;
  return (Math.abs(endGap) / span) * plotPx < 16 ? Math.round(last * 0.8) : last;
}

const fmtDay = (t: number) => new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

/** A tick step from 1/2/5/10… giving at most ~6 ticks. */
function niceStep(span: number): number {
  for (const s of [0.5, 1, 2, 5, 10, 20, 50]) if (span / s <= 6) return s;
  return 100;
}

export default function TrendChart({ points, seriesLabel, pointLabel, unit, avgLabel, goal, goalNearWithin = Infinity, window, doseMarks = [], photoDays, onPhoto, bmi }: Props) {
  // Details show while a finger is on the chart or a mouse hovers (22), and stay after a tap until you tap away (24).
  const { details, box, handlers } = usePinnedDetails(`${points[0]?.date}|${points.length}`);
  const rows: Row[] = points.map((p) => ({ t: fromDayKey(p.date).getTime(), date: p.date, value: p.value, avg: p.avg }));
  // BMI colours need at least 2 points and believable BMIs (a typing slip leaves the plain line).
  const bmiOn = bmiColoursOn(rows.map((r) => r.value), bmi?.toBmi);
  const data = rows.flatMap((r) => (r.avg === undefined ? [r.value] : [r.value, r.avg]));
  const goalNear = goal !== undefined && goal >= Math.min(...data) - goalNearWithin;
  const values = goalNear ? data.concat(goal) : data;
  const step = niceStep(Math.max(...values) - Math.min(...values) + 2);
  const lo = Math.floor((Math.min(...values) - step / 5) / step) * step;
  const hi = Math.ceil((Math.max(...values) + step / 5) / step) * step;
  const ticks = Array.from({ length: Math.round((hi - lo) / step) + 1 }, (_, i) => +(lo + i * step).toFixed(1));
  const single = rows.length === 1;
  const domain: [number, number] = window
    ? [fromDayKey(window[0]).getTime(), fromDayKey(window[1]).getTime()]
    : single ? [rows[0].t - 3 * DAY, rows[0].t + 3 * DAY] : [rows[0].t, rows[rows.length - 1].t];
  const marks = placeDoseMarks(doseMarks, domain[0], domain[1]);
  // Visible dose changes also appear in the tap details of the first point on or after them.
  const notes = doseNotesByPoint(rows.map((r) => r.date), marks);
  for (const r of rows) {
    const n = notes.get(r.date);
    if (n) r.dose = n.join('; ');
  }
  const latest = rows[rows.length - 1];
  const chartRows = bmiOn ? bmiRows(rows, bmi!.toBmi, bmi!.valueAt) : rows;
  const latestBmi = bmiOn ? bmi!.toBmi(latest.value) : undefined;
  const catsShown = bmiOn ? BMI_CATS.filter((c) => rows.some((r) => bmiCat(bmi!.toBmi(r.value)) === c.id)) : [];
  // Classes 2 and 3 share a colour, so they share one key entry ("Obesity, class 2 and above"); keep whichever is shown first.
  const keyEntries = catsShown.filter((c) => c.id !== 'ob3' || !catsShown.some((d) => d.id === 'ob2')).map((c) => ({ colour: c.colour, label: c.id === 'ob2' || c.id === 'ob3' ? 'Obesity, class 2 and above' : c.label }));
  const bmiLines = bmiOn ? [25, 30].map((b) => ({ b, y: round1(bmi!.valueAt(b)) })) : [];
  const avgColour = AVERAGE;
  // End-of-line names: the higher of the two ends is labelled above its point, the lower one below, so they don't touch.
  const endAvg = avgLabel && !single ? latest.avg : undefined;
  const youAbove = endAvg === undefined || latest.value >= endAvg;
  const avgCand = endAvg === undefined ? undefined : rows[avgLabelIndex(rows.length, latest.value - endAvg, hi - lo)];
  // A point with no average yet (early or sparse data) falls back to the end of the line.
  const avgAt = endAvg === undefined ? undefined : avgCand?.avg !== undefined ? avgCand : latest;
  // Moved back along its line, "avg" goes on the side away from the weight line there.
  const avgAbove = avgAt === latest ? !youAbove : avgAt?.avg !== undefined && avgAt.avg >= avgAt.value;

  return (
    <figure>
      {bmiOn && (
        <div className="mb-1 flex flex-wrap gap-x-4 gap-y-1 text-[14px] text-pencil">
          {keyEntries.map((k) => <LegendItem key={k.label} label={k.label}><svg width="18" height="10" aria-hidden><line x1="0" y1="5" x2="18" y2="5" stroke={k.colour} strokeWidth="3" strokeLinecap="round" /></svg></LegendItem>)}
        </div>
      )}
      <div
        ref={box}
        className="h-56 touch-pan-y select-none [-webkit-touch-callout:none]"
        {...handlers}
        role="img"
        aria-label={`${seriesLabel} graph: ${rows.length} days. Latest ${latest.value} ${unit}${latest.avg !== undefined ? `, 7-day average ${latest.avg} ${unit}` : ''}.${marks.length ? ` Dose changes: ${marks.map((m) => `${m.label} on ${fmtDay(m.t)}`).join(', ')}.` : ''}${latestBmi !== undefined ? ` Latest BMI ${round1(latestBmi).toFixed(1)}, ${bmiCategory(latestBmi)}.` : ''}`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartRows} margin={{ top: 30, right: 22, bottom: 0, left: -12 }}>
            <XAxis dataKey="t" type="number" scale="time" domain={domain} tickFormatter={fmtDay} tick={{ fill: AXIS_TEXT, fontSize: 13 }} axisLine={{ stroke: PEN, strokeWidth: 1.4 }} tickLine={false} minTickGap={24} />
            <YAxis domain={[lo, hi]} ticks={ticks} tick={{ fill: AXIS_TEXT, fontSize: 13 }} axisLine={{ stroke: PEN, strokeWidth: 1.4 }} tickLine={{ stroke: PEN }} tickSize={4} width={44} />
            {goalNear && <ReferenceLine y={goal} stroke={AXIS_TEXT} strokeDasharray="4 3" strokeWidth={1.5} label={{ value: 'goal', position: 'insideBottomLeft', fill: AXIS_TEXT, fontSize: 14 }} />}
            {bmiLines.filter((l) => l.y >= lo && l.y <= hi).map((l) => (
              <ReferenceLine key={l.b} y={l.y} stroke={AXIS_TEXT} strokeDasharray="1 3" strokeWidth={1} label={{ value: `BMI ${l.b}`, position: 'insideTopRight', fill: AXIS_TEXT, fontSize: 10 }} />
            ))}
            {marks.map((m) => (
              <ReferenceLine
                key={m.date + m.label}
                x={m.t}
                stroke={DOSE}
                strokeDasharray="2 3"
                strokeWidth={1.5}
                label={m.showLabel ? <DoseLabel text={m.label} nearRight={(m.t - domain[0]) / (domain[1] - domain[0] || 1) > 0.75} /> : undefined}
              />
            ))}
            <Tooltip active={details ? undefined : false} content={<ChartTooltip unit={unit} seriesLabel={pointLabel ?? seriesLabel} avgLabel={avgLabel} toBmi={bmiOn ? bmi!.toBmi : undefined} weighIns={rows} />} cursor={details ? { stroke: AXIS_TEXT, strokeWidth: 1 } : false} />
            {avgLabel && !single && <Line dataKey="avg" stroke={avgColour} strokeWidth={1.8} strokeDasharray="5 4" dot={false} activeDot={false} isAnimationActive={false} connectNulls={bmiOn} />}
            {bmiOn && BMI_CATS.filter((c) => chartRows.some((r) => r[c.id] !== undefined)).map((c) => (
              <Line
                key={c.id}
                dataKey={c.id}
                stroke={c.colour}
                strokeWidth={3}
                connectNulls={false}
                dot={(p: { cx?: number; cy?: number; payload?: Row }) => (p.payload?.cross || p.payload?.cat !== c.id ? <g key={`${c.id}-${p.payload?.t}`} /> : <ValueDot key={`${c.id}-${p.payload?.date}`} cx={p.cx} cy={p.cy} date={p.payload?.date} photoDays={photoDays} onPhoto={onPhoto} colour={c.colour} />)}
                activeDot={(p: { cx?: number; cy?: number; payload?: Row }) => (!details || p.payload?.cross || p.payload?.cat !== c.id || p.cx === undefined ? <g key={`a-${c.id}`} /> : <circle key={`a-${c.id}`} cx={p.cx} cy={p.cy} r={6} fill={c.colour} stroke="#fffaf5" strokeWidth={2} />)}
                isAnimationActive={false}
              />
            ))}
            {!bmiOn && <Line
              dataKey="value"
              stroke={VALUE}
              strokeWidth={1.5}
              dot={(p: { cx?: number; cy?: number; payload?: Row }) => <ValueDot key={p.payload?.date} cx={p.cx} cy={p.cy} date={p.payload?.date} photoDays={photoDays} onPhoto={onPhoto} />}
              activeDot={details ? { r: 6, fill: VALUE, stroke: '#fffaf5', strokeWidth: 2 } : false}
              isAnimationActive={false}
            />}
            <ReferenceDot x={latest.t} y={latest.value} r={0} label={<EndLabel text="you" colour={bmiOn ? PEN : VALUE} above={youAbove} bold />} />
            {avgAt?.avg !== undefined && <ReferenceDot x={avgAt.t} y={avgAt.avg} r={0} label={<EndLabel text="avg" colour={AXIS_TEXT} above={avgAbove} centred={avgAt !== latest} />} />}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      {goal !== undefined && !goalNear && <p className="mt-1 text-[14px] text-pencil">Goal {goal} {unit} is below the chart.</p>}
      {bmiOn && <figcaption className="mt-1 text-[14px] leading-snug text-pencil">{BMI_NOTE}</figcaption>}
    </figure>
  );
}

/** Data point; on days with a photo, a camera badge above it opens the photo (44px tap area). */
function ValueDot({ cx, cy, date, photoDays, onPhoto, colour = VALUE }: { cx?: number; cy?: number; date?: string; photoDays?: Map<string, number>; onPhoto?: (id: number, date: string) => void; colour?: string }) {
  if (cx === undefined || cy === undefined) return null;
  const photoId = date ? photoDays?.get(date) : undefined;
  return (
    <g>
      <circle cx={cx} cy={cy} r={4} fill={colour} stroke="#fffaf5" strokeWidth={2} />
      {photoId !== undefined && date && (
        <g
          className="cursor-pointer"
          onClick={() => onPhoto?.(photoId, date)}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onPhoto?.(photoId, date))}
          role="button"
          tabIndex={0}
          aria-label="Open progress photo"
        >
          <circle cx={cx} cy={cy - 20} r={22} fill="transparent" />
          <circle cx={cx} cy={cy - 20} r={10} fill="#fffaf5" stroke={VALUE} strokeWidth={1.5} />
          <path transform={`translate(${cx - 6} ${cy - 26}) scale(0.5)`} d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z M12 10a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7" fill="none" stroke={VALUE} strokeWidth={2.4} />
        </g>
      )}
    </g>
  );
}

/** Dose label drawn just above the plot (in the top margin), beside its line; flips left near the right edge. */
function DoseLabel({ text, nearRight, viewBox }: { text: string; nearRight: boolean; viewBox?: { x?: number; y?: number } }) {
  if (viewBox?.x === undefined || viewBox.y === undefined) return null;
  return (
    <text x={viewBox.x + (nearRight ? -4 : 4)} y={viewBox.y - 8} textAnchor={nearRight ? 'end' : 'start'} fill={PEN} fontSize={14} fontWeight={700}>
      {text}
    </text>
  );
}

/** A line's name written where it ends (workflow 30): above or below its last point, so "you" and "avg" never touch. */
function EndLabel({ text, colour, above, bold, centred, viewBox }: { text: string; colour: string; above: boolean; bold?: boolean; centred?: boolean; viewBox?: { x?: number; y?: number } }) {
  if (viewBox?.x === undefined || viewBox.y === undefined) return null;
  return (
    <text x={viewBox.x + (centred ? 0 : 2)} y={viewBox.y + (above ? -9 : 18)} textAnchor={centred ? 'middle' : 'end'} fill={colour} fontSize={16} fontWeight={bold ? 700 : 400}>
      {text}
    </text>
  );
}

function LegendItem({ label, children }: { label: string; children: React.ReactNode }) {
  return <span className="inline-flex items-center gap-1.5">{children}{label}</span>;
}

function ChartTooltip({ active, payload, unit, seriesLabel, avgLabel, toBmi, weighIns }: TooltipProps<number, string> & { unit: string; seriesLabel: string; avgLabel?: string; toBmi?: (v: number) => number; weighIns: Row[] }) {
  if (!active || !payload?.length) return null;
  let row = payload[0].payload as Row;
  // A boundary point isn't a weigh-in: show the nearest weigh-in instead.
  if (row.cross) row = weighIns.reduce((best, r) => (Math.abs(r.t - row.t) < Math.abs(best.t - row.t) ? r : best), weighIns[0]);
  const b = toBmi?.(row.value);
  return (
    <div className="hand-box bg-paper px-3 py-2 text-[15px] text-pen">
      <p className="mb-1 font-semibold">{fmtDay(row.t)}</p>
      <p>{seriesLabel}: {row.value} {unit}</p>
      {b !== undefined && <p>BMI {round1(b).toFixed(1)} · {bmiCategory(b)}</p>}
      {avgLabel && row.avg !== undefined && <p>{avgLabel}: {row.avg} {unit}</p>}
      {row.dose && <p className="mt-1 text-muted">Dose changed: {row.dose}</p>}
    </div>
  );
}

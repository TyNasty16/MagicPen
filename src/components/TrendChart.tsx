import { Area, ComposedChart, Customized, ErrorBar, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis, type TooltipProps } from 'recharts';
import { useId } from 'react';
import { curveFit, forecastBand, lookAheadDays, paceText, steep, SHORT_HISTORY_DAYS, type ChartStyle } from '../lib/trend';
import { dayKey as dayKeyOf, fromDayKey } from '../lib/dates';
import { usePinnedDetails } from '../lib/usePinnedDetails';
import { doseNotesByPoint, placeDoseMarks } from '../lib/range';
import { endIndexes, placeLabels, sampleLine, type Pt } from '../lib/weekLabels';
import { BMI_BOUNDARIES, BMI_CATS, bmiCat, bmiCategory, bmiColoursOn, type BmiCat } from '../lib/body';

// Drawn in pen (workflow 30): rust values, pen axes and handwritten labels; the trend curve is the strongest line; dots, joining line, patch and dose lines are kept quiet (workflow 41).
// Weight chart (change 40, design A): a smooth curve through the weigh-ins, a thin stem from each weigh-in to the curve,
// a hatched "lost" patch since the start of the range (plain grey "+" when it rose), faint day columns with dates along
// the top, and a dotted guess that carries on from the curve's end. Only the BMI colours keep a key.
const VALUE = '#9a3f27';
const PEN = '#4d4740';
const AXIS_TEXT = '#776c5e';
const DOSE = '#776c5e';
const DAY = 864e5;
const TREND = '#2f4f6f'; // ink blue
const TREND_STRONG = '#1d3b5a'; // the curve itself, darker so it leads (workflow 41)
const SAGE = '#6f8a5a';
const COLUMN = '#e2dace';
/** Photo badge: how far above its dot it sits, and its radius (the week numbers keep clear of it). */
const BADGE_UP = 20;
const BADGE_R = 10;
export const BMI_NOTE = 'colour = adult BMI category (CDC), not a diagnosis';

export interface TrendPoint {
  date: string; // YYYY-MM-DD
  value: number; // already in display units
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
  /** Weight chart only: the curve, stems, patch and dotted guess. `style` sets the range's smoothing and look. */
  trend?: { forecast: boolean; minHalf: number; fitPoints?: TrendPoint[]; style: ChartStyle };
  goal?: number;
  goalNearWithin?: number; // draw the goal line only when within this distance of the data
  window?: [string, string]; // fixed x range (range toggle); data-fitted when omitted
  doseMarks?: DoseMark[];
  photoDays?: Map<string, number>; // day → weigh-in id with a photo
  onPhoto?: (weightId: number, date: string) => void;
  /** BMI colours (workflow 15): converts a shown value to BMI and back. Pass only when the profile allows it (height, adult). */
  bmi?: { toBmi: (value: number) => number; valueAt: (bmi: number) => number };
}

type Row = {
  t: number; date: string; value: number;
  curve?: number; guess?: number; stem?: [number, number]; patch?: [number, number]; band?: [number, number];
  dose?: string; cat?: BmiCat; cross?: boolean;
} & Partial<Record<BmiCat, number>>;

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

const fmtDay = (t: number) => new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
const fmtDayNum = (t: number) => String(new Date(t).getDate());

/** A tick step giving at most ~6 ticks (about 12 on the 7-day view, where the 0.2 lb steps show the day-to-day moves). */
function niceStep(span: number, week: boolean): number {
  const steps = week ? [0.2, 0.5, 1, 2, 5, 10, 20, 50] : [0.5, 1, 2, 5, 10, 20, 50];
  const most = week ? 12 : 6;
  for (const s of steps) if (span / s <= most) return s;
  return 100;
}

/** Days between the day columns: daily on the 7-day view, otherwise few enough that the date labels do not crowd (at most 5 across the visible range). */
function columnStep(spanMs: number, week: boolean): number {
  if (week) return 1;
  const days = spanMs / DAY;
  for (const s of [7, 14, 28, 30, 60, 91, 182, 365]) if (days / s <= 5) return s;
  return 365;
}

export default function TrendChart({ points, seriesLabel, pointLabel, unit, trend, goal, goalNearWithin = Infinity, window, doseMarks = [], photoDays, onPhoto, bmi }: Props) {
  // Details show while a finger is on the chart or a mouse hovers (22), and stay after a tap until you tap away (24).
  const { details, box, handlers } = usePinnedDetails(`${points[0]?.date}|${points.length}`);
  const hatch = `${useId().replace(/:/g, '')}fc`;
  const rows: Row[] = points.map((p) => ({ t: fromDayKey(p.date).getTime(), date: p.date, value: p.value }));
  const style = trend?.style;
  // On 7 days the curve is fitted on the last 30 days (workflow 37), so it has a steady shape and pace.
  const curve = trend && style ? curveFit(trend.fitPoints ?? points, style.bw) : null;
  const todayMs = fromDayKey(dayKeyOf(new Date())).getTime();
  // BMI colours need at least 2 points and believable BMIs (a typing slip leaves the plain line).
  const bmiOn = bmiColoursOn(rows.map((r) => r.value), bmi?.toBmi);
  const firstT = rows[0].t, lastT = rows[rows.length - 1].t;
  const startLevel = curve ? curve.at(firstT) : undefined;
  // Curve, stems and the lost patch on every weigh-in row (boundary rows too, so the patch has no gaps).
  const weighRows: Row[] = (bmiOn ? bmiRows(rows, bmi!.toBmi, bmi!.valueAt) : rows).map((r) => {
    if (!curve || startLevel === undefined) return r;
    const c = curve.at(r.t);
    const out: Row = { ...r, curve: c, stem: [Math.max(0, r.value - c), Math.max(0, c - r.value)], patch: [Math.min(c, startLevel), Math.max(c, startLevel)] };
    if (r.t === lastT) out.guess = c; // the dotted guess starts at the last weigh-in
    return out;
  });
  // The guess: from today, along the curve's end slope. Inside 3 weeks of history it also gets a faint band.
  const short = !!curve && curve.spanDays < SHORT_HISTORY_DAYS;
  const horizon = curve && style ? lookAheadDays(curve, style.horizonDays) : 0;
  // A very steep early pace gets no dotted guess, matching the dated text (workflow 37).
  const guessRows: Row[] = curve && trend?.forecast && !steep(curve, unit)
    ? (short
      ? forecastBand(curve, todayMs, trend.minHalf, horizon).map((b) => ({ t: b.t, date: '', value: undefined, guess: b.mid, band: [b.lo, b.hi] }) as unknown as Row)
      : Array.from({ length: horizon + 1 }, (_, k) => ({ t: todayMs + k * DAY, date: '', guess: curve.at(todayMs + k * DAY) }) as unknown as Row))
    : [];
  const guessEnd = guessRows.length ? guessRows[guessRows.length - 1].t : undefined;
  // The scale fits the weigh-ins and the guess's end (workflow 39); the band may run off the edge rather than squash them.
  const data = rows.map((r) => r.value).concat(guessRows.length ? [guessRows[guessRows.length - 1].guess!] : []);
  const goalNear = goal !== undefined && goal >= Math.min(...data) - goalNearWithin;
  const values = goalNear ? data.concat(goal) : data;
  const step = niceStep(Math.max(...values) - Math.min(...values) + 2, !!style?.week);
  const lo = Math.floor((Math.min(...values) - step / 5) / step) * step;
  const hi = Math.ceil((Math.max(...values) + step / 5) / step) * step;
  const ticks = Array.from({ length: Math.round((hi - lo) / step) + 1 }, (_, i) => +(lo + i * step).toFixed(1));
  const single = rows.length === 1;
  const domain: [number, number] = window
    ? [fromDayKey(window[0]).getTime(), fromDayKey(window[1]).getTime()]
    : single ? [rows[0].t - 3 * DAY, rows[0].t + 3 * DAY] : [rows[0].t, rows[rows.length - 1].t];
  if (guessEnd !== undefined) domain[1] = guessEnd; // room for the look ahead
  if (window && !single) domain[0] = Math.max(domain[0], rows[0].t); // start at the first weigh-in in range (workflow 39)
  const marks = placeDoseMarks(doseMarks, domain[0], domain[1]);
  // Visible dose changes also appear in the tap details of the first point on or after them.
  const notes = doseNotesByPoint(rows.map((r) => r.date), marks);
  for (const r of rows) {
    const n = notes.get(r.date);
    if (n) r.dose = n.join('; ');
  }
  const latest = rows[rows.length - 1];
  const chartRows: Row[] = [...weighRows, ...guessRows];
  const latestBmi = bmiOn ? bmi!.toBmi(latest.value) : undefined;
  const catsShown = bmiOn ? BMI_CATS.filter((c) => rows.some((r) => bmiCat(bmi!.toBmi(r.value)) === c.id)) : [];
  // Classes 2 and 3 share a colour, so they share one key entry ("Obesity, class 2 and above"); keep whichever is shown first.
  const keyEntries = catsShown.filter((c) => c.id !== 'ob3' || !catsShown.some((d) => d.id === 'ob2')).map((c) => ({ colour: c.colour, label: c.id === 'ob2' || c.id === 'ob3' ? 'Obesity, class 2 and above' : c.label }));
  const bmiLines = bmiOn ? [25, 30].map((b) => ({ b, y: round1(bmi!.valueAt(b)) })) : [];
  const pace = paceText(curve, unit);
  // The lost (or gained) amount over the range, written on the patch.
  const change = curve && startLevel !== undefined ? curve.at(lastT) - startLevel : 0;
  const falling = change <= -0.05;
  const word = style?.week ? 'this week' : `in ${Math.round((lastT - firstT) / DAY)} days`;
  const patchText = !curve ? null : Math.abs(change) < 0.05 ? `flat ${word}` : `${falling ? '−' : '+'}${Math.abs(change).toFixed(1)} ${unit} ${word}`;
  const columns: number[] = [];
  if (trend && style) {
    const colStep = columnStep(domain[1] - domain[0], style.week) * DAY;
    const clear = (domain[1] - domain[0]) * 0.12;
    const doseLabelled = marks.filter((m) => m.showLabel).map((m) => m.t);
    // A dose label runs about a third of the chart to its right, so columns in that stretch are left unlabelled.
    const clashes = (t: number) => doseLabelled.some((d) => t >= d - clear && t <= d + (domain[1] - domain[0]) * 0.33);
    // Step by calendar day, so daylight-saving changes do not push a column onto the day before.
    const stepDays = colStep / DAY;
    for (let i = 0; ; i++) {
      const d = new Date(todayMs); d.setDate(d.getDate() - i * stepDays);
      const t = d.getTime();
      if (t < domain[0]) break;
      if (t <= domain[1] && !clashes(t)) columns.push(t);
    }
  }
  const monthSpan = [fmtMonth(domain[0]), fmtMonth(domain[1])];
  const monthText = monthSpan[0] === monthSpan[1] ? monthSpan[0] : `${monthSpan[0]} – ${monthSpan[1]}`;

  return (
    <figure>
      {bmiOn && (
        <div className="mb-1 flex flex-wrap gap-x-4 gap-y-1 text-[14px] text-pencil">
          {keyEntries.map((k) => <LegendItem key={k.label} label={k.label}><svg width="18" height="10" aria-hidden><line x1="0" y1="5" x2="18" y2="5" stroke={k.colour} strokeWidth="3" strokeLinecap="round" /></svg></LegendItem>)}
        </div>
      )}
      {trend && (
        <div className="flex items-baseline justify-between gap-3 font-script text-[17px] leading-none">
          <span className="text-pencil">{monthText}</span>
          {patchText && <span style={{ color: falling ? 'var(--color-sage-text)' : PEN }}>{patchText}</span>}
        </div>
      )}
      <div
        ref={box}
        className="h-[var(--chart-h,224px)] touch-pan-y select-none [-webkit-touch-callout:none]" /* Body grows it on scroll (workflows 60, 62) */
        {...handlers}
        role="img"
        aria-label={`${seriesLabel} graph: ${rows.length} days. Latest ${latest.value} ${unit}.${pace ? ` A curved trend line through your weigh-ins, ${pace.replace('trend about', 'about')}.` : ''}${patchText ? ` ${patchText}.` : ''}${guessRows.length ? ` It carries on as a dotted guess for ${horizon} days, if this pace continued.` : ''}${marks.length ? ` Dose changes: ${marks.map((m) => `${m.label} on ${fmtDay(m.t)}`).join(', ')}.` : ''}${latestBmi !== undefined ? ` Latest BMI ${round1(latestBmi).toFixed(1)}, ${bmiCategory(latestBmi)}.` : ''}`}
      >
        {/* Drawn at --chart-drawn and stretched to the frame with a GPU transform while scrolling, so the SVG is not redrawn every frame (workflow 62). contain:paint clips to it on purpose: the tooltip stays inside the chart. */}
        <div className="h-[var(--chart-drawn,var(--chart-h,224px))] origin-top [transform:scaleY(var(--chart-scale,1))] [contain:paint] [will-change:var(--chart-will,auto)]">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartRows} margin={{ top: 30, right: 22, bottom: 0, left: -12 }}>
            <XAxis dataKey="t" type="number" scale="time" domain={domain} tick={false} axisLine={{ stroke: PEN, strokeWidth: 1.4 }} tickLine={false} />
            <YAxis domain={[lo, hi]} allowDataOverflow ticks={ticks} tick={{ fill: AXIS_TEXT, fontSize: 13 }} axisLine={{ stroke: PEN, strokeWidth: 1.4 }} tickLine={{ stroke: PEN }} tickSize={4} width={style?.week ? 54 : 44} />
            {columns.map((t) => (
              <ReferenceLine key={`c${t}`} x={t} stroke={COLUMN} strokeWidth={1} label={{ value: style?.week ? fmtDayNum(t) : fmtDay(t), position: 'top', fill: AXIS_TEXT, fontSize: 13 }} />
            ))}
            {goalNear && <ReferenceLine y={goal} stroke={AXIS_TEXT} strokeDasharray="4 3" strokeWidth={1.5} label={{ value: 'goal', position: 'insideBottomLeft', fill: AXIS_TEXT, fontSize: 14 }} />}
            {bmiLines.filter((l) => l.y >= lo && l.y <= hi).map((l) => (
              <ReferenceLine key={l.b} y={l.y} stroke={AXIS_TEXT} strokeDasharray="1 3" strokeWidth={1} label={{ value: `BMI ${l.b}`, position: 'insideTopRight', fill: AXIS_TEXT, fontSize: 10 }} />
            ))}
            {marks.map((m) => (
              <ReferenceLine
                key={m.date + m.label}
                x={m.t}
                stroke={DOSE}
                strokeOpacity={0.55}
                strokeDasharray="2 3"
                strokeWidth={1}
                label={m.showLabel ? <DoseLabel text={m.label} nearRight={(m.t - domain[0]) / (domain[1] - domain[0] || 1) > 0.75} /> : undefined}
              />
            ))}
            <Tooltip active={details ? undefined : false} content={<ChartTooltip unit={unit} seriesLabel={pointLabel ?? seriesLabel} toBmi={bmiOn ? bmi!.toBmi : undefined} weighIns={rows} />} cursor={details ? { stroke: AXIS_TEXT, strokeWidth: 1 } : false} />
            <defs>
              <pattern id={`${hatch}b`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0 V6" stroke={TREND} strokeWidth="1" opacity=".25" /></pattern>
              <pattern id={`${hatch}s`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0 V6" stroke={SAGE} strokeWidth="1.4" opacity=".25" /></pattern>
              <pattern id={`${hatch}g`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0 V6" stroke={AXIS_TEXT} strokeWidth="1" opacity=".2" /></pattern>
            </defs>
            {curve && <Area dataKey="patch" type="monotone" stroke={falling ? SAGE : AXIS_TEXT} strokeOpacity={0.3} strokeWidth={0.8} fill={`url(#${hatch}${falling ? 's' : 'g'})`} isAnimationActive={false} activeDot={false} connectNulls={false} />}
            {short && guessRows.length > 0 && <Area dataKey="band" stroke={TREND} strokeOpacity={0.2} strokeWidth={0.8} fill={`url(#${hatch}b)`} fillOpacity={1} isAnimationActive={false} activeDot={false} connectNulls={false} />}
            {curve && <Line dataKey="value" stroke="none" dot={false} activeDot={false} isAnimationActive={false} legendType="none" tooltipType="none"><ErrorBar dataKey="stem" direction="y" width={0} stroke={PEN} strokeOpacity={0.3} strokeWidth={1} /></Line>}
            {guessRows.length > 0 && <Line dataKey="guess" stroke={TREND} strokeWidth={2} strokeDasharray="7 5" dot={false} activeDot={false} isAnimationActive={false} connectNulls />}
            {bmiOn && BMI_CATS.filter((c) => chartRows.some((r) => r[c.id] !== undefined)).map((c) => (
              <Line
                key={c.id}
                dataKey={c.id}
                stroke={c.colour}
                strokeOpacity={0.45}
                strokeWidth={1}
                connectNulls={false}
                dot={(p: { cx?: number; cy?: number; payload?: Row; index?: number }) => (p.payload?.cross || p.payload?.cat !== c.id ? <g key={`${c.id}-${p.index}`} /> : <ValueDot key={`${c.id}-${p.payload?.date}`} cx={p.cx} cy={p.cy} date={p.payload?.date} photoDays={photoDays} onPhoto={onPhoto} colour={c.colour} />)}
                activeDot={(p: { cx?: number; cy?: number; payload?: Row; index?: number }) => (!details || p.payload?.cross || p.payload?.cat !== c.id || p.cx === undefined ? <g key={`a-${c.id}-${p.index}`} /> : <circle key={`a-${c.id}`} cx={p.cx} cy={p.cy} r={6} fill={c.colour} stroke="#fffaf5" strokeWidth={2} />)}
                isAnimationActive={false}
              />
            ))}
            {!bmiOn && <Line
              dataKey="value"
              stroke={VALUE}
              strokeOpacity={0.45}
              strokeWidth={1}
              dot={(p: { cx?: number; cy?: number; payload?: Row; index?: number }) => <ValueDot key={p.payload?.date} cx={p.cx} cy={p.cy} date={p.payload?.date} photoDays={photoDays} onPhoto={onPhoto} />}
              activeDot={details ? { r: 6, fill: VALUE, stroke: '#fffaf5', strokeWidth: 2 } : false}
              isAnimationActive={false}
            />}
            {curve && <Line dataKey="curve" type="monotone" stroke={TREND_STRONG} strokeWidth={2.8} dot={false} activeDot={false} isAnimationActive={false} connectNulls />}
            {style?.week && (
              <Customized
                component={
                  <WeekNumbers
                    rows={rows}
                    curveAt={curve ? (t) => curve.at(t) : undefined}
                    guess={guessRows.map((r) => ({ t: r.t, v: r.guess! }))}
                    photoDates={photoDays}
                    lines={{ x: marks.map((m) => m.t), y: goalNear ? [goal!] : [] }}
                  />
                }
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
        </div>
      </div>
      {/* One short line under the chart (owner: less text); the full explanation is in the "?" key. */}
      {(() => {
        const notes = [
          guessRows.length > 0 && `Dotted = a guess if this pace continued${short && curve ? ` (${curve.spanDays} days of weigh-ins)` : ''}`,
          goal !== undefined && !goalNear && `goal ${goal} ${unit} is below the chart`,
          bmiOn && BMI_NOTE,
        ].filter(Boolean);
        return notes.length ? <figcaption className="mt-1 text-[14px] leading-snug text-pencil">{(([t]) => t.charAt(0).toUpperCase() + t.slice(1))([notes.join(' · ')])}.</figcaption> : null;
      })()}
    </figure>
  );
}

const fmtMonth = (t: number) => new Date(t).toLocaleDateString('en-US', { month: 'short' });

/** Data point; on days with a photo, a camera badge above it opens the photo (44px tap area). */
function ValueDot({ cx, cy, date, photoDays, onPhoto, colour = VALUE }: { cx?: number; cy?: number; date?: string; photoDays?: Map<string, number>; onPhoto?: (id: number, date: string) => void; colour?: string }) {
  if (cx === undefined || cy === undefined) return null;
  const photoId = date ? photoDays?.get(date) : undefined;
  return (
    <g>
      <circle cx={cx} cy={cy} r={2.6} fill={colour} fillOpacity={0.6} />
      {photoId !== undefined && date && (
        <g
          className="cursor-pointer"
          onClick={() => onPhoto?.(photoId, date)}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onPhoto?.(photoId, date))}
          role="button"
          tabIndex={0}
          aria-label="Open progress photo"
        >
          <circle cx={cx} cy={cy - BADGE_UP} r={22} fill="transparent" />
          <circle cx={cx} cy={cy - BADGE_UP} r={BADGE_R} fill="#fffaf5" stroke={VALUE} strokeWidth={1.5} />
          <path transform={`translate(${cx - 6} ${cy - BADGE_UP - 6}) scale(0.5)`} d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z M12 10a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7" fill="none" stroke={VALUE} strokeWidth={2.4} />
        </g>
      )}
    </g>
  );
}

type Scale = (v: number) => number;
type ChartLayout = { xAxisMap?: Record<string, { scale: Scale }>; yAxisMap?: Record<string, { scale: Scale }>; offset?: { left: number; top: number; width: number; height: number } };

/**
 * 7-day view (workflow 48): the weight is written beside the first and last weigh-in only, each in the emptiest nearby
 * spot, clear of the dots and their line, the curve, the dotted guess, photo badges, dose and goal lines.
 */
function WeekNumbers({ rows, curveAt, guess, photoDates, lines, ...layout }: ChartLayout & { rows: Row[]; curveAt?: (t: number) => number; guess: { t: number; v: number }[]; photoDates?: Map<string, number>; lines: { x: number[]; y: number[] } }) {
  // Recharts passes its layout in when it draws this layer; the chart has one x and one y axis.
  const xs = layout.xAxisMap && Object.values(layout.xAxisMap)[0]?.scale;
  const ys = layout.yAxisMap && Object.values(layout.yAxisMap)[0]?.scale;
  const o = layout.offset;
  if (!xs || !ys || !o) return null;
  const plot = { left: o.left, top: o.top, right: o.left + o.width, bottom: o.top + o.height };
  const at = (t: number, v: number): Pt => ({ x: xs(t), y: ys(v) });
  const dots = rows.map((r) => at(r.t, r.value));
  const taken: Pt[] = [...sampleLine(dots), ...sampleLine(guess.map((g) => at(g.t, g.v)))];
  if (curveAt && rows.length > 1) {
    const [a, b] = [rows[0].t, rows[rows.length - 1].t];
    taken.push(...sampleLine(Array.from({ length: 21 }, (_, i) => a + ((b - a) * i) / 20).map((t) => at(t, curveAt(t)))));
  }
  for (const [i, r] of rows.entries()) if (photoDates?.has(r.date)) for (let k = 0; k < 12; k++) taken.push({ x: dots[i].x + BADGE_R * Math.cos(k * Math.PI / 6), y: dots[i].y - BADGE_UP + BADGE_R * Math.sin(k * Math.PI / 6) });
  for (const t of lines.x) taken.push(...sampleLine([{ x: xs(t), y: plot.top }, { x: xs(t), y: plot.bottom }]));
  for (const v of lines.y) taken.push(...sampleLine([{ x: plot.left, y: ys(v) }, { x: plot.right, y: ys(v) }]));
  const ends = endIndexes(rows.map((r) => r.t)).map((i) => ({ ...dots[i], text: rows[i].value.toFixed(1) }));
  return (
    <g aria-hidden>
      {placeLabels(ends, taken, plot).map((l, i) => <text key={i} x={l.x} y={l.y} textAnchor={l.anchor} fontSize={13} fill={PEN}>{ends[i].text}</text>)}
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

function LegendItem({ label, children }: { label: string; children: React.ReactNode }) {
  return <span className="inline-flex items-center gap-1.5">{children}{label}</span>;
}

function ChartTooltip({ active, payload, unit, seriesLabel, toBmi, weighIns }: TooltipProps<number, string> & { unit: string; seriesLabel: string; toBmi?: (v: number) => number; weighIns: Row[] }) {
  if (!active || !payload?.length) return null;
  let row = payload[0].payload as Row;
  if ((row as Partial<Row>).value === undefined) return null; // a guess point, not a weigh-in
  // A boundary point isn't a weigh-in: show the nearest weigh-in instead.
  if (row.cross) row = weighIns.reduce((best, r) => (Math.abs(r.t - row.t) < Math.abs(best.t - row.t) ? r : best), weighIns[0]);
  const b = toBmi?.(row.value);
  return (
    <div className="hand-box bg-paper px-3 py-2 text-[15px] text-pen">
      <p className="mb-1 font-semibold">{fmtDay(row.t)}</p>
      <p>{seriesLabel}: {row.value} {unit}</p>
      {b !== undefined && <p>BMI {round1(b).toFixed(1)} · {bmiCategory(b)}</p>}
      {row.dose && <p className="mt-1 text-muted">Dose changed: {row.dose}</p>}
    </div>
  );
}

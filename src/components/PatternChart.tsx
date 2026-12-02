import { useId } from 'react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis, type TooltipProps } from 'recharts';
import type { DayBucket } from '../lib/symptoms';

// Drawn in pen (workflow 30): hatched ink-blue bars with the number written on top; the shot day reads "shot".
const BAR = '#2f4f6f'; // ink blue
const PEN = '#4d4740';
const AXIS_TEXT = '#776c5e';

/** Average severity (0–5) by days after an injection, with the number of entries per day. */
export default function PatternChart({ buckets, label }: { buckets: DayBucket[]; label: string }) {
  const hatch = `${useId().replace(/:/g, '')}hatch`;
  const rows = buckets.map((b) => ({ ...b, name: `Day ${b.day}`, value: b.average ?? 0 }));
  const summary = buckets.filter((b) => b.count).map((b) => `day ${b.day}: ${b.average} from ${b.count}`).join('; ');
  return (
    <div className="h-48" role="img" aria-label={`${label} by days after injection. ${summary || 'No entries yet.'}`}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} margin={{ top: 24, right: 4, bottom: 0, left: 4 }}>
          <defs>
            <pattern id={hatch} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="6" height="6" fill="#fffdf8" />
              <path d="M0 0 V6" stroke={BAR} strokeWidth="1.8" />
            </pattern>
          </defs>
          <XAxis dataKey="day" tickFormatter={(d) => (d === 0 ? 'shot' : String(d))} tick={{ fill: AXIS_TEXT, fontSize: 14 }} axisLine={{ stroke: PEN, strokeWidth: 1.4 }} tickLine={false} />
          <YAxis domain={[0, 5]} hide />
          <Tooltip content={<Tip />} cursor={{ fill: 'rgb(47 79 111 / 0.08)' }} />
          <Bar
            dataKey="value"
            fill={`url(#${hatch})`}
            stroke={BAR}
            strokeWidth={1.6}
            maxBarSize={28}
            isAnimationActive={false}
            label={{ position: 'top', fill: PEN, fontSize: 17, fontWeight: 700, formatter: (v: number) => (v ? v : '') }}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function Tip({ active, payload }: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null;
  const b = payload[0].payload as DayBucket & { name: string };
  return (
    <div className="hand-box bg-paper px-3 py-2 text-[15px] text-pen">
      <p className="font-semibold">{b.day === 0 ? 'Injection day' : `${b.day} day${b.day === 1 ? '' : 's'} after`}</p>
      <p>{b.count ? `Average ${b.average} of 5 · ${b.count} ${b.count === 1 ? 'entry' : 'entries'}` : 'No entries'}</p>
    </div>
  );
}

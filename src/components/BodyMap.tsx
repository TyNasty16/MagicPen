import { useId, useState } from 'react';
import type { Site } from '../db/db';
import { daysBetween } from '../lib/dates';
import { areaOf, BEFORE_EVERY_INJECTION, GUIDE_SOURCE, OZEMPIC_GUIDE, OZEMPIC_GUIDE_SOURCE, SITE_GUIDE } from '../lib/injectionGuide';
import type { DrugId } from '../lib/drugs';
import { siteLabel } from '../lib/injections';
import { BODY_PATH, ZONES } from './bodyFigure';
import { wobble } from './journal';

// Journal look (workflow 28): pen outline on paper, colour a little outside the lines. States differ by pattern, not only
// colour: used recently = rust hatching, rested = a light sage wash, suggested = dashed ring, chosen = filled with a double ring.
const PEN = '#4d4740';
const PENCIL = '#776c5e';
const PAPER = '#fffdf8';
const SKIN = '#f3e9da';
const RUST = '#9a3f27';
const BLUE = '#2f4f6f';
const RESTED = { fill: '#d9e3c9', stroke: '#6f8a5a' };
const RECENT_DAYS = 14;

// Buttons mirror the figures: front (person's right on the left), then back (person's left on the left).
const GRID_ORDER: Site[] = ['abdomen-right', 'abdomen-left', 'thigh-right', 'thigh-left', 'arm-left', 'arm-right'];

interface Props {
  value: Site;
  suggested: Site;
  lastUsed: Map<Site, string>; // ISO datetime of each site's latest use
  onChange: (s: Site) => void;
  now?: Date;
}

export default function BodyMap({ value, suggested, lastUsed, onChange, now = new Date(), drug = 'wegovy' }: Props & { drug?: DrugId }) {
  const recent = (s: Site) => {
    const t = lastUsed.get(s);
    return t !== undefined && daysBetween(new Date(t), now) < RECENT_DAYS;
  };

  const uid = useId().replace(/:/g, '');
  const figure = (view: 'front' | 'back', x0: number) => (
    <g transform={`translate(${x0} 0)`}>
      <g filter={wobble}>
        <g transform="translate(1.8 -1.4)" fill={SKIN} opacity=".75">
          <path d={BODY_PATH} />
          <ellipse cx="100" cy="27" rx="18" ry="22" />
        </g>
        <path d={BODY_PATH} fill={PAPER} fillOpacity=".55" stroke={PEN} strokeWidth="1.6" strokeLinejoin="round" />
        <ellipse cx="100" cy="27" rx="18" ry="22" fill={PAPER} fillOpacity=".55" stroke={PEN} strokeWidth="1.6" />
        {view === 'front' ? (
          <path d="M98.5 175 q1.5 3 3 0" stroke={PENCIL} strokeWidth="1.3" fill="none" strokeLinecap="round" />
        ) : (
          <g fill="none" strokeWidth="1.1" stroke={PENCIL} strokeLinecap="round" opacity=".7">
            <path d="M100 74 V200 M100 214 V238" strokeDasharray="5 4" />
            <path d="M84 92 q-8 18 2 34 M116 92 q8 18 -2 34" />
          </g>
        )}
      </g>
      {(Object.keys(ZONES) as Site[])
        .filter((s) => ZONES[s].view === view)
        .map((s) => {
          const [cx, cy, rx, ry, rot] = ZONES[s].g;
          const t = `rotate(${rot} ${cx} ${cy})`;
          return (
            <g key={s} onClick={() => onChange(s)} className="cursor-pointer">
              <ellipse transform={t} cx={cx} cy={cy} rx={rx + 10} ry={ry + 10} fill="transparent" />
              {s === value ? (
                <>
                  <ellipse transform={t} cx={cx} cy={cy} rx={rx + 5} ry={ry + 5} fill="none" stroke={RUST} strokeWidth="1.4" />
                  <ellipse transform={t} cx={cx} cy={cy} rx={rx} ry={ry} fill={RUST} stroke={PEN} strokeWidth="1.4" />
                </>
              ) : recent(s) ? (
                <ellipse transform={t} cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#${uid}hatch)`} stroke={RUST} strokeWidth="1.3" />
              ) : (
                <ellipse transform={t} cx={cx} cy={cy} rx={rx} ry={ry} fill={RESTED.fill} fillOpacity=".9" stroke={RESTED.stroke} strokeWidth="1.2" />
              )}
              {s === suggested && (
                <ellipse transform={t} cx={cx} cy={cy} rx={rx + 8} ry={ry + 8} fill="none" stroke={BLUE} strokeWidth="1.6" strokeDasharray="4 3" />
              )}
            </g>
          );
        })}
    </g>
  );

  const label = 'text-[13px] fill-pencil';
  return (
    <div>
      <svg viewBox="10 0 400 416" className="w-full" aria-hidden>
        <defs>
          <pattern id={`${uid}hatch`} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="5" height="5" fill={PAPER} />
            <path d="M0 0 V5" stroke={RUST} strokeWidth="1.6" />
          </pattern>
        </defs>
        {figure('front', 0)}
        {figure('back', 210)}
        <text x="22" y="250" textAnchor="middle" className={label}>Right</text>
        <text x="178" y="250" textAnchor="middle" className={label}>Left</text>
        <text x="232" y="250" textAnchor="middle" className={label}>Left</text>
        <text x="388" y="250" textAnchor="middle" className={label}>Right</text>
        <text x="100" y="410" textAnchor="middle" className="fill-pencil text-[13px] tracking-[0.1em]">FRONT</text>
        <text x="310" y="410" textAnchor="middle" className="fill-pencil text-[13px] tracking-[0.1em]">BACK</text>
      </svg>
      <div className="mt-1 flex flex-wrap justify-center gap-x-4 text-[15px] text-pencil">
        <span className="inline-flex items-center gap-1.5"><svg width="14" height="12" viewBox="0 0 14 12" aria-hidden><ellipse cx="7" cy="6" rx="6" ry="5" fill={`url(#${uid}hatch)`} stroke={RUST} strokeWidth="1.2" /></svg>Used recently</span>
        <span className="inline-flex items-center gap-1.5"><svg width="14" height="12" viewBox="0 0 14 12" aria-hidden><ellipse cx="7" cy="6" rx="6" ry="5" fill={RESTED.fill} stroke={RESTED.stroke} strokeWidth="1.2" /></svg>Rested</span>
        <span className="inline-flex items-center gap-1.5"><svg width="14" height="12" viewBox="0 0 14 12" aria-hidden><ellipse cx="7" cy="6" rx="6" ry="5" fill="none" stroke={BLUE} strokeWidth="1.4" strokeDasharray="3 2" /></svg>Suggested</span>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-1.5" role="group" aria-label="Injection site">
        {GRID_ORDER.map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === value}
            onClick={() => onChange(id)}
            className={`min-h-11 rounded-xl border px-2 text-sm transition ${id === value ? 'border-pen bg-tape-butter font-bold text-pen' : 'border-[#c9bfae] bg-[#fffdf8]'}`}
          >
            {siteLabel(id)}
            {id === suggested && <span className={id === value ? '' : 'text-muted'}> · Suggested</span>}
          </button>
        ))}
      </div>
      <InjectionGuide site={value} drug={drug} />
    </div>
  );
}

function InjectionGuide({ site, drug }: { site: Site; drug: DrugId }) {
  const [open, setOpen] = useState(false);
  const guide = SITE_GUIDE[areaOf(site)];
  // Ozempic: only its Medication Guide's own lines (the Wegovy per-area tips and pen steps are not used).
  if (drug === 'ozempic') {
    return (
      <section className="mt-3 hand-box bg-[#fffdf8] p-3.5" aria-label="How to inject">
        <h3 className="mb-2 flex items-center gap-2 font-script text-2xl font-bold">
          <span className="grid size-6 place-items-center rounded-full border-[1.5px] border-ink-blue text-sm text-ink-blue" aria-hidden>i</span>
          How to inject
        </h3>
        <ul className="list-disc space-y-1 pl-5 text-sm leading-relaxed">
          {OZEMPIC_GUIDE.map((t) => <li key={t}>{t}</li>)}
        </ul>
        <p className="mt-2 text-[11px] text-muted">{OZEMPIC_GUIDE_SOURCE}</p>
      </section>
    );
  }
  return (
    <section className="mt-3 hand-box bg-[#fffdf8] p-3.5" aria-label="How to inject here">
      <h3 className="mb-2 flex items-center gap-2 font-script text-2xl font-bold">
        <span className="grid size-6 place-items-center rounded-full border-[1.5px] border-ink-blue text-sm text-ink-blue" aria-hidden>i</span>
        How to inject: {guide.title}
      </h3>
      <ul className="list-disc space-y-1 pl-5 text-sm leading-relaxed">
        {guide.tips.map((t) => <li key={t}>{t}</li>)}
      </ul>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="mt-2.5 flex min-h-11 w-full items-center justify-between border-t border-line pt-2 text-sm font-semibold">
        Before every injection ({BEFORE_EVERY_INJECTION.length} steps)
        <span aria-hidden className={`transition ${open ? 'rotate-90' : ''}`}>›</span>
      </button>
      {open && (
        <ol className="list-decimal space-y-1 pl-5 text-sm leading-relaxed">
          {BEFORE_EVERY_INJECTION.map((t) => <li key={t}>{t}</li>)}
        </ol>
      )}
      <p className="mt-2 text-[11px] text-muted">{GUIDE_SOURCE}</p>
    </section>
  );
}

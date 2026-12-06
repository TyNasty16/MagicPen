// Workflow 48: on the 7-day weight graph only the first and last weigh-in get a number, and each number goes in the
// emptiest nearby spot (owner, 6 Dec 2026). Pure geometry, in the chart's pixel space, so it can be tested on its own.

export type Pt = { x: number; y: number };
export type Rect = { left: number; top: number; right: number; bottom: number };
export type Placed = { x: number; y: number; anchor: 'start' | 'end'; box: Rect };

const DAY = 864e5;
/** Which weigh-ins (by index) get a number: first and last; only the last when they are under 3 days apart. */
export function endIndexes(times: number[]): number[] {
  const n = times.length;
  if (n === 0) return [];
  if (n === 1 || times[n - 1] - times[0] < 3 * DAY) return [n - 1];
  return [0, n - 1];
}

/** Rough size of a number in the chart's 13px handwriting: about 7 px a character, 13 px tall. */
const CHAR_W = 7.2;
const H = 13;
const GAP = 7;
/** Marks this close to the number's own dot are the same for every spot, so they are left out of the comparison. */
const NEAR = 8;

/** Spots tried around a dot, in order of preference on a tie: above first, then below, then level. */
const SPOTS: { dx: number; dy: number; anchor: 'start' | 'end' }[] = [
  { dx: GAP, dy: -GAP, anchor: 'start' }, // above right
  { dx: -GAP, dy: -GAP, anchor: 'end' }, // above left
  { dx: GAP, dy: GAP + H, anchor: 'start' }, // below right
  { dx: -GAP, dy: GAP + H, anchor: 'end' }, // below left
  { dx: GAP + 3, dy: H / 2 - 1, anchor: 'start' }, // right
  { dx: -GAP - 3, dy: H / 2 - 1, anchor: 'end' }, // left
];

function boxAt(x: number, y: number, anchor: 'start' | 'end', width: number): Rect {
  const left = anchor === 'start' ? x : x - width;
  return { left, right: left + width, top: y - H + 2, bottom: y + 2 };
}

const distToRect = (p: Pt, r: Rect) => Math.hypot(Math.max(r.left - p.x, 0, p.x - r.right), Math.max(r.top - p.y, 0, p.y - r.bottom));
const rectGap = (a: Rect, b: Rect) => Math.hypot(Math.max(a.left - b.right, 0, b.left - a.right), Math.max(a.top - b.bottom, 0, b.top - a.bottom));

/** Points every few pixels along a polyline, so lines (not just their corners) count as taken space. */
export function sampleLine(pts: Pt[], every = 3): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < pts.length; i++) {
    out.push(pts[i]);
    const next = pts[i + 1];
    if (!next) break;
    const steps = Math.floor(Math.hypot(next.x - pts[i].x, next.y - pts[i].y) / every);
    for (let k = 1; k < steps; k++) out.push({ x: pts[i].x + ((next.x - pts[i].x) * k) / steps, y: pts[i].y + ((next.y - pts[i].y) * k) / steps });
  }
  return out;
}

/**
 * Place each number at the spot around its dot with the most clearance from everything else drawn (`taken`) and from
 * the plot's edges. Numbers placed earlier count as taken.
 */
export function placeLabels(ends: { x: number; y: number; text: string }[], taken: Pt[], plot: Rect): Placed[] {
  const placed: Placed[] = [];
  for (const e of ends) {
    const width = e.text.length * CHAR_W;
    let best: { p: Placed; score: number } | undefined;
    for (const s of SPOTS) {
      const x = e.x + s.dx, y = e.y + s.dy;
      const box = boxAt(x, y, s.anchor, width);
      // Room to the plot's edges counts too, so a spot that would leave the plot scores below any spot inside it.
      let score = Math.min(box.left - plot.left - 2, plot.right - box.right, box.top - plot.top, plot.bottom - box.bottom - 2);
      for (const p of taken) if (Math.hypot(p.x - e.x, p.y - e.y) > NEAR) score = Math.min(score, distToRect(p, box));
      for (const o of placed) score = Math.min(score, rectGap(o.box, box));
      // Small differences do not move a number off the preferred side.
      if (!best || score > best.score + 1) best = { p: { x, y, anchor: s.anchor, box }, score };
    }
    placed.push(best!.p);
  }
  return placed;
}

// Body's growing chart (workflow 60): how tall the weight chart is for a scroll position. Pure maths; the sticky
// block in GrowTrack does the pinning.

export const CHART_BASE = 224; // the chart's normal height (was Tailwind h-56)
export const GROW_STEP = 1; // whole pixels: the chart is stretched, not redrawn, while you scroll (workflow 62; was 8 px)

/** The tallest the chart may grow: double, or less where the pinned block would not fit above the tab bar. */
export function growCap(base: number, room: number): number {
  return Math.max(base, Math.min(2 * base, Math.floor(room)));
}

/**
 * The chart height after scrolling `scrolled` px past the point where the block pins: from `base` up to `max` over
 * `growPx` of scroll, in GROW_STEP steps, held at `max` after that. Scrolling back gives the same heights in reverse.
 */
export function grownHeight(scrolled: number, base: number, max: number, growPx: number): number {
  if (max <= base || growPx <= 0) return base;
  const progress = Math.min(1, Math.max(0, scrolled / growPx));
  if (progress === 1) return max;
  const h = base + Math.round(((max - base) * progress) / GROW_STEP) * GROW_STEP;
  return Math.min(max, h);
}

/**
 * The scroll track's height: the block at full growth, plus the scroll it takes to grow (`growPx`) and to hold
 * (`holdPx`). `blockBase` is the block's height with the chart at `base`. Undefined when there is no room to grow.
 */
export function trackHeight(blockBase: number, base: number, max: number, growPx: number, holdPx: number): number | undefined {
  return max > base ? Math.round(blockBase + (max - base) + growPx + holdPx) : undefined;
}

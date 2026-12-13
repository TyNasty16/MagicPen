import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { reducedMotion } from './confetti';
import { CHART_BASE, growCap, grownHeight, trackHeight } from '../lib/growProgress';

const GROW_PX = CHART_BASE; // scroll distance over which the chart grows (about one chart height)
const HOLD_SHARE = 0.5; // then it stays pinned at full size for about half a screen (owner, 13 Dec)
const SETTLE_MS = 120; // redraw at true size this long after scrolling stops (workflow 62)
const PIN_TOP = 'calc(env(safe-area-inset-top) + 8px)';

/**
 * Body's Trend block on a scroll track (workflow 60): the block pins at the top of the screen, the weight chart inside
 * grows smoothly to double (capped so the block fits above the tab bar), holds for about half a screen, then scrolls
 * away and the calendar follows. The chart reads its height from the `--chart-h` CSS variable set here, so scrolling
 * never re-renders the chart's React tree. Off (plain scrolling) with Reduce Motion, or when `enabled` is false (no
 * chart). `watch` re-measures when the block's content changes (range, data).
 */
export default function GrowTrack({ children, watch, enabled }: { children: ReactNode; watch: string; enabled: boolean }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [trackH, setTrackH] = useState<number>();
  const [still] = useState(reducedMotion);
  const on = enabled && !still;

  useLayoutEffect(() => {
    const o = outer.current, el = inner.current;
    if (!o || !el || !on) { setTrackH(undefined); return; }
    let shown = parseFloat(el.style.getPropertyValue('--chart-h')) || CHART_BASE, top = 0, hold = 0, width = 0;
    const tabBar = document.querySelector('nav.fixed'); // the bottom tab bar
    // Workflow 62: per frame only the frame height and a GPU stretch change; the chart is redrawn at its true size
    // (`--chart-drawn`) when scrolling pauses and on a touch (not mid-scroll at either end: that redraw was the one slow frame), so fast scrolling never waits on the SVG.
    let drawn = shown, idle = 0;
    // The stretch is always the frame height over the height the SVG is actually painted at, so when a redraw is asked
    // for, the old picture stays stretched until the new one lands (no frame of a short, unstretched chart).
    const painted = () => Number(el.querySelector('svg.recharts-surface')?.getAttribute('height')) || drawn;
    let scale = '';
    const fit = () => {
      const k = shown / painted();
      const next = Math.abs(k - 1) < 0.005 ? '1' : String(k); // exactly 1 at rest, so text is never softened by a hair of stretch
      if (next !== scale) { scale = next; el.style.setProperty('--chart-scale', next); }
    };
    const redrawn = new MutationObserver(fit); // runs before the next paint, the moment the SVG takes its new height
    redrawn.observe(el, { subtree: true, childList: true, attributes: true, attributeFilter: ['height'] });
    const settle = () => {
      if (idle) { clearTimeout(idle); idle = 0; }
      if (drawn !== shown) { drawn = shown; el.style.setProperty('--chart-drawn', `${shown}px`); }
      fit();
    };
    const set = (h: number) => {
      if (h === shown) return;
      shown = h;
      el.style.setProperty('--chart-h', `${h}px`);
      fit();
      if (idle) clearTimeout(idle);
      idle = window.setTimeout(settle, SETTLE_MS);
    };
    // Each frame: the cap from the block as it is laid out now (text above the chart can settle late), then the height.
    const update = () => {
      const blockBase = el.offsetHeight - (shown - CHART_BASE); // the block's height with the chart at normal size
      const floor = tabBar?.getBoundingClientRect().top ?? window.innerHeight;
      const max = growCap(CHART_BASE, floor - top - (blockBase - CHART_BASE) - 8);
      setTrackH(trackHeight(blockBase, CHART_BASE, max, GROW_PX, hold));
      set(grownHeight(top - o.getBoundingClientRect().top, CHART_BASE, max, GROW_PX));
    };
    const measure = () => {
      width = window.innerWidth;
      top = parseFloat(getComputedStyle(el).top) || 0; // the inner block is always sticky while on, so this is the real pin offset
      hold = Math.round(window.innerHeight * HOLD_SHARE); // fixed per width, so the iOS address bar can't shift the track
      update();
    };
    const onResize = () => { if (window.innerWidth !== width) measure(); else update(); }; // rotation or text size
    el.style.setProperty('--chart-drawn', `${shown}px`);
    el.style.setProperty('--chart-will', 'transform'); // its own layer from the start, so the first stretch doesn't flash
    measure();
    settle();
    window.addEventListener('scroll', update, { passive: true }); // straight away: scroll events come once a frame, and waiting a frame made the height trail the scroll
    el.addEventListener('pointerdown', settle, { capture: true }); // a tap reads the chart at its true size
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', onResize);
      el.removeEventListener('pointerdown', settle, { capture: true });
      if (idle) clearTimeout(idle);
      redrawn.disconnect();
    };
  }, [watch, on]);

  // Back to the normal size when the track goes away (unmount, Reduce Motion, no chart).
  useLayoutEffect(() => { const el = inner.current; return () => { ['--chart-h', '--chart-drawn', '--chart-scale', '--chart-will'].forEach((v) => el?.style.removeProperty(v)); }; }, [on]);

  return (
    <div ref={outer} style={on && trackH ? { height: trackH } : undefined}>
      <div ref={inner} style={on ? { position: 'sticky', top: PIN_TOP } : undefined}>{children}</div>
    </div>
  );
}

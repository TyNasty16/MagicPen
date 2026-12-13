import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { reducedMotion } from './confetti';
import { CHART_BASE, growCap, grownHeight, trackHeight } from '../lib/growProgress';

const GROW_PX = CHART_BASE; // scroll distance over which the chart grows (about one chart height)
const HOLD_SHARE = 0.5; // then it stays pinned at full size for about half a screen (owner, 13 Dec)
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
    let shown = parseFloat(el.style.getPropertyValue('--chart-h')) || CHART_BASE, frame = 0, top = 0, hold = 0, width = 0;
    const tabBar = document.querySelector('nav.fixed'); // the bottom tab bar
    const set = (h: number) => { if (h !== shown) { shown = h; el.style.setProperty('--chart-h', `${h}px`); } };
    // Each frame: the cap from the block as it is laid out now (text above the chart can settle late), then the height.
    const update = () => {
      frame = 0;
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
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    const onResize = () => { if (window.innerWidth !== width) measure(); else onScroll(); }; // rotation or text size
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [watch, on]);

  // Back to the normal size when the track goes away (unmount, Reduce Motion, no chart).
  useLayoutEffect(() => { const el = inner.current; return () => { el?.style.removeProperty('--chart-h'); }; }, [on]);

  return (
    <div ref={outer} style={on && trackH ? { height: trackH } : undefined}>
      <div ref={inner} style={on ? { position: 'sticky', top: PIN_TOP } : undefined}>{children}</div>
    </div>
  );
}

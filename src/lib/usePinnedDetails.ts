// Chart details on a phone (workflows 22, 24, 26): shown while a finger is on the chart, kept after a tap until you
// tap away, Escape, or the chart's data changes; a mouse hover also shows them. Shared by the weight and symptom charts.
import { useEffect, useRef, useState, type HTMLAttributes, type RefObject } from 'react';

export function usePinnedDetails(dataKey: string): { details: boolean; box: RefObject<HTMLDivElement>; handlers: HTMLAttributes<HTMLDivElement> } {
  const [pressed, setPressed] = useState(false);
  const [hover, setHover] = useState(false);
  const [pinned, setPinned] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!pinned) return;
    // A tap anywhere off this chart (another chart, the range buttons, the page) or Escape clears it. Scrolling keeps it.
    const away = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setPinned(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setPinned(false); };
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', esc); };
  }, [pinned]);
  // Different data (e.g. another range) clears it, however it was changed.
  useEffect(() => setPinned(false), [dataKey]);
  // After a finger lifts, phones send the chart "mouse left" events that would drop the chosen point; ignore them
  // for a moment after a touch, so the tapped point stays. The wrapper is always rendered, so the ref is set at mount.
  const touchAt = useRef(0);
  const scrolled = useRef(false); // the browser took this touch over as a page scroll: don't pin from it
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const hold = (e: MouseEvent) => { if (Date.now() - touchAt.current < 1000) e.stopPropagation(); };
    el.addEventListener('mouseout', hold, true);
    return () => el.removeEventListener('mouseout', hold, true);
  }, []);
  const handlers: HTMLAttributes<HTMLDivElement> = {
    onPointerDown: () => setPressed(true),
    // A mouse has hover; a touch pins on touchend (below).
    onPointerUp: () => setPressed(false),
    onPointerCancel: () => { setPressed(false); scrolled.current = true; },
    onPointerEnter: (e) => { if (e.pointerType === 'mouse') setHover(true); },
    onPointerLeave: (e) => { setPressed(false); if (e.pointerType === 'mouse') setHover(false); },
    onTouchEnd: () => { touchAt.current = Date.now(); setPressed(false); if (!scrolled.current) setPinned(true); },
    // Recharts only follows a finger once it moves; this shows the point under the finger as soon as it lands.
    onTouchStart: (e) => { touchAt.current = Date.now(); scrolled.current = false; const t = e.touches[0]; if (t) e.target.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, clientX: t.clientX, clientY: t.clientY })); },
  };
  return { details: pressed || hover || pinned, box, handlers };
}

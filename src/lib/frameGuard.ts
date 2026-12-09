// Workflow 51: GitHub Pages cannot send a frame-ancestors header (a meta CSP ignores it), so Steady checks for itself
// that it is not shown inside another site's page (clickjacking). Owner chose: link only, no break-out attempt.

export const FRAMED_NOTE = 'For your safety, Steady does not open inside another page.';
export const FRAMED_LINK = 'Open Steady on its own';

/** True when this page is inside a frame. If the browser will not even let us read `top`, treat it as framed. */
export function isFramed(win: { top: unknown; self: unknown }): boolean {
  try {
    return win.top !== win.self;
  } catch {
    return true;
  }
}

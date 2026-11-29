## Opening ideas — 2026-11-29

**The request, restated:** the weight change line should name the range option being viewed (7/30/90 days), not the span between the first and last weigh-in, which reads "3 days" on every option.

**Approaches**
1. **Option name plus a short note (Recommended).** "−2.6 lb in the last 30 days (first to last weigh-in)". No-change: "No change in the last 30 days (first to last weigh-in)". The owner sees the option they tapped, and the wording stays honest about what is compared. Pros: simple, truthful, no new logic. Cons: a slightly long line. Effort: S. Recommended because it fixes the confusion without hiding how the number is worked out.
2. **Option name, with the real span only when it is much shorter.** "−2.6 lb in the last 30 days (weigh-ins span 3 days)". Pros: the most precise. Cons: more wording and more cases to check. Effort: S–M.
3. **Option name only.** "−2.6 lb in the last 30 days". Pros: cleanest. Cons: it can suggest a full 30-day change when it isn't one, so it is less honest.

**Ideas the owner may not have thought of (optional)**
- When the weigh-ins span far fewer days than the option, show a quiet "only 3 days of weigh-ins so far" hint.
- Give the Home line and the Body line the same wording from one shared place, so they can't drift apart.

**Watch-outs**
- Plain description of the owner's own data only: no advice, no judgement about the change, and no medical wording.
- No privacy or cost impact.
- Check that the screen-reader label and the no-data text match the new wording.

**Owner question:** keep "(first to last weigh-in)" on every line, or drop it when the weigh-ins fill most of the range? Suggested: keep it always, for consistency.

## I-114 added (owner, 2026-11-29)

**Owner decision (wording):** drop "(first to last weigh-in)". The line becomes just "−2.2 lb in the last 30 days" (approach 3 above). Same for the no-change line.

**Request, restated:** on the Home and Body weight charts, the weigh-in details box covers the graph. Show it only while a finger or mouse is down on the chart, and hide it on release.

**Approaches**
1. **Pointer tracking plus forced-off Tooltip (Recommended).** Wrapper tracks pointer down/up/cancel and sets Tooltip `active={false}` unless pressed. Add `touch-action: pan-y`. Mouse hover may still show it. Effort: S. Recommended because it is small, local to TrendChart, and keeps the up-down page scroll.
2. **Hide the box, show the value in a fixed line above the chart.** While pressed, the date and weight appear in a reserved strip, so nothing ever covers the graph. Pros: no overlap even while pressed, no layout shift. Cons: slightly more design. Effort: S–M.
3. **Keep the box but move it** (fixed corner via Tooltip `position`). Cons: still covers part of the line. Not advised.

**Watch-outs (iOS Safari, recharts 2.15)**
- Recharts drives Tooltip from mouse and touch events, not pointer events. Check that a touch slide updates it. Pointer events on the wrapper only gate visibility.
- `pointercancel` fires when Safari takes over a vertical scroll. Hide the box then. Also handle `pointerleave` for the mouse.
- Safari can fire a late synthetic mouse event after touchend, which may re-show the box. Test a quick tap.
- Use `touch-action: pan-y` on the wrapper, not the SVG, and keep text selection and the iOS callout from triggering on long press (`user-select: none`, `-webkit-touch-callout: none`).
- Keyboard and screen-reader users lose the details box. Keep the text summary or the chart label as the accessible route.
- Tap-only on a point must show briefly while down. A quick tap may flash, so consider keeping it for about 1 second after release only if the owner wants. Default: hide at once.

## After-build ideas — 2026-11-29

**What landed:** the change line now reads "in the last 7 / 30 / 90 days", and the chart details show only while you touch (or hover) the chart.

**Follow-ups**
- **Readable route without touch (I-116).** The details no longer stay up, so keyboard and screen-reader users have only the chart label. A plain list of recent weigh-ins under the chart (facts only) would close that gap.
- **Short linger after a quick tap (I-117).** A quick tap hides the box at once. If that feels too brief on the real iPhone, keep it about 1 second after release.

**Felt off:** nothing seen in the mocked run. Real-iPhone check added to I-59: photo-dot taps still open the photo with the new touch handling.

## Opening ideas — 2026-12-02

**Request:** Make the shaker and water fill pop-up use the same hand-drawn pen look as Home and Food.

**Approach A (Recommended): pass `ink` in FillPopup, then restyle the water extras.** The animations (shake, pour, drink) already work in ink mode. The only leftovers are the pour stream, splash dots and ripple rings in WaterGlass.tsx, which are still blue gradient or white. In ink mode, draw the stream as an ink-blue outlined ribbon with a few hatch strokes, and the splashes and ripples as short ink-blue pen strokes. Effort: S.
- Owner sees: the same pen-drawn glass and shaker in the pop-up as on Home and Food, with the motion unchanged.
- Con: a few extra ink-only shapes to keep in sync with the realistic ones.

**Approach B: just pass `ink` and ship.** Effort: XS. Con: white splashes on paper are nearly invisible and the gradient stream looks out of place, so the pop-up would look half-finished.

**Pick:** A. The change is small and finishes the look.

**Risks and watch-outs**
- The wobble filter stays off while animating, because it flickers and costs battery.
- Reduce Motion behaviour is unchanged: still no pour or shake, just the end state.
- Fill memory (the last amount used) is untouched.
- No health data, wording or cost impact.
- Check ink-blue strokes keep enough contrast on the sand pop-up background.

**Optional idea:** once the pop-up is pen style, the realistic ProteinShaker and WaterGlass variants may be unused. Removing them would be a later cleanup.

## After-build ideas — 2026-12-02

**What landed:** the fill pop-ups use the pen shaker and glass, and the water pours as a blue pen stream with pen splashes and ripples.

**Follow-ups**
- Remove the realistic shaker and glass variants if nothing uses them any more. Less code to keep in step. (Opening idea, still open.)
- Look at the pop-up on a real phone: pen stream, splashes and Reduce Motion end state (joins the I-59 check list).

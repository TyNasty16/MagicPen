# 32 — Hand-drawn controls (ideas)

## Opening ideas — 2026-12-02
Request: do I-161, I-162, I-164, I-165 (I-163 dropped). Words only.

**I-161 "+ log" pen line draws itself once.**
- A: CSS `stroke-dashoffset` on the circle/underline/box SVG, once per screen visit (sessionStorage flag), off under `prefers-reduced-motion`. Pick.
- B: Draw only on the first-ever open. Quieter, but the owner rarely sees it.
- Risks: today the box and tape looks are CSS borders, not strokes, so only "circle" and the underline are easy; the box needs a small SVG outline. Keep the button's real border so the 44 px target never changes during the draw.

**I-162 One tile-height rule on Home.**
- A: Grid `items-stretch` plus tiles as `h-full` flex columns, with one shared min-height token. Pick.
- B: Fix both tiles to one set height. Simple, but clips at large text sizes.
- Risks: shaker and glass have different drawings; the glass gap fix (31) must not come back. Check Dynamic Type and 320 px.

**I-164 Last stock parts drawn by hand.**
- A: Keep native `<input>`, `<select>` and checkbox. Swap the look only: `appearance-none` plus an inline-SVG (not `data:`) tick or chevron beside it, ink-box border via `hand-box`. Pick.
- B: Custom div controls. Rejected: loses keyboard and screen-reader behaviour.
- Checkboxes (13 uses: Settings 4, Profile 4, others 5): a 44 px label row, hand-drawn box, pen tick shown with `peer-checked`. Selects (Profile): hand-box plus drawn chevron; iOS still opens its own wheel, which stays native. Date/time: the native picker cannot be restyled, only the box around it. Text boxes already use `hand-box`; add a pen-underline variant for single lines only if wanted.
- Risks: focus ring must stay visible (ink-blue ring kept); tick contrast 3:1 or better; one shared `Check` component so the 13 sites change once; check iOS Safari. Journal-look off switch (I-135) should fall back to plain borders.

**I-165 Varied tape headings.**
- A: Derive width padding, tilt (-2.2 to +1.6 deg), ink shade and torn-edge ends from a hash of the title, so each heading is stable between renders. Pick.
- B: Hand-set a style per screen. More control, but needs upkeep.
- Torn ends: CSS `clip-path` polygon, no images. Risks: text must stay on a light tape (contrast); no layout shift on 320 px; tests that snapshot `Tape` need updating.

**Fresh ideas (optional)**
- One shared "hand-drawn part" file holding all of the above, so new screens stay in style.
- A quiet pen-scribble flourish when a checkbox is ticked (Reduce Motion respected).

**Watch-outs:** no wording, data or cost changes; CSP blocks `data:` images; nothing may shrink below 44 px; all motion off under Reduce Motion.

## After the build — 2026-12-02
**What landed:** hand-drawn tick boxes and drop-downs, varied tape headings, a "+ log" outline that draws in, and Home tiles on one bottom line (I-161, I-162, I-164, I-165).

**Follow-ups (max 3)**
1. Finish the stock parts: range buttons, text boxes and date/time boxes were not touched (the build covered tick boxes and drop-downs). Re-score then. Lower is better for AI-feel, and "Standard parts" was 3. This pass was not re-scored.
2. The "+ log" draw-in plays every time a screen opens. If that gets tiring, play it once per session or per day. Check it on a real phone (I-143).
3. Small labels and sticky notes still look alike. Varying them like the tape headings (I-155) would help "Labels", which stayed at 3.

**Felt off / to check:** the signed bit-shift crash on some titles shows that tape variety needs a look at odd headings, such as long or accented ones, on a real phone. Tick contrast and the focus ring should be eyeballed with the journal look off (I-135, I-151).

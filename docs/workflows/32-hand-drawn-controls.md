# Workflow 32 — Hand-drawn controls
Status: Live (on main; status tidied 2026-12-08 after project review) — was: Approved (owner, 2026-12-02)
Milestone: Post-plan polish, look only (follows workflow 31 polish)

## Ideas considered
See [docs/ideas/32-hand-drawn-controls.md](../ideas/32-hand-drawn-controls.md); its picks (A) are taken, with the specifics below (as in the mockup sent to the owner). I-163 was dropped.

## Goal
Finish the hand-drawn look on the last stock controls (checkboxes, switches, selects), vary the tape headings, draw the "+ log" button in once, and close the gap between the Home shaker and water tiles.

## In scope
- I-164 checkboxes: every `<input type="checkbox">` (Settings switches with role=switch, Doctor report include switches, Disclaimer, Food "barely ate", FoodSheet favourite) keeps the native input, visually hidden but focusable, inside a label with a 44px tap area. A hand-drawn SVG square is shown, with a rust hand-drawn tick when checked, and a visible focus ring. One shared `HandCheck` part in `src/components/journal.tsx`.
- I-164 selects: every `<select>` (Profile, Backup) keeps the native select with `appearance-none`, and a pen chevron SVG is drawn beside it inside the hand-box. No `data:` URIs (CSP `img-src 'self' blob:`).
- I-165 `Tape` in `journal.tsx`: padding width, tilt and shade vary by a hash of its text, with torn ends via CSS `clip-path` polygon. Same words; contrast at least 4.5:1.
- I-161 `LogButton` outline or tape draws in once per screen visit (about 0.5 s, CSS); off under `prefers-reduced-motion`.
- I-162 Home: shaker and water tiles share a bottom line (grid `items-end` or equal heights), so no gap.

## Out of scope
- I-163, date/time pickers (native, cannot be restyled), pen-underline text boxes, tick scribble flourish.
- Any change to wording, data, ranges, safety text or network calls. No dose wording or advice.

## Steps
1. `src/components/journal.tsx`: add `HandCheck` and a `HandSelect` wrapper (chevron SVG, hand-box); add the pure `tapeStyle(text)` hash function (own file `src/lib/tapeStyle.ts`, imported here); update `Tape`; add the draw-in CSS to `LogButton` (CSS in the existing stylesheet).
2. Swap every checkbox to `HandCheck` in the Settings, Doctor report, Disclaimer, Food and FoodSheet files.
3. Swap every select in Profile and Backup to `HandSelect`.
4. Home screen file: align the shaker and water tiles.
5. Typecheck, tests and build once, after all edits.
6. One screenshot run at phone size: Settings, Profile, Disclaimer, Home.
7. Code review of the diff, one pass.
8. Ideas closing pass.

Token Steward trims: one grep for every checkbox and select, then edit from that list; typecheck, tests and build chained once; screenshots of Settings, Profile and Home (Disclaimer uses the same part); review limited to the changed files.

## Acceptance criteria
- Every checkbox and switch shows a hand-drawn square; ticking shows a rust tick; the tap area is at least 44px; keyboard focus shows a visible ring; screen readers still read it as checkbox or switch.
- Every select shows a pen chevron and opens the native picker; no `data:` URIs are used.
- Two different heading texts give visibly different tape width, tilt and shade; the same text always gives the same look; text contrast is at least 4.5:1; the words are unchanged.
- The "+ log" outline or tape draws in once per screen visit in about 0.5 s and not at all with Reduce Motion on; the button never changes size.
- On Home the shaker and water tiles end on the same bottom line with no gap, also at 320px.

## Tests
- Automatic: a pure-function test that `tapeStyle` is stable for the same text, varies between texts and stays in range; existing tests pass. No tests for looks.
- By hand: the one screenshot run (step 6), plus a keyboard tab through Settings.

## Risks & open questions
- Native checkbox kept hidden must still toggle on tap in iOS Safari; check on a phone after build.
- Torn-end clip-path must not cut off the text at the shortest and longest titles.
- There is no journal-look off switch yet (I-135 is a later idea), so no fallback is built now.
- Decision: the draw-in plays each time a screen opens (half a second), never while you stay on it.

## Review checkpoints
- Token Steward: before start
- Code Reviewer: before commit
- Plain-Language Explainer: summary for owner

## In plain English

Tick boxes and on/off switches become hand-drawn squares, and a ticked box shows a rust-coloured hand-drawn tick. Drop-down menus get the same hand-drawn box plus a pen-drawn arrow. They still work the same with VoiceOver (the iPhone's spoken screen reader) and with the keyboard. Each tape-style heading gets its own slightly different width, tilt, shade and torn ends, with the same words as before. The "+ log" button's outline draws itself in for half a second each time a screen opens, and it does not do this if Reduce Motion (a phone setting that turns off movement) is on. On Home, the shaker and water tiles now line up along the bottom edge with no gap.

## Approval
- [x] Approved by owner — date: 2026-12-02

## Build notes
- `HandCheck` (journal.tsx) on every checkbox; `Select` (ui.tsx) on every drop-down; the real controls stay on top, invisible, so taps, keyboards and VoiceOver work as before.
- `tapeLook` in `src/lib/tapeStyle.ts` (tested) varies each tape's tilt, width, shade and torn ends from its words. A crash from a signed bit shift on some titles was caught in the screenshot run and fixed (also in `ui.tsx`), with a test over real headings.
- `.draw-in` in `index.css` reveals the "+ log" button over 0.5 s when a screen opens; the global Reduce Motion rule switches it off.
- Home's shaker and water tiles share a bottom line (`items-end`).
- Review fixes: the draw-in no longer clips the focus ring or tape shadow afterwards; the disabled box in Settings is dimmed once, not twice.

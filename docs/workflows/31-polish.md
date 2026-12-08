# Workflow 31 — Polish
Status: Live (on main; status tidied 2026-12-08 after project review) — was: Approved (owner, 2026-12-02)
Milestone: Post-plan polish, look only (follows workflow 30 less AI feel)

## Ideas considered
See [docs/ideas/31-polish.md](../ideas/31-polish.md). The owner's picks below apply where they differ from it (I-159 as in the mockup sent to the owner).

## Goal
Remove three small rough edges (colliding chart labels, an empty gap under the water tile, one repeated dark "+ log" button) and then re-score how AI-made the app feels.

## In scope
- I-157 `src/components/TrendChart.tsx`: "you" stays at the end of the line. If "you" and "avg" would sit within about 16px of each other, "avg" is written further back along its own line, about a fifth of the way from the right end.
- I-158 `src/components/WaterTile.tsx`: the Undo line moves into the tile's text column, in the spot used by "goal reached". The empty reserved space under "+ 8 fl oz" goes. Undo keeps its 44px tap target and the tile does not jump when it appears.
- I-159 one hand-made "+ log …" style per screen, same words, same position, 44px targets:
  - Doses (`Injections.tsx`): crooked pen box on paper (existing hand-box look).
  - Body weight (`Weight.tsx`) and Measurements (`Measurements.tsx`): rust circled "+" beside underlined handwriting.
  - Symptoms (`Symptoms.tsx`): sage washi-tape strip.
  - Food (`Food.tsx`): unchanged, keeps the solid dark bar.
- I-160 re-score the AI feel with the same seven areas as workflow 30, and report before and after.

## Out of scope
- Ideas-file extras: button "draw in" animation, shared Home tile-height rule, I-154, I-155, I-156.
- Any change to button wording, chart data, ranges, tap-to-pin or safety wording.
- New screens, data or network calls. No dose wording or advice.

## Steps
1. Label placement in `TrendChart.tsx`: an exported pure function picks where "avg" goes (end, or about a fifth in from the right when the two ends are within 16px); tested.
2. `WaterTile.tsx`: move Undo into the text column, drop the reserved space, check there is no jump.
3. Add the three button styles next to the existing journal parts in `src/components/journal.tsx`.
4. Apply them in `Injections.tsx`, `Weight.tsx`, `Measurements.tsx`, `Symptoms.tsx`. `Food.tsx` is not touched.
5. Typecheck, tests and build once, after all edits.
6. One screenshot run at phone size: Home (water tile, both states), Doses, Body 90-day chart, Symptoms.
7. Code review of the diff, one pass.
8. Re-score the AI feel in the ideas closing pass (same seven areas, reusing the step 6 screenshots).

## Acceptance criteria
- On the 90-day weight chart "you" ends the line and "avg" never touches it; when the two ends are close, "avg" sits about a fifth in from the right on its own line.
- The Home water tile has no empty space under "+ 8 fl oz"; Undo appears in the text column with no layout jump and is at least 44px tall and wide.
- Doses, Body, Measurements and Symptoms each show their own style; Food still shows the solid dark bar.
- Button words are unchanged ("+ log injection", "+ log weight", "+ log measurements", "+ log symptoms", "+ log food") and every button is at least 44px by 44px.
- Text on paper, pen box or tape keeps contrast of at least 4.5:1; the word is always visible, not drawing only.
- The re-score lists the seven areas with before and after numbers.

## Tests
- Automatic: existing tests pass, plus a test for the label-placement function. No tests for looks.
- By hand: the one screenshot run (step 6).

## Risks & open questions
- Moving "avg" back may land on the line's dose-change labels; check in the 90-day screenshot.
- Re-score is a judgement, not a measurement; it uses the same method as before. Expect a small gain since I-154 and I-155 are not done.

## Review checkpoints
- Token Steward: before start
- Code Reviewer: before commit
- Plain-Language Explainer: summary for owner

## In plain English

On the weight chart, the "you" and "avg" labels no longer crowd each other; when they would touch, "avg" moves back along its own line. On the Home screen, the empty gap under the water glass goes away, and the Undo button now sits beside the glass. Each screen gets its own hand-drawn "+ log" button: Doses looks like a pen box, Body and Measurements use a circled plus, and Symptoms uses a strip of tape, while Food keeps its solid dark bar. Every button keeps the same words and the same easy-to-tap size. Once the changes are built, the AI-made-feel check is run again, and the before and after scores are shown.

## Approval
- [x] Approved by owner — date: 2026-12-02

## Build notes
- I-157: `avgLabelIndex` in `TrendChart.tsx` (tested in `src/lib/trendLabels.test.ts`) moves "avg" about a fifth back along its line when the two ends would sit within 16px; it goes on the side away from the weight line, and falls back to the end if that point has no average yet.
- I-158: the water tile's Undo is written over the kept "goal reached" line (`UndoChip inline`: only "undo" shows, 44px tap area without growing the tile); the empty space under "+ 8 fl oz" is gone. The glass and numbers are hidden from screen readers one by one, so Undo stays reachable.
- I-159: `LogButton` in `journal.tsx`: pen box (Doses), circled + with underlined words (Body, Measurements), washi tape (Symptoms); Food keeps the dark bar.
- Review fixes: "avg" fallback to the end; no double announcement of the added water.

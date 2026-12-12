# Workflow 55 — Log weight from Home
Status: Live (on main via PR #62, 2026-12-12)
Milestone: Post-plan change (owner request; builds on PLAN.md §5 milestone 3, Weight & measurements)

## Ideas considered
[docs/ideas/55-log-weight-on-home.md](../ideas/55-log-weight-on-home.md). Owner chose mockup A (taped note beside the weight) with A2 (quiet "weighed today" line).

## Goal
Log a weigh-in from Home in one tap, with a "+ log weight" sticky note beside the weight, like Food's "+ log food". Once today is logged, the note becomes a quiet "weighed today ✓ · edit" line.

## In scope
- Move `LogNote` from `src/pages/Food.tsx` to `src/components/journal.tsx` with a `label` prop (two lines, e.g. "+ log" / "weight"). Food looks the same.
- Move `WeightForm` out of `src/pages/Weight.tsx` into `src/components/WeightForm.tsx`, unchanged. Body imports it.
- `src/pages/Home.tsx`: the note sits beside the weight, outside the chart link (the ring and weight stay in the link). At 320 px it sits right of the "this week" line under the ring.
- Tapping opens the form on Home with the keyboard up. The photo option stays in the form.
- If a weigh-in exists for today, show "weighed today ✓ · edit" instead. "edit" opens the form on today's entry (the same entry Body edits by tapping a row).
- Empty state ("Log your first weigh-in"): the note shows too.
- Milestones and the weekly card need no new code. Milestones watch the weigh-in count and the weekly card reads the same data, so a save from Home triggers both, as on Body (covered by step 4's save case).
- No praise, no nudging. Tap target at least 44 px.

## Out of scope
- Inline number box; "last weighed N days ago" (I-207); undo chip.
- Changing the chart link, Body's layout, or the form's fields.
- The weekly card's "log weigh-in" and "+ add photo" links and the "Log your first weigh-in" link: they keep going to Body (`?add=1`), unless the owner says yes below.

## Steps
1. Move `LogNote` to `components/journal.tsx` (label prop); update `Food.tsx`.
2. Extract `WeightForm` to `components/WeightForm.tsx`; `Weight.tsx` imports it. Body's `?add=1` flow is unchanged.
3. `Home.tsx`: add the note and done-today line next to `WeightTile`; hold `editing` state (`'new'` or today's entry) and show the form.
4. Tests: Body still opens the form via `?add=1`; the Home note opens it; done-today state shows the line and no note; "edit" opens today's entry; saving from Home shows the new weight and counts toward milestones.
5. Production build screenshots at 390 and 320 px; compare the 320 px one with `docs/ideas/mockups/55-A-320.png`.
6. `tsc` and `npm test` once, after the last edit.
7. Code Reviewer (sonnet) on the diff; fix what it finds. No other build subagents.

## Acceptance criteria
- Home shows a yellow "+ log weight" note beside the weight; tapping it opens the weigh-in form with the keyboard up.
- Saving returns to Home with the new weight shown; any milestone appears as it does after a Body save.
- With today's weigh-in logged, Home shows "weighed today ✓ · edit" in the same place; "edit" opens that entry.
- Tapping the weight or ring still opens the chart.
- Body (`#/weight?add=1`) opens the form as before; Food's note looks and works as before.
- At 320 px nothing overlaps or scrolls sideways, and the note is 44 px or taller.

## Tests
- Automated: the five cases in step 4, plus existing Food tests unchanged.
- By hand (owner): keyboard behaviour on the real phone, and the photo option.

## Risks & open questions
- On Home the form replaces the page while open, as it does on Body. Prefer a layer over Home? (replace / layer)
- Two weigh-ins in one day: "edit" opens the latest. OK? (yes / change)

## Build notes
- The repo has no screen-test tooling (Vitest runs without a browser), so step 4's screen cases ran as a scripted Playwright check on the production build: 18 of 18 passed (note opens the sheet over Home with the weight box focused; save closes it and shows the new weight; "weighed today ✓ · edit"; edit opens today's entry; Cancel; the weight still opens the chart; Body `?add=1` still shows its card; Food's note; no sideways scroll at 320 px). The "which entry is today's" rule has unit tests (`src/lib/todayWeighIn.test.ts`).
- Code review fixes: Home passes today's date from its clock, so "weighed today" clears after midnight; in the sheet, errors show beside Save.
- Screenshots: `docs/ideas/mockups/55-built-390.png`, `55-built-320.png`, `55-built-done.png`, `55-built-sheet.png`.

## In plain English

- **What you'll see:** On Home, a small yellow sticky note reading "+ log weight" sits beside your weight. Tapping the ring or the weight still opens your chart.
- **What tapping does:** Opens the weigh-in form right on Home, with the keyboard already up. The photo option stays in the form.
- **After you save:** You return to Home with the new weight showing. Any milestone appears the same way it does after saving on the Body page.
- **After you've weighed in today:** The note becomes a quiet line, "weighed today ✓ · edit", in the same spot. "Edit" opens today's entry.
- **Before any weigh-ins:** The sticky note still shows.
- **What stays the same:** The chart, the Body page, the Food note, and the form's fields. The weekly card's links still go to the Body page.
- **Open questions:**
  - Should the form take over the Home screen, as it does on Body, or float on top of it?
  - If you log two weigh-ins in one day, "edit" opens the latest one. Is that OK?

## Approval
- [x] Approved by owner — date: 2026-12-11. Answers: the form opens over Home (like Food's sheet), not replacing it; with two weigh-ins today, "edit" opens the latest.

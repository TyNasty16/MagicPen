# Workflow 20 — Fill pop-up for protein and water
Status: Live (on main; status tidied 2026-12-08 after project review) — was: Built
Milestone: Post-plan add-on (not in PLAN.md §5). Builds on workflows 16, 17 and 18 (built) and the milestone pop-up (workflow 12).

## Ideas considered
Ideas file: [docs/ideas/20-fill-popup.md](../ideas/20-fill-popup.md). Chosen: approach 1, one app-level host driven by events. Not taken: watching the data (fires on restores and deletes) and per-screen pop-ups (two copies). The owner's answers are binding. Reused: `GlassDrawing` and `goalSteps` (`WaterGlass.tsx`), the shaker drawing and steps (`ProteinShaker.tsx`), `fillState` and its memory (`shaker.ts`), `useFillAnimation`/`goalTurn`, `MilestonePopup` look.

## Goal
Protein and water fills play as one big centred pop-up instead of inside the Home tiles. The tiles stay still and show only the level. Nothing is advised.

## In scope
- New host `src/components/FillPopup.tsx` in `App.tsx`, beside `MilestonePopup`. It shows the big drawing (about 2–2.5× the tile), the amount, "of N", then "Goal reached ✓" or "Bonus cup N".
- Water: every "+" (Home, Food) sends a note. After about 1 s with no new tap, ONE pop-up pours from the level before the first tap to the final level. No "+" inside the pop-up. "−" is silent.
- Protein: when the log-food sheet (or My Foods sheet) closes, the host compares today's protein with the remembered total. It plays only if protein went up, once per sheet session. Cancel, deletes and decreases are silent.
- Tiles (`NutritionRings.tsx`, `WaterTile.tsx`): no animation; level and "Goal reached ✓" / "Bonus cup N" shown from the same remembered state.
- Profile-stored switch "Fill pop-ups", default on.

- Glass drawing fix: no line across the opening (owner asked, 2026-11-29); the top of the body follows the rim.

## Out of scope
- A pop-up for weight, doses or symptoms; sound; I-74 Preview/replay; a goals-only mode.
- Changing targets, the goal rule, or the bonus-cup size (946 ml / 1,000 ml).
- Backing up the fill memory (stays on the phone, as now). No dose logic or advice.

## Steps
1. `src/lib/fillEvents.ts` (new): tiny event bus, `announceFill('water' | 'protein')`, `onFill(fn)`. No data inside the note; the host reads the database.
2. `src/lib/fillPopup.ts` (new, pure): `planFill(kind, today, total, target, cup, memory, enabled)` returns `{ state, popup }`. It calls `fillState`, so every rule stays: first look of the day is quiet, the goal plays once a day, bonus cups as in workflow 18. `popup` is the `from`, `level`, `play`, `cups`, amount text; `null` if `play === 'none'` or the switch is off. Memory (`next`) is always saved, even when switched off or silent.
3. The host reads today's totals and targets with the same existing queries and helpers Home uses (no Home refactor).
4. `src/components/FillPopup.tsx` (new): listens for notes. Water: restart a 1 s timer on each note; when it fires, read today's total, plan once against the remembered `lastTotal` (the level before the first tap), show one pop-up. Protein: plan at once on the note. If a water note arrives while its pop-up is open, wait for it to close then merge into one more (no extra tap button).
5. Drawing and timing: reuse `GlassDrawing`/`goalSteps` and the shaker drawing, scaled up, driven by `useFillAnimation` with `play`. Close on tap anywhere or the timer (timings in Acceptance). Same "Tap to close" line and `sr-only` Close button as `MilestonePopup`. Sets `document.body.dataset.fill` while open.
6. Ordering: a milestone shows first (the host waits while `document.body.dataset.milestone === 'open'`, as `useFillAnimation` does now). Protein goal then water goal keep `goalTurn` (about 1 s apart). One fill pop-up at a time; a second waits in line.
7. Memory: the host is the only writer. On every total change it stores `fillState(...).next` quietly, except for a kind with a pending note or open pop-up (so the pour's start level is kept).
8. Strip the animation from the tiles: `NutritionRings.tsx` (`CompactNutritionRings`) and `WaterTile.tsx` stop calling `useFillAnimation`/`saveShakerMemory`; draw the still `level` (the `REST` pose) and read `reached`/`cups` from the stored memory and totals. The water "+" calls `addWater` then `announceFill('water')`.
9. `src/pages/Food.tsx`: water "+" announces water; "−" does not. Log, Edit and My Foods sheets announce protein when they close (`onDone`). `FoodSheet.tsx` itself is unchanged.
10. Switch: `src/db/db.ts` add `showFillPopups?: boolean` beside `showMilestones` (missing = on). No Dexie version change: the profile table indexes only `id`. `src/lib/backup/serialize.ts`: add `optBool(r, 'showFillPopups')` to the profile row check (unknown keys are not rejected today, but this keeps it validated). `src/pages/Profile.tsx`: add `showFillPopups` to `OtherFields` and the destructure so the profile form does not overwrite it. Switch UI beside "Show milestones" in `src/pages/Settings.tsx` (see question 1).
11. Reduce Motion: pop-up shows the end state with amount and label, no shaking, pouring or confetti; closes by tap or the 3 s timer.
12. Tests, one mocked iPhone pass, code review.

## Exact text
- Pop-up: amount ("42" or "68 g"), "of 90 fl oz" / "of 140 g", "Goal reached ✓", "Bonus cup 2" (from cup 2), "Tap to close".
- Screen reader: "Water 42 of 90 fl oz. Goal reached." / "Protein 68 of 140 g." (live region, no advice).
- Switch: "Fill pop-ups" with the line "A short pop-up showing your water or protein filling when you add some. It appears only inside the app, and nothing leaves your phone."

## Acceptance criteria
- Five water "+" taps within 1 s of each other open one pop-up about 1 s after the last tap, pouring from the pre-tap level to the final level. Taps 2 s apart open two.
- Protein 40 g to 68 g after saving a food and closing the sheet shows the shaker pour with "68 g", "of 140 g". Cancel, a delete, or an edit that lowers protein shows nothing. A Log session with two saves shows one pop-up.
- The tiles never animate. Reload plays nothing; the first look of the day is quiet.
- The goal moment plays once a day, inside the pop-up, with "Goal reached ✓". A filled bonus cup plays the drink, then "Bonus cup 2". Auto-close is animation end plus about 1.5 s; plain adds close about 3 s after the pour. Tap anywhere closes early.
- A milestone appears first; the fill pop-up follows after it closes. Protein goal precedes water goal.
- Switch off: no pop-ups, tiles still show the right level, memory still updates, and turning it on later does not replay old adds.
- Reduce Motion: end state only. No network calls, no advice wording. Backup restore accepts a profile with and without `showFillPopups`. Existing tests and the build pass.

## Tests
Automatic (Vitest, table-driven, only touched files while iterating):
- `planFill`: first look quiet; add in a glass; goal crossing; cup completes; "−" and delete silent; switch off returns `null` but still returns `next`.
- Water merge: fake timers, several notes inside 1 s give one plan from the first `lastTotal`; notes 2 s apart give two.
- Protein: up shows, same or down is silent; two saves in one session show one.
- `ROW_CHECKS`: profile with `showFillPopups` true/false/missing passes; a string fails.
- Component: tap closes; Reduce Motion renders the end state.
By hand: one mocked iPhone pass (390x844), one screenshot (a goal moment); check Home tiles stay still. Real iPhone after deploy: size, legibility, timing.

## Risks & open questions
- Risk: memory moves from the tiles to the host, so a missed quiet sync could replay a pour. Covered by the quiet-sync step and tests.
- Risk: a pop-up after every protein sheet may feel heavy. The switch is the answer.
- Risk: a tap on the dimmed backdrop right after a water "+" on Food closes the pop-up instead of reaching the button. Accepted, since it only closes.
- Questions (defaults in brackets):
  1. Put the "Fill pop-ups" switch in Settings next to "Show milestones" (where that switch lives), not on the Profile page? (Settings)
  2. Debounce wait of 1 s after the last water tap? (1 s)
  3. Should adding a favourite from My Foods count as a sheet session, popping up when My Foods closes? (yes)
  4. Pop-up only for today, never for a past day edited on Food? (yes)
  5. Plain adds close about 3 s after the pour, goals and bonus cups 1.5 s after the animation? (yes)

## Review checkpoints
- Token Steward: done — trims applied (no Home refactor, single memory writer, fewer component tests, one screenshot, timings in one place)

## In plain English

When you add water or protein, a large pop-up in the middle of the screen will show it filling up, instead of the small circles on the Home page moving. Those Home circles will stop animating and simply show your current level. For water, the pop-up appears about one second after your last tap, so several quick taps show as one pour. For protein, it appears when you close the food log or My Foods screen, but only if protein went up. Cancelling, deleting, or lowering protein shows nothing. The pop-up shows a "Goal reached" note or an extra "Bonus cup" note when those apply, and it closes when you tap it or after a few seconds. A "Fill pop-ups" switch, on by default, turns these pop-ups off. Nothing leaves your phone, and the app gives no advice.

## Approval
- [x] Approved by owner — date: 2026-11-29 (answers: switch in Settings; water waits 2 s; My Foods counts; today only; 3 s / 1.5 s close; mockup seen first)

## Build notes
- Built as planned, with the owner's 2 s water wait. Notes (`fillEvents.ts`): a food sheet holds protein while open and announces on close; water "+" announces before saving. `planFill` (`fillPopup.ts`) wraps `fillState`. `FillPopupHost` in `App.tsx` is the only writer of the fill memory; the Home tiles only read it and stay still.
- Mocked iPhone pass: three water taps 0.5 s apart → no pop-up until about 2 s after the last tap, then one pour and it closes by itself; a food saved in the Log sheet → the protein goal moment when the sheet closes, then "Goal reached ✓"; "−" silent. No errors.
- Code review fixes: the pop-up reads today's total straight from the database (a food saved just before the sheet closes is never missed); totals are tagged with their day (no wrong memory at midnight); a card already showing stays when a milestone appears over it; Escape closes the card.
- Tests: 413 pass (fillPopup.test.ts; backup accepts the new switch, refuses a text value); build passes.

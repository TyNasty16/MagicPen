# Workflow 34 — Water pours in place
Status: Live (on main; status tidied 2026-12-08 after project review) — was: Approved (owner, 2026-12-02: "Option 2 approved")
Milestone: Post-plan polish (follows workflows 20 and 33)

## Ideas considered
See [docs/ideas/34-water-pour-in-place.md](../ideas/34-water-pour-in-place.md). Option B is taken: pour in place, no water pop-up. Option A (a shorter wait) is only the fallback if B turns out unsafe.

## Goal
Tapping "+" on water pours the glass right away, in Home's water tile and Food's glass, with no pop-up and no 2-second wait. The protein pop-up stays as it is.

## In scope
- `src/lib/fillPopup.ts`: a small pure helper (`planPour`) built on `planFill` and `fillState`. It decides the pour (from level, to level, play: shake, goal or cup) and the memory to keep.
- `src/components/WaterTile.tsx`: on each "+" tap, plays the pour (and the goal and bonus-cup moments) with `WaterGlass` from the remembered level to the new one. A tap during a pour continues from where the pour is.
- `src/pages/Food.tsx`: the same for its glass (now `GlassDrawing`), today only.
- The tile becomes the one writer of the water fill memory (`WATER_GLASS_KEY`, via `saveShakerMemory`). Food's glass reads it and plays its own pour; it does not write a second time.
- `src/components/FillPopup.tsx` (`FillPopupHost`) stops handling water: no timer, no card, no memory write. Protein is unchanged.
- `src/lib/fillEvents.ts`: `announceFill('water')` and `undoFill('water')` calls are removed or become no-ops for water. Protein notes stay.
- Undo pours nothing: the level just drops to the new total and the memory follows. It keeps working.
- `src/pages/Settings.tsx`: the switch "Fill pop-ups" is renamed "Fill animations". Off means the level just changes, with no pour. The stored setting `showFillPopups` keeps its name and meaning, so saved "off" stays off and backups still restore.
- Reduce Motion: no pour, the level just changes.

## Out of scope
- The protein pop-up (look, timing, 600 ms wait).
- WaterGlass drawing and the pour movement itself.
- A big goal celebration pop-up, "+8 fl oz" flash, protein in place (ideas file extras).
- Dose, medical or any other wording changes.

## Steps
1. `fillPopup.ts`: add `planPour` (pure) and drop `WATER_WAIT_MS`. Add tests.
2. `WaterTile.tsx`: on tap, work out the new total, run `planPour` against `loadShakerMemory(WATER_GLASS_KEY)`, save the memory, and play the pour. A second tap restarts from the level now on screen. Honour the switch and Reduce Motion.
3. `Food.tsx`: the same for the glass when `day === today`. Remove its `announceFill('water')` and `undoFill('water')` calls.
4. `FillPopup.tsx`: remove the water timer and water card; keep only a quiet, no-animation catch-up of the water memory (e.g. after a restore). Run only touched test files while editing.
5. Undo in `WaterTile.tsx` and `Food.tsx`: delete the entry; the level drops with no pour.
6. `Settings.tsx`: rename the label.
7. Update existing tests: `fillPopup.test.ts`, `visit23.test.ts` and any that expect the water pop-up or wait.
8. Typecheck, tests, build once, after the edits.
9. One screenshot run at phone size: the Home tile after one tap and after two quick taps; protein pop-up still appearing.
10. Code review, one pass. Then closing pass (ideas file and notepad).

## Acceptance criteria
- One tap on Home's "+" starts the pour at once; no pop-up appears and no wait.
- Two quick taps pour one continuous fill that ends at the combined level, starting from the level on screen at the second tap (never from empty).
- Reaching the goal plays the goal moment in the tile; a bonus cup plays its drink in the tile. Each plays once, and nothing replays after a reload, a restore or a visit to Food.
- Food's glass pours the same way for today's date; other days just change.
- Undo drops the level with no pour, and the Undo chip works as before.
- "Fill animations" off: the level just changes. Reduce Motion: the same.
- Protein pop-up appears exactly as before.
- The app never shows a dose suggestion; nothing in this change touches dose logging.

## Tests
- Automatic: `planPour` (first look of day is quiet, plain pour, goal once, bonus cup, undo or lower total pours nothing, switch off, new day). `FillPopupHost` no longer reacts to water notes (guard test). Existing tests updated; the rest pass.
- By hand: the screenshot run (step 9) and one real-phone try of quick taps plus Undo.

## Risks & open questions
- The tile is small (54 px wide): is the pour clear enough? Fallback is Option A.
- Home and Food can both be mounted briefly: a test asserts one memory write per tap.
- Decision: the host keeps a quiet, no-animation catch-up of the water memory (for example after a restore), so a pour never replays.
- Decision: "Fill animations" off stops both the water pour and the protein pop-up, as "Fill pop-ups" did.

## Review checkpoints
- Token Steward: before start
- Code Reviewer: before commit
- Plain-Language Explainer: summary for owner

## In plain English

When you tap "+ 8 fl oz" on Home or Food, the water now pours straight into the glass right away, with no 2-second wait and no pop-up. Tapping again while it is pouring just keeps it pouring, so quick taps add up in one smooth fill. Reaching your goal or a bonus cup also plays its moment in the glass itself. The protein pop-up stays exactly as it is, and the Settings switch is renamed "Fill animations"; turning it off stops both the water pour and the protein pop-up.

## Approval
- [x] Approved by owner — date: 2026-12-02

## Build notes
- The host (`FillPopupHost`) still works out every fill and is the only writer of the fill memory. For water it now sends the pour to the glass on screen (`sendPour` in `fillEvents.ts`) instead of showing a pop-up; `null` means "just settle" (an undo, "−", or animations off).
- `usePour` (new, `src/lib/usePour.ts`) plays the pour in Home's water tile and Food's glass (today only). Between a tap and its pour (`WATER_WAIT_MS` = 150 ms, only so the new entry is saved first) the glass holds its last level, so it never jumps ahead and back; a guard releases the hold after 1 s whatever happens.
- Settings: "Fill pop-ups" is now "Fill animations" (stored setting unchanged). Protein pop-up unchanged. Reduce Motion: the level just changes.
- Review fixes: the hold above (no flicker, no early "goal reached"), pours ignored while Food shows another day.

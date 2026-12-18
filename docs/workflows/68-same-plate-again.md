# Workflow 68 — Same plate again
Status: Approved (owner, 18 Dec 2026; any meal size; photo button on the meal in Eaten today; unlabelled foods are not plates; mockup next)
Milestone: Post-plan feature (owner request 18 Dec 2026, step B of the photo-macros path after workflows 63 to 66; not in PLAN.md §5; related to Log food and Recent foods)

## Ideas considered
[docs/ideas/68-same-plate-again.md](../ideas/68-same-plate-again.md). Chosen: approach 1 ("Recent plates" row in Log food) with the light `plateId` and approach 4 (optional meal photo), both now by owner decision. Named saved plates (approach 3) and "Log this meal again" on a past day (approach 2) are deferred. Existing code: `src/db/db.ts` (v9 schema, `resetAllData`, weigh-in `photos`), `src/lib/recentFoods.ts`, `src/lib/image.ts` (resize), `src/lib/backup/serialize.ts` (`BACKUP_TABLES`), `UndoChip`.

## Goal
Re-log a whole past meal in one tap from a "Recent plates" row in Log food, with Undo, and optionally keep a small photo of the meal on the phone only.

## In scope
- "Recent plates" row in Log food: the latest few plates from the last ~30 days, each showing its foods and total kcal (and photo thumbnail if any). One tap logs every food again, then "Added N foods, Undo".
- Grouping: foods under the same meal on the same day form one plate. Entries made from now on also carry an optional `plateId` (one id per Log food session or re-log), so grouping stays exact; older entries use day + meal. `plateId` is a non-indexed field: no schema bump.
- Re-logged plate goes to the day being viewed, at the same meal and servings as before, with values copied from the original entries.
- Optional meal photo: new `mealPhotos` table (Dexie schema v10, additive only), JPEG resized to about 720 px on the long edge, last ~60 kept (oldest pruned when a new one is added).
- Photos never in backups: `BACKUP_TABLES` is an explicit list (confirmed in `src/lib/backup/serialize.ts`; it has no `mealPhotos`). A test pins this.
- Photos cleared by "Reset all data" and when all entries of their plate are deleted.
- A short note that iPhone storage can be cleared by the phone, so photos may vanish.

## Out of scope
- Named or saved plates; "Log this meal again" from a past day; servings multiplier for a whole plate.
- Photo reading or plate-photo guessing (step C, waits on the cloud-key plan); sending photos anywhere.
- Photos in backups, doctor report or sharing; photo count in Settings storage figure (follow-up).
- Any advice wording. The app only repeats what was logged.

## Steps
1. Mockup (one, covering the photo control too): static HTML of the "Recent plates" row, the "Added N foods, Undo" chip, the add-photo control and thumbnail, and the photo-cap note. Send to the owner; wait for a yes or changes before any UI code.
2. Steps 2–5 are one build pass (read only the schema block, `resetAllData` and the photo handling in `db.ts` / `serialize.ts`); tsc and tests run once, in step 7. `src/lib/plates.ts` and `src/lib/plates.test.ts`: pure grouping (by `plateId`, else day + meal), recent-plates list (last ~30 days, newest first, limit), and re-log builder (copies entries to a target date with a new `plateId`).
3. `src/db/db.ts`: add optional `plateId` to `FoodLogEntry`; `MealPhoto` type and `mealPhotos` table in `db.version(10)` (key `++id, plateId`); `saveMealPhoto` (adds, then prunes to 60 oldest first in one transaction), `getMealPhoto`, `deleteMealPhoto`; delete a plate's photo when its last entry is deleted; add `mealPhotos` to `resetAllData`.
4. `src/lib/backup/serialize.ts` stays unchanged; extend `src/lib/backup/backup.test.ts` with `expect(BACKUP_TABLES).not.toContain('mealPhotos')`. Fold the restore check into the existing backup round-trip test (restore leaves `mealPhotos` untouched, as for `photos`).
5. Stamp `plateId` on entries created by the Log food flow (one id per sheet session). Files: the Log food component(s) that call the food-log add.
6. `src/components/RecentPlates.tsx` (new) and a small change in the Log food sheet: build the approved mockup; re-log to the viewed day with `UndoChip`. Photo add (file input, resized via `src/lib/image.ts` at 720 px / JPEG 0.7).
7. `npx tsc --noEmit -p . && npm test`; then one Playwright check on the production build (scratchpad script): log two foods under one meal, see the plate in Recent plates, tap it, see both foods added to the viewed day, Undo removes them; attach a photo and see the thumbnail; no console errors.
8. One sonnet code review of the diff. Fix what it finds.

## Acceptance criteria
- Breakfast with oatmeal and a banana logged on Monday shows as one plate "Oatmeal + banana" with the summed kcal; one tap on Wednesday (viewing Wednesday) adds both foods to Wednesday's breakfast.
- "Added 2 foods, Undo" removes exactly those two entries.
- Two separate meals on one day with different meal labels are two plates; entries with the same plateId stay together even if the meal label was edited.
- Old entries without `plateId` still group by day + meal.
- After attaching more than 60 photos, only the newest 60 remain.
- A backup file contains no meal photo; restoring a backup leaves meal photos as they were.
- "Reset all data" empties `mealPhotos`; deleting the last entry of a plate removes its photo.
- Existing weigh-in photos, Recent foods, backup and restore still work; no schema change to existing tables; tsc and all tests pass.

## Tests
- Automatic (unit): `plates.test.ts` for grouping (plateId, day + meal fallback, mixed), recent list limit and 30-day window, re-log (target date, new plateId, values copied). Photo tests with fake-indexeddb: cap at 60 and pruning order, delete with last entry, `resetAllData`. Backup test: `BACKUP_TABLES` excludes `mealPhotos`, and a payload round trip contains no photo.
- Automatic (Playwright, one): flow in step 7 on the production build.
- By hand on the iPhone after deploy: take a real meal photo from the camera, check size and look, re-log a real meal, Undo.

## Risks & open questions
- The v10 upgrade is additive, but `db.ts` changes affect every user; the review checks the migration and that old data loads.
- Day + meal grouping is a guess for old entries and for `none`-meal quick-adds (all of a day's `none` entries form one plate). `plateId` fixes this for new entries.
- Phone storage can evict photos; the note says so.
- Questions for the owner:
  1. Should "Recent plates" show only plates with 2 or more foods? (yes: 2+ / no: any)
  2. Where does the add-photo button sit? (on the plate chip / in the Log food sheet / both)
  3. Should entries with meal "none" form plates too? (yes/no)

## Review checkpoints
- Token Steward: before start
- Code Reviewer: before commit (one sonnet review)
- Plain-Language Explainer: summary for owner

## In plain English
- **What you'll see:** In Log food, a new "Recent plates" row lists your meals from the last month, each with its foods and total calories.
- **What one tap does:** Tap a meal and every food in it is added to the day you're viewing, at the same meal and amount. A message says "Added N foods, Undo". Undo removes exactly those foods.
- **Optional meal photo:** You can attach a photo to a meal. It stays on your phone only and is never included in backups. Only the newest 60 are kept; adding more removes the oldest. Your phone can clear storage on its own, so a photo may disappear.
- **Before any code:** You'll see a sketch (mockup) of the row, the Undo message and the photo controls. Nothing is built until you say yes.

**You need to decide (answer each one):**
- Show "Recent plates" only for meals with 2 or more foods? (yes / no)
- Where should the add-photo button sit? (on the meal row / in the Log food sheet / both)
- Should foods logged with no meal label count as one meal? (yes / no)
- Approve the mockup once you see it? (yes / changes first)

## Approval
- [x] Approved by owner — date: 18 Dec 2026 (any meal size; photo on the meal in Eaten today; no-meal foods left out)

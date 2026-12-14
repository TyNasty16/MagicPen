# Workflow 64 — List grows from your foods
Status: Built (13 Dec 2026, not yet online)
Milestone: Post-plan feature (owner request 13 Dec 2026; follows workflow 63 Steady IDs; not in PLAN.md §5; related to My Foods and the food log)

## Ideas considered
[docs/ideas/64-list-grows-from-your-foods.md](../ideas/64-list-grows-from-your-foods.md). Chosen: approach 1 (optional, non-indexed `steadyId`; no Dexie version bump). Owner decisions 13 Dec 2026: link only, logs never create My Foods; a quiet step with no new screens is fine. Existing code: `src/db/db.ts`, `src/lib/foodResults.ts`, `src/components/FoodSheet.tsx`, `src/lib/backup/serialize.ts`.

## Goal
A built-in or brand food you save or log remembers its Steady ID, so it shows once, as Yours, even if you rename it. Backups carry the ID.

## In scope
- Optional `steadyId?: string` on `Food` (My Foods) and `FoodLogEntry`. Not indexed, so the schema stays at v9 and no migration runs.
- Set when a food is picked from the built-in or brand list, then saved or logged.
- `mergeResults` hides a built-in or brand row when a saved food has the same `steadyId`; name matching stays as the fallback.
- Backup and restore keep the field; old backups restore unchanged.

## Out of scope
- Logs creating My Foods, an "often logged" shelf, a "newer entry" note, merging duplicate saved foods (all ideas file extras).
- A Dexie version bump or an index on `steadyId`.
- IDs for Open Food Facts picks or typed foods (they have none).
- Any new screen, wording or visible control.

## Steps
1. `src/db/db.ts`: add `steadyId?: string` to `Food` and `FoodLogEntry` (not to `FoodValues`). `saveFood` finds an existing row by `steadyId` first, then by name (any case), so re-saving a renamed food updates it. Do not touch `db.version(...)` or `SCHEMA_VERSION` (stays 9).
2. `src/lib/foodSearch.ts`: `pickValues` passes the pick's `steadyId` through on `PickedValues` (field is already on `Pickable`).
3. `src/components/FoodSheet.tsx`: keep the picked `steadyId` in state (set on a new pick, cleared by a typed or Open Food Facts pick, kept when only the amount changes). Add it to the entry in `save` for both `saveFoodLog` and `saveFood`. Editing an old entry keeps its existing ID (checked in the code review).
4. `src/lib/foodResults.ts`: `mergeResults` takes `mine` as saved foods with optional `steadyId`; builds a Set of their IDs plus the existing lowercase-name Set; a brand or USDA row (ID from `brandedId` / `usdaId`) is dropped if either matches.
5. `src/lib/backup/serialize.ts`: in the shared `food()` check add `optStr(r, 'steadyId')`, so a non-string ID is rejected as unreadable. `src/lib/backup/run.ts` restore needs no change (rows go in as they are with `bulkPut`); the code review confirms it.
6. Tests (below): extend `src/lib/foodResults.test.ts` and `src/lib/backup/backup.test.ts`; the `saveFood` rename case goes in an existing test file that already opens the database (no new test file).
7. `npx tsc --noEmit -p . && npm test` once, after the review fixes (step 8); before that, run only the touched test files.
8. One diff-only code review; fix what it finds, then rerun only the touched test files.

## Acceptance criteria
- Pick a built-in food, save it to My Foods, rename it, search its original name: it shows once, as Yours.
- A saved food with no ID (typed or old) still hides a same-name built-in row.
- A log entry from a built-in pick carries its `steadyId`; logging never adds a My Food.
- An old backup (no `steadyId`) restores with all data intact.
- A new backup keeps `steadyId` on foods and log entries through backup and restore.
- A backup with a non-string `steadyId` is refused cleanly.
- `SCHEMA_VERSION` is still 9 and the `foods` index is still `'++id, name'`.
- tsc and tests pass.

## Tests
- Automatic (`backup.test.ts`): old-style backup validates and restores unchanged; new-style backup round-trips `steadyId` on `foods` and `foodLog`; numeric `steadyId` throws `unreadable`.
- Automatic (`foodResults.test.ts`): a renamed saved food (same `steadyId`, different name) still removes the built-in and brand rows; a name-only match still dedupes; no ID on either side leaves both rows.
- Automatic (existing database test file): `saveFood` with a renamed food and the same `steadyId` updates one row. Schema version 9 and the `foods` index are confirmed by the code review.
- By hand on the owner's iPhone after deploy: save a built-in food, rename it, search again (one row); restore an older backup file and check foods and log are intact.

## Risks & open questions
- Old backups and older apps: the version number is unchanged, so a new backup restores in an older app; the ID may be dropped, only the link is lost.
- Foods saved before this change have no ID, so they keep matching by name only. Re-saving from a built-in pick adds the ID. Re-save old foods that way? (yes/no)
- If a built-in ID changes in a future list release, the link quietly falls back to name. Acceptable? (yes/no)

## Review checkpoints
- Token Steward: before start (trims applied)
- Code Reviewer: before commit
- Plain-Language Explainer: summary for owner

## In plain English
- **What changes:** When you save or log a food picked from Steady's built-in or brand list, the app quietly remembers that food's fixed internal label (its "Steady ID"), even if you later rename it.
- **What you'll notice:** Searching that food's original name shows it once, under "Yours," instead of twice.
- **What stays the same:** Logging a food never adds it to My Foods. There are no new screens, buttons or wording.
- **Backups:** New backups keep the label. Older backups still restore with everything intact.
- **What could go wrong:** Foods you saved before this change have no label, so they still match by name only, until you save them again from the list. If a backup made with the new version is opened in an older app, the label may be dropped; only the link is lost, not your data.
- **Status:** Nothing is built yet. It waits for your approval.

**You need to decide:**
- Approve the plan? (yes/no)
- Should foods saved before this change pick up their link when you next save them from the list? (yes/no)
- Is it OK that if a list ID ever changes, matching quietly falls back to the name? (yes/no)

## Approval
- [x] Approved by owner — date: 13 Dec 2026 (old foods link on re-save: yes; name fallback: yes)

## Build notes
- `steadyId` (optional) is now kept on saved foods (`Food`) and food-log entries (`FoodLogEntry`). A pick from the built-in list sets it; an Open Food Facts pick or typing your own food clears it. No database version change: Dexie stores the new field as is, and SCHEMA_VERSION stays 9.
- Saving to My Foods (`saveFood` → `sameSavedFood`) updates the saved food with the same ID. If none matches, it falls back to the same name, but only when one side has no ID, so two different list foods with the same name stay two foods. Logging never creates a saved food.
- Search (`mergeResults`): a saved food whose ID matches a list row is shown in Yours even if you renamed it, and that list row is hidden. Without IDs, the old rule (same name hides it) still applies.
- Recent foods and the My Foods quick-log carry the ID through, and editing an entry keeps it. Backup: the check accepts the field (a non-string is rejected), and old backups restore unchanged.
- Known limit: saving a list food again with "Save to My Foods" ticked replaces the saved copy's name with the one in the sheet (as before this change).
- Checks: 581 tests pass, plus the new same-name cases. Playwright on the production build (4/4): a saved, renamed banana and its log entry carry `g2709224`; searching "banana raw" shows only the renamed copy, as Yours; editing the entry keeps its ID; no page errors.
- Code review (sonnet): one bug fixed. A different list food with the same name used to overwrite the saved one, and hid that row from search. Also removed a stale comment.

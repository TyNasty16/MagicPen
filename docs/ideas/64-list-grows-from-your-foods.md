# 64 — List grows from your foods

## Opening ideas — 2026-12-13

**The request, restated:** Saved My Foods keep their Steady ID (backups included), and foods you log feed the Steady list, so a repeat shows once as Yours.

### What the code does today
- `Food` (My Foods) and `FoodLogEntry` hold only the nutrition values, with no ID. `saveFood` matches by name (any case).
- `mergeResults` hides a USDA or brand row only when a saved food has the same name (ignoring case). Different wording means two rows.
- `Pickable.steadyId` exists but is not saved. The `foods` index is `'++id, name'`; the schema is at v9.
- Backup checks (`ROW_CHECKS.foods`) do not reject extra fields, so an optional `steadyId` passes today. Restore must be checked to confirm it keeps the field.

### Approaches
1. **Optional `steadyId` field, no schema bump, link only on save. Recommended.** Add `steadyId?: string` to `Food` and `FoodLogEntry`. It is not indexed, so Dexie needs no new version and there is no migration (old rows simply lack it). When you save from a built-in pick, the ID is stored. `mergeResults` hides a built-in row if a saved food has the same `steadyId`, falling back to name for old or typed foods. Logs only carry the ID; they create no My Foods. Owner sees: save a food once, and it never shows twice, even if you rename it. Pros: smallest risk to your data, backups unchanged in size and shape, old backups restore as before. Cons: needs a small matching list in memory (a Set of IDs, no lookup index); renamed foods still match. Effort S.
2. **Bump to v10 with an index on `steadyId`.** Same as 1, plus an index for fast lookup and a data migration step. Pros: queryable ("all logs of this food"). Cons: a migration touches every device's data for no visible gain now; the schema version in backups changes (an older app would refuse a newer backup: "newer"). Effort M. Only worth it once something needs to query by ID.
3. **Logs auto-create My Foods.** Every logged food also becomes a saved "Yours" entry with an ID. Owner sees: the list fills itself, with no star-tapping. Pros: the list truly "grows from use" (I-320, I-326). Cons: My Foods fills with one-off items and typos; deleting is tedious; surprises the owner; larger backups. Better as an opt-in: a "Save to My Foods?" prompt after logging the same food a second time, or a "Often logged" shelf shown only for repeats. Effort M.

### Matching: ID vs name
ID first, name as fallback. IDs survive renames and USDA wording changes, but typed foods have none, so name matching stays. Do not match by values (kcal/protein): different brands collide.

### Backup compatibility (both ways)
- Old backup into new app: foods lack `steadyId`; they restore and fall back to name matching. No change needed.
- New backup into an older app: with approach 1 the version number is unchanged, so it restores. The field may be dropped or kept; nothing breaks, you just lose the link. With approach 2 it would be refused as "newer".
- Add a test with an old-style backup, a new-style one, and a bad `steadyId` (non-string) that is rejected cleanly (`optStr` in the foods check).
- The log's own copy of values stays as is (editing a favourite never changes past logs).

### What the owner would notice
Fewer repeats in search: a built-in food you saved shows once, as Yours, even if you renamed it. Nothing else changes visibly under approach 1. Under approach 3, the Yours group grows by itself.

### Ideas you may not have thought of (optional)
- "Often logged" shelf: foods logged 3+ times offered as one-tap saves, never auto-saved.
- When a built-in food is updated in a new list release, keep your saved copy, and show a quiet "list has a newer entry" note.
- Clean-up helper: merge two My Foods that share one `steadyId`.

### Owner decisions needed
1. Link only, or also let logs create My Foods (approach 3)? Recommended: link only now, "often logged" prompt later.
2. Is the list "growing" fine as a quiet effect (no new screens) for this step?

### Watch-outs
- Data stays on the phone; the backup stays encrypted, no new third-party calls.
- No medical wording involved; no dose or eating advice.
- Needs a real-phone old-backup restore check and a v9 data-kept test, even without a version bump.
- Open Food Facts rows stay out of shipped files (licence, I-323); an OFF pick gets no `steadyId` unless matched by barcode (I-327).

## Owner decisions — 13 Dec 2026
- Link only: logs and saved foods carry the Steady ID; logs never create My Foods.
- A quiet step with no new screens is fine.

## After-build improvements — 2026-12-13

**What landed:** Saved foods and log entries keep the Steady ID, so a renamed list food shows once as Yours; backups carry it (581 tests, Playwright 4/4).

**Follow-ups**
1. **Keep your own name on re-save (I-332).** Today "Save to My Foods" puts the sheet's name over a renamed saved copy. When the ID matches, start the sheet with the saved name instead. Small, and it removes the one known limit.
2. **Quiet ID pass for old foods (I-333).** Old saved foods only gain an ID when re-saved. A one-time local pass could add it where the name matches exactly one list food. Skip ambiguous names.
3. **Old-ID to new-ID table (I-334).** If a list release changes an ID, the link falls back to name. A small table would keep it. Only worth it once an ID really changes.
4. **Merge helper (I-331, already open).** Now more useful: foods saved before the ID may duplicate ones saved after.

**Felt off:** nothing visible, which is the point, but the owner cannot tell the link works. Judge it on the iPhone (rename, search the old name, expect one row).

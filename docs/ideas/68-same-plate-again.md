# 68 — Same plate again (step B of the photo path)

## Opening ideas — 18 Dec 2026

**The request, restated:** let the owner put a whole past meal (several foods logged together) back on today's log in one tap, and optionally keep a photo of the meal on the phone only.

### What the code does today
- A log entry (`FoodLogEntry`, Dexie v9) has `date`, `meal` (breakfast/lunch/dinner/snack/none), `servings`, `createdAt` and its own copy of the values. There is no plate or group id. Today's list is flat (owner decision, workflow 27c), and new quick-adds use `meal: 'none'`. So "a meal" can only be guessed from same day + same meal label, or entries made within a minute or two of each other.
- Recent foods (`recentFoods.ts`) already re-logs one food in one tap, read from the log itself, no storage. It is single foods only.
- Undo: `UndoChip` after a water tap and a fill-undo exist, so a "Added 3 foods, Undo" chip fits the existing pattern.
- Weigh-in photos live in their own `photos` table, resized to 1080 px JPEG (~100-250 KB). The backup uses an explicit table allow-list (`BACKUP_TABLES`), so any new table is left out of backups automatically. It would still need to be cleared by Reset and deleted with its meal.

### Approaches

1. **"Recent plates" row in Log food.** Groups the last ~30 days of entries into plates and shows the latest few as chips ("Oatmeal + banana + coffee, 340 kcal"). One tap logs all of them to today. Pros: finds the repeat at the moment of logging; matches Recent foods. Cons: grouping is guessed unless entries carry a plate id. Effort M.
2. **"Log this meal again" on a past day.** Open a past day, tap the meal heading or a "Log again" button, and the foods copy to today (or to the day being viewed). Pros: intuitive for "same as Tuesday"; works with the meal label already stored. Cons: needs the day view to show meal groups (the list is flat today); hard when meals are `none`. Effort M.
3. **Named saved plates.** "Save as a plate" on any set of entries, named "Usual breakfast"; a plates list in Log food. Pros: most deliberate; photo and name belong naturally here; ideal base for a later cloud plate guess. Cons: one more thing to manage; new table; slower to be useful. Effort L.
4. **Photo layer (optional add-on to any of the above).** A small "Add photo" on a plate, stored on the phone in a new `mealPhotos` table, resized to ~720 px, with a cap (see below). Shown as a thumbnail on the plate chip. Effort S-M on top.

**Recommended: 1 + a light plate id, with the photo as a second, separate step.** Add an optional `plateId` on entries logged together (non-indexed field, so no schema bump). Old entries fall back to grouping by day + meal label + createdAt within 5 minutes. This delivers the owner's core ask (one tap) fastest and leaves room for named plates (3) later.

### Data changes
- Plate id: optional field on `FoodLogEntry`; **no schema bump**. Backups carry it harmlessly.
- Photo: new `mealPhotos` table (plateId or entry date+meal key, blob, createdAt) = **schema v10**, additive only. Needs an `restore` check that older backups still load, and Reset/delete-meal cleanup.
- Cap: long edge 720 px, JPEG ~0.7 (~60-120 KB), at most ~60 photos (about 5-7 MB), oldest dropped after asking. iPhone Safari can evict storage, so tell the owner photos may vanish.
- Backup: no change (allow-list already excludes new tables); keep that rule in a test.

### Fresh ideas (optional)
- "Log again" with a servings nudge: tap, and the foods go in at last-used servings; a chip lets you tap "x1.5" for the whole plate.
- Show a plate's photo beside the entry when you scan the day, so it doubles as a food diary.
- Use stored meal photos as the examples for the later cloud plate guess (I-254 feeds change 67 option 3), with each photo sent only when the owner taps guess.

### Open questions for the owner
1. Plates by guess (today's entries, grouped) or an explicit "these go together" step?
2. Photo now, or one-tap repeat first and photo later (recommended)?
3. Log to today only, or also to a chosen day?
4. Is a ~60-photo cap, with a "may be lost if the phone clears storage" note, acceptable?

### Watch-outs
- Product rules: photos on the phone only, never in backups, doctor report or sharing; no medical wording needed. Re-logging copies foods only, with no advice.
- Do not call the feature a "recommendation"; it only repeats what the owner ate.
- Cost $0; no network.
- Reset and "delete meal" must remove photos; Settings storage figure should count them.

## After build (closing pass) — 18 Dec 2026

**What landed:** a text-only "Recent plates" row in Log food (last 30 days, deduped, excluding the viewed day) that re-logs a whole meal in one tap with an "Added N foods · Undo" chip; Eaten today groups meals under headings; optional on-phone meal photo (720 px, newest 60 kept, never in backups).

**Improvements and follow-ups**
1. **Longer Undo (I-358).** 5 s is short for a tap you may only notice a moment later. Keep it until the next tap or about 10 s, and change the water Undo with it so they stay alike.
2. **Photo count in Settings storage (I-359).** Shows how much room the photos take, so the 60-photo cap is not a surprise.
3. **Database tests for photo pruning (I-360).** The delete-with-last-food and restore rules are only checked by hand. A dev-only fake-indexeddb would protect them.
4. **Hide a plate from Recent plates (I-361).** A one-off restaurant meal can crowd the row; a long-press "Not this one" would clear it.

**Still open from the opening pass:** named saved plates (I-356) and a servings nudge for a whole plate (I-357).

**Felt off:** nothing found in the build notes. Worth checking on the real phone: that the meal heading does not make a day with many meals feel long, and that the one-time photo note wording reads calmly.

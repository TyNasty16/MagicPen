# Workflow 70 — Speak what you ate
Status: Built (24 Dec 2026; code review fixed; not yet online)
Milestone: Post-plan feature (owner request 23 Dec 2026; not in PLAN.md §5; related to Log food, My Foods, Recent foods and the food list from workflows 63 to 65)

## Ideas considered
[docs/ideas/70-speak-what-you-ate.md](../ideas/70-speak-what-you-ate.md) (builders read only its approaches and recommendation). Chosen: approach A (a "Say it" text box plus an on-phone parser plus a check screen). The iPhone keyboard mic does the speech, so there is no speech code in Steady. B (in-app mic button), C (on-phone speech model) and D (cloud AI key, tabled in change 69) are not built. Existing code: `src/components/FoodSheet.tsx`, `src/components/LabelPanel.tsx` (check-screen pattern), `src/lib/foodSearch.ts` (`searchFoods`, `portionsOf`, `pickValues`), `src/lib/recentFoods.ts`, `src/lib/plates.ts` (`newPlateId`), `src/lib/nutrition.ts`, `public/data/usda-foods.json` (rows are `[name, kcal, protein, carbs, fat, …, [portion label, grams]…]`).

## Goal
Type or dictate a sentence such as "two eggs and a slice of toast for breakfast", check the foods Steady finds, and log them as one meal with Undo. Everything runs on the phone.

## In scope
- A "Say it" text box in the Log food sheet. The owner types or taps the iPhone keyboard mic, then taps "Find foods".
- `src/lib/sayParser.ts`: pure on-phone parser (no AI, no key, no network). It splits on "and", commas, "with" and "then". It reads amounts ("a", "two", "half", "1.5", "a couple of"), units (cup, slice, tablespoon, teaspoon, gram, ounce, bowl, piece), sizes (small, medium, large) and a meal word ("for breakfast", "at lunch").
- Matching order: the owner's own foods first (My Foods, Recent foods), then the Steady food list using each food's stored portions. A portion that is a guess (such as "a bowl") is marked "assumed".
- `src/components/SayPanel.tsx`: check screen headed "Is this what you ate?", built on the `LabelPanel` / plate-check pattern. Each line can be swapped, have its amount changed, or be removed. Foods can be added, and the meal picked. The button reads "Log N foods".
- All foods from one check screen share one `plateId` (as in change 68). "Added N foods, Undo" removes exactly those entries.
- Unmatched phrases are shown plainly ("Not found: 'chicken tikka'") with a "search" button that opens the normal food search. No numbers are invented.
- A short note that keyboard dictation is Apple's feature. Exact wording comes from Apple's own privacy text, not from memory.

## Out of scope
- An in-app mic button, an on-phone speech model, cloud AI or any key.
- "Yesterday" or other dates. Phrase memory ("my yoghurt" = the one you picked). "Add to" mode. "Same as yesterday" via Recent plates.
- Photos. Any advice wording: the app only shows what was said and what the list says.
- Changes to CLAUDE.md rules, the schema or backups. No new data file (word lists live in the parser).

## Steps
1. Mockup (one): static HTML of the Say it box in Log food, the check screen (matched lines, an "assumed" portion, a "Not found" line with search, meal picker, "Log N foods") and the Undo chip. Reuse the existing Log food and LabelPanel styles; no new styles. Send to the owner with the open questions in the same card round; wait for a yes or changes before any UI code.
2. `src/lib/sayParser.ts` and `src/lib/sayParser.test.ts`. The parser covers splitting, number words, units, sizes and the meal word. It matches against a supplied list of own foods and the food list, via `searchFoods` and `portionsOf` from `src/lib/foodSearch.ts`, and returns lines `{phrase, food?, grams, portionLabel, assumed, meal?}`. Own foods beat the list on a name clash. Grams and kcal are computed with the existing `pickValues` and `src/lib/nutrition.ts`. Written in the same pass: a test table of about 12 sample sentences, one per rule (amount, unit, size, "and" list, meal word, misspelling, unmatched, own-food-beats-list). Each row gives the expected food, grams and meal.
3. `src/components/SayPanel.tsx`: state and UI per the approved mockup. It takes the parsed lines and edits them, and on "Log N foods" writes entries with one `newPlateId()`, then shows `UndoChip`. Grep `LabelPanel` for the check-screen pattern instead of reading it whole.
4. `src/components/FoodSheet.tsx`: add the Say it box and open `SayPanel`. Grep for the Scan and Label entry points and the entry-saving code; read only those parts.
5. `npx tsc --noEmit -p . && npm test`, once, after the final fixes. Then one Playwright check on the production build (scratchpad script): type "two eggs and a banana for breakfast", check two lines, change one amount, log, see both entries under breakfast, Undo removes both, no console errors.
6. One sonnet code review of the diff. Fix what it finds.

## Acceptance criteria
- Typing "two eggs and a banana for breakfast" shows two lines, an eggs line of 2 eggs and a banana line, with the meal set to breakfast. "Log 2 foods" adds both under breakfast on the viewed day.
- A food in My Foods is chosen over a list food with the same name.
- A phrase with no match appears as "Not found" with a search button and is not logged unless the owner adds a food for it.
- A line using a guessed portion shows "assumed". Changing its amount updates kcal and macros.
- Nothing is logged until "Log N foods" is tapped. Undo removes exactly the entries just added.
- No network request is made by the parser or the check screen. Existing Scan, Label, search, Recent foods and Recent plates still work, and tsc and all tests pass.

## Tests
- Automatic (unit): the sentence table in `sayParser.test.ts`. A wrong guess found later becomes a new table row.
- Automatic (Playwright, one): the flow in step 5 on the production build.
- By hand on the iPhone after deploy: dictate three real meals with the keyboard mic, check the lines, log, Undo.

## Risks & open questions
- Mixed dishes ("lasagne") and restaurant meals match only if the list has a close entry, so they often land in "Not found". The check screen is the safety net.
- Dictation mistakes ("pear" and "pair") happen. The sentence stays editable before "Find foods".
- Keyboard dictation may use Apple's servers on some phones. The in-app note needs Apple's own wording as its source (one lookup only).
- Questions for the owner:
  1. Keep the sentence you said (text only, on the phone) with the logged entries, or discard it after logging? (keep / discard)
  2. Where does the Say it box go? (top of Log food / next to Scan and Label)
  3. Is the keyboard mic, one extra tap, fine for version one? (yes / want an in-app mic)

## In plain English

- **What you'll do:** tap "Say it" in Log food, tap the microphone on the iPhone keyboard, and say your meal, for example "two eggs and a banana for breakfast."
- **What Steady does:** it works out the foods and amounts on your phone. There is no AI and no key, and Steady sends nothing anywhere.
- **Apple's part:** the keyboard microphone turns your voice into text. That is Apple's feature, so Apple's own privacy wording applies to it.
- **You check first:** nothing is logged straight away. You see each food and amount on a check screen, can change, remove or add lines, and pick the meal. Only "Log N foods" saves them, and Undo removes them all.
- **What it won't do well:** mixed dishes (such as lasagne) and restaurant meals will often show "Not found". You can then search for the food yourself.
- **Left out for now:** saying dates like "yesterday", and a microphone button inside the app. The keyboard microphone is used instead.
- **Next step:** you'll see a simple picture (mockup) of the screens first. Nothing gets built until you say yes.

## Approval
- [ ] Approved by owner — date:

# Workflow 69 — Plate guess with your own key
Status: Tabled (owner, 19 Dec 2026: "I still don't want to add the key into the app. Let's put this idea aside for now and review later." Plan was approved 18 Dec with Sonnet 5.5, AI estimate marked for unmatched foods, button in Log food only; mockup made incl. revised Settings with a "How to get a key" guide; nothing built, CLAUDE.md unchanged.)
Milestone: Post-plan feature (owner request 18 Dec 2026, step C of the photo-macros path after workflows 63 to 68; not in PLAN.md §5; changes two product rules in CLAUDE.md)

## Ideas considered
[docs/ideas/69-plate-guess-own-key.md](../ideas/69-plate-guess-own-key.md) (builders: read its approach and "chosen" sections only), building on [67-plate-guess-decision.md](../ideas/67-plate-guess-decision.md) (owner chose cloud AI, own key, opt-in, off by default, photo straight from phone to provider, no proxy). Chosen: approach A (AI names foods and amounts through a fixed JSON shape; Steady's own food list computes the macros) with button placement D1 (Log food sheet). Rejected: B (AI-supplied macros), C (AI estimates, unverified; deferred), E (key screen only). Existing code: `src/components/FoodSheet.tsx`, `src/components/LabelPanel.tsx` (check-screen pattern), `src/lib/foodSearch.ts`, `src/lib/image.ts`, `src/lib/csp.ts`, `src/lib/security11.test.ts`, `src/db/db.ts` (`UI_KEYS`, `resetAllData`), `src/lib/backup/serialize.ts`, `src/pages/Settings.tsx`.

## Goal
Optionally take a photo of a meal, let an AI guess the foods and amounts, check and edit the guess on a check screen, then log it. The app only logs; it never advises.

## In scope
- **Rule change (needs owner approval with this plan).** Before and after, for CLAUDE.md "Product rules":
  - Data rule, before: "Health data is stored on the device. It leaves the phone only as (1) an encrypted backup, made on the phone with the owner's password and sent to the owner's own Dropbox app folder (never photos, never the password), and (2) files the owner chooses to share, such as the doctor report. The Dropbox App secret is never used. No analytics. No third-party calls except the Open Food Facts food search and Dropbox (sign-in and backup only)."
  - Data rule, after: "Health data is stored on the device. It leaves the phone only as (1) an encrypted backup to the owner's own Dropbox app folder (never photos, never the password), (2) files the owner chooses to share, and (3) only if the owner turns on Plate guess in Settings, and only when they tap Guess: the one meal photo being guessed and a fixed instruction text, sent straight from the phone to Anthropic using the owner's own API key. No name, weight, dose, symptom or other log data is sent. The key is stored on the phone only, never in a backup. The Dropbox App secret is never used. No analytics. No other third-party calls except the Open Food Facts food search and Dropbox (sign-in and backup only)."
  - Cost rule, before: "Keep cost at $0/month."
  - Cost rule, after: "The app costs $0/month to run. Plate guess, off by default, is paid by the owner directly to the provider, expected under about $1 a month; the owner sets a spend limit in the provider console."
  - In plain terms: the only new thing that leaves the phone is one meal photo plus a fixed instruction text, only when you tap Guess, to Anthropic, with your own key. Never your name, weight, doses or other health data. You pay Anthropic directly; Steady itself stays $0.
- Settings "Plate guess" section: off by default; paste key (masked); "Remove key" button; plain note that it is your own bill, with a tip to set a monthly spend limit in the provider console. Key stored on the phone only, in its own storage key (not in `UI_KEYS`, not in any backup table), cleared by "Reset all data".
- First-use notice (like Open Food Facts): what is sent, to whom, that Anthropic's own retention rules apply (wording sourced after the retention check below), Cancel sends nothing.
- "Guess" button in the Log food sheet beside Scan and Label: photo from the camera, resized (about 720 px, `src/lib/image.ts`), sent only on tap. Hidden when off or no key; disabled offline ("Needs a connection").
- Model: the one the owner picks (question 1), set in code (no Settings control).
- Call via the official `@anthropic-ai/sdk` (kept over a hand-written request, per Anthropic's guidance: typed errors and request shapes stay correct as the API changes), lazily loaded (dynamic import, only when Guess is tapped), `dangerouslyAllowBrowser: true`, structured output through `output_config.format` (JSON schema: list of food name, grams or standard portion, confidence word, and the AI's own per-food estimate of calories, protein, carbs and fat, used only when the food has no match in the list). One call per tap, no retries or loops, Cancel while waiting.
- Check screen like the label reader: each guessed food is matched to the Steady food list (built-in USDA, standard portions, My Foods); macros are computed by the app; rows editable (swap match, change amount, delete, add by search) before "Log". Nothing logs by itself. Wording: "Guess, check before you log". No advice, no targets.
- Failure handling: `stop_reason` refusal, bad key (401), rate limit or billing (429), offline, empty result ("Nothing found in this photo", search as the way forward). Plain messages, link to Settings.
- CSP: `connect-src` adds `https://api.anthropic.com` only.

## Out of scope
- AI-supplied calories or macros for foods that match the list (the list's numbers always win).
- "Guess" on a meal photo in Eaten today (D2); model comparison tooling; a guesses-this-month counter; "Test my key" button.
- Other providers (OpenAI, Google); any server or proxy of ours.
- Matching against Recent plates first; portion advice, dose logic, health claims.

## Steps
1. **Retention check (before approval).** Done in part (18 Dec): Anthropic's "API and data retention" page says "Retained data is never used for model training without your express permission." The retention period itself is on Anthropic's commercial data-retention page (privacy.claude.com), which this session cannot open; the owner checks it there (link in "In plain English") before approving. The notice quotes the sourced wording.
2. **Mockup (one).** Static HTML of: the Settings key screen, first-use notice, Guess button in Log food, check screen (including an "AI estimate, unverified" row for a food with no match, and the error notes). No Eaten-today placement. Send to the owner; wait for a yes or changes before any UI code.
3. `src/lib/plateGuess.ts` and `src/lib/plateGuess.test.ts` (new): fixed instruction text, JSON schema, response parser (ignores anything outside the schema, handles refusal, empty), `matchGuessToFoods` (name to food-list row plus amount to grams or portion, no match returns "unmatched"), and get/set/remove key in `localStorage` under its own storage key.
4. `src/db/db.ts`: add the key's storage key to the `resetAllData` clear list only (not `UI_KEYS`).
5. `package.json`: add `@anthropic-ai/sdk`. `src/lib/plateGuessClient.ts` (new): lazy `import()` of the SDK, one `messages.create` call with the image and `output_config.format`, mapped errors, abort on Cancel.
6. `src/lib/csp.ts`: add `https://api.anthropic.com` to `connect-src`. `src/lib/security11.test.ts`: update the pinned string deliberately (this is the CSP test; no separate one). Check `index.html` / `vite.config.ts` carry the same policy.
7. `src/pages/Settings.tsx`: Plate guess section and notice, per the approved mockup.
8. `src/components/PlateGuessPanel.tsx` (new) and a small change in `src/components/FoodSheet.tsx`: Guess button, wait line with Cancel, check screen reusing the `LabelPanel.tsx` pattern; stamps `plateId` like other Log food entries.
9. `CLAUDE.md`: apply the approved rule wording in the same commit as the code (only after the owner approves it).
10. `npx tsc --noEmit -p . && npm test` once, after all code edits (steps 3–8 don't run the suite); one Playwright check on the production build with the API mocked by `page.route`; no console errors.
11. One code review of the diff (including that no key or photo is logged or stored). Fix what it finds.

## Acceptance criteria
- Plate guess is off by default; with it off or no key, no Guess button shows and no request to the provider is ever made.
- Tapping Guess the first time shows the notice; Cancel sends nothing.
- The request body holds only the resized photo and the fixed instruction text; no name, weight, dose or log data.
- A mocked reply of "grilled chicken, 120 g; rice, 1 cup" shows two rows with macros from the Steady list; editing an amount changes the macros; "Log" adds the entries; leaving without Log adds nothing.
- An unmatched food shows the AI's own numbers, marked "AI estimate, unverified" (amber, like the label reader's unsure marks), with "search instead" to swap in a list food; a food that matches always uses the list's numbers.
- Refusal, bad key, rate limit, offline and empty each show a plain message; no retry loop.
- A backup payload contains no key; "Remove key" and "Reset all data" both clear it.
- The request uses the model the owner chose (question 1).
- `connect-src` contains `https://api.anthropic.com` and no other new host; tsc and all tests pass.

## Tests
- Automatic (unit): prompt/schema parsing (valid, extra fields ignored, refusal, empty; one line for malformed), matching guesses to the food list (exact, loose, unmatched, portion vs grams), one line for the key helpers, backup excludes the key (`BACKUP_TABLES` and a payload round trip), `resetAllData` clears it, the updated CSP string in `security11.test.ts`. No real API calls anywhere; the client is mocked.
- Automatic (Playwright, one): flow in step 10 with `page.route` answering for `api.anthropic.com`.
- By hand on the iPhone with the owner's real key: a real plate photo, check the guess, edit, log; remove the key; confirm no Guess button; confirm offline message.

## Risks & open questions
- First photo to leave the phone and a new third party; the owner must approve the rule wording above.
- Provider retention of API inputs is unverified (step 1); the notice cannot be written until it is confirmed.
- A key in the browser can be read by anyone using the phone or a script on the page; mitigated by CSP `script-src 'self'`, key kept apart from backup tables, "Remove key".
- Name matching may pick the wrong list row; the owner can swap it. Mixed dishes may match loosely.
- Prices and model names change; costs below are estimates from Anthropic's public docs (about 90 photos a month), check again before building.
- Questions for the owner:
  1. Model (set in code; changing it later is a small change)? Haiku 5.5 (about $0.05 a month, weakest on mixed plates) / Sonnet 5.5 (about $0.85 a month, suggested default) / Opus 5.5 (about $1.70 a month).
  2. A food with no match: leave blank for you to search (suggested) / show an AI-estimated number marked unverified?
  3. Guess button: Log food only (suggested) / also on the meal photo in Eaten today?
  4. Approve the two rule wordings (data rule and cost rule) as shown above? (yes / changes first)

## Review checkpoints
- Token Steward: before start
- Code Reviewer: before commit
- Plain-Language Explainer: summary for owner

## In plain English

- **What you'd see:** A "Guess" button in the Log food sheet, next to Scan and Label. It is off by default. It appears only after you turn on Plate guess in Settings and paste your own key.
- **What one Guess does:** You photograph a meal. The AI names the foods and rough amounts. Steady matches them to its own food list and works out the calories and macros. You check and edit the list, then tap Log. Nothing is logged by itself.
- **What leaves the phone:** Only the one meal photo (shrunk) and a fixed instruction, sent to Anthropic, only when you tap Guess. Never your name, weight, doses or other health data. Your key never goes into a backup.
- **Cost:** You pay Anthropic directly; Steady stays $0. Estimates for about 90 photos a month: Haiku 5.5 about $0.05, Sonnet 5.5 about $0.85, Opus 5.5 about $1.70. Set a monthly spend limit in the Anthropic console. Prices change, so these get rechecked before building.
- **Privacy check you must do:** Anthropic's docs say your data is never used for training without your permission. How long they keep the photos is not confirmed here. Check at https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data before approving.
- **Two written rules change (CLAUDE.md):**
  - Data rule: adds that a meal photo and a fixed instruction go to Anthropic, only if you turn it on and tap Guess, using your own key. Nothing else about you leaves.
  - Cost rule: "$0/month" becomes "Steady costs $0 to run; Plate guess is paid by you directly to the provider, expected under about $1 a month."
- Nothing gets built until you approve, and you see a mockup first.

**You need to decide**
1. Which AI model: Haiku 5.5, Sonnet 5.5 (suggested), or Opus 5.5?
2. A food with no match: left blank for you to search (suggested), or an AI-estimated number marked unverified?
3. Guess button: Log food only (suggested), or also on the meal photo in Eaten today?
4. Approve the two rule wordings above, after you check the retention page?

## Approval
- [x] Approved by owner — date: 18 Dec 2026 (rule wording approved; owner asked whether their Claude plan covers the API cost: it doesn't, the API is billed separately in Anthropic's Console)

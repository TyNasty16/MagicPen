# 69 — Plate guess with your own key

Words only. Nothing is built from this without your approval of the plan. Figures marked (W) come from Anthropic's public docs read on 18 Dec 2026; check again before building. Builds on `67-plate-guess-decision.md` (you chose option 3: cloud AI, your own key, opt-in, off by default, photo goes straight from the phone to the provider; the proxy was rejected).

## Opening ideas — 18 Dec 2026

**The request, restated:** Take a photo of a meal, let an AI guess the foods and amounts, check and edit the guess, then log it, with the app only logging and never advising.

## What every approach shares
- Browser-only call is possible: Anthropic's TypeScript SDK with `dangerouslyAllowBrowser: true` (W). No server of ours.
- `connect-src` in `src/lib/csp.ts` must add `https://api.anthropic.com`. `security11.test.ts` pins the policy, so that test is changed on purpose.
- Key lives on the phone only (like the Dropbox token), never in the encrypted backup, shown masked, with a "Remove key" button. Reset clears it.
- Photo is resized (the 720 px meal photo from change 68 is enough) and sent only when you tap "Guess". Sent: the photo and a fixed instruction text. Not sent: your name, weight, doses, symptoms, other logs.
- The result always lands on an edit screen, like the label reader: foods and amounts you can change, delete or add to before "Log". Nothing is logged by itself.

## Approaches

**A. AI names foods and amounts, the app looks up the numbers (hybrid, my pick)**
- AI returns a short list: food name, an amount in grams or a standard portion, and a confidence word. No calories. The app matches each name to the Steady food list (built-in USDA, standard portions from change 65, plus My Foods) and computes the macros itself.
- You see: a list of rows "Grilled chicken · 1 piece · tap to change", with the usual portion buttons. A row that finds no match shows "No match, search" and opens the normal search.
- Pros: numbers come from your own sourced data, one trusted number path, matches the app's rule that the model never supplies nutrition. Cons: name matching can pick the wrong list row (you can swap it); mixed dishes ("stir fry") may match loosely. Effort: M-L.

**B. AI returns calories and macros directly**
- You see one total for the plate. Pros: simplest, handles mixed dishes. Cons: unsourced numbers that look exact, cannot be traced to a list row, hard to edit sensibly, against the app's "numbers from a source" habit. Effort: M. Not recommended.

**C. Hybrid with a fallback: A, but if a name has no match, offer the AI's own estimate as a clearly marked "AI estimate, unverified" My Food draft**
- Pros: no dead ends. Cons: re-introduces unsourced numbers; needs wording care. Effort: L. Consider only after A has been used for a while.

**D. Where the button lives (applies to A)**
- D1: a "Guess" button in the Log food sheet beside Scan and Label (fresh photo, as the label reader works).
- D2: "Guess" on a meal's photo in Eaten today (uses the photo you already attached via change 68).
- Recommend D1 first, with D2 as a small follow-up: one entry point, same check screen, no changes to meal grouping. Both together is cheap once the screen exists.

**E. Keep your plan tabled / only the key and a test screen first**
- Build only the Settings part (key, notice, "test the key") and ship the guess later. Pros: safest first step on the rule change. Cons: nothing visible to you yet.

## Model choice (your decision, I recommend a quick test)
At about 3 photos a day (about 90 a month), about 1,650 input tokens and 600 output tokens each (W):
- Claude Haiku 5.5: about $0.0005 a photo, about $0.05 a month. Cheapest; weakest on mixed plates.
- Claude Sonnet 5.5: about $0.009 a photo, about $0.85 a month. Likely the best balance.
- Claude Opus 5.5: about $0.02 a photo, about $1.70 a month. Most careful; probably more than a plate needs.
Suggest: start with Sonnet, and let you try 10 of your own plates on Haiku and Sonnet before settling. A model switch in Settings would let you change later without a new release.
Other providers (OpenAI, Google) would each need their own key and terms; not planned.

## Rule changes (exact wording proposed for CLAUDE.md, for your approval)
Replace the data rule with: "Health data is stored on the device. It leaves the phone only as (1) an encrypted backup to the owner's own Dropbox app folder (never photos, never the password), (2) files the owner chooses to share, and (3) only if the owner turns on Plate guess in Settings, and only when they tap Guess: the one meal photo being guessed and a fixed instruction text, sent straight from the phone to Anthropic using the owner's own API key. No name, weight, dose, symptom or other log data is sent. The key is stored on the phone only, never in a backup. No analytics. No other third-party calls except the Open Food Facts food search and Dropbox."
Replace the cost rule with: "The app costs $0/month to run. Plate guess, off by default, is paid by the owner directly to the provider, expected under about $1 a month; the owner sets a spend limit in the provider console."

## Safety and wording
- The screen says "Guess" and "check before you log", never "you ate" or "you should eat". Amounts are always editable. No advice, no health claims, no targets in the result.
- The AI is told to name foods only; the app ignores anything else it returns. Structured output (a fixed JSON shape) means no free text reaches the screen.
- First-use notice, like Open Food Facts: what is sent, to whom, that the provider's own retention rules apply, Cancel sends nothing. Provider retention of API inputs is NOT verified (the page was blocked); this must be confirmed and written into the notice before approval. Needs sourced wording.

## Failure cases
- No key / key removed: "Guess" button is hidden or shows "Add your key in Settings".
- Offline: button disabled with "Needs a connection". Normal logging is unchanged.
- Bad key or limit hit (401, 429, billing): plain note "The provider did not accept the key" / "Limit reached", with a link to Settings. No retry loop.
- Refusal, empty or "no food seen": "Nothing found in this photo" with search as the way forward.
- Slow call: show a wait line and a Cancel; photo is dropped from memory afterwards.
- Runaway bill: the app sends one photo per tap, and can't loop. Still, the owner sets a monthly spend limit in the provider console; the notice says so.

## Ideas you may not have thought of (optional)
- Match the guess to your own past foods and Recent plates first, then the built-in list (more accurate for your usual meals).
- A small "photos guessed this month: 12" counter in Settings (count only, no money figures, since prices change).
- A "Test my key" button that sends a one-word text, not a photo.

## Watch-outs
- This is the first photo to leave the phone, and a new third party. Needs your explicit approval of the rule wording above.
- A key in the browser can be read by anyone using that phone or by a script on the page: the CSP (`script-src 'self'`) helps; the key must be stored apart from the backup table.
- Never show model-supplied nutrition. Never recommend portions.
- Settings must say plainly this is your own bill.

## Recommended direction
**A + D1 + Sonnet by default, off by default, with a Settings key screen and first-use notice; D2 and model comparison as follow-ups.**

## Questions for the owner
1. Approve the two rule wordings above (photo to Anthropic on tap, key on the phone; cost paid by you)?
2. Which model to start with: Sonnet (suggested), Haiku, or test both on 10 of your plates first?
3. Button in the Log food sheet only first, or also on Eaten today's meal photo now?
4. When a food has no match in the list, may the AI offer its own number marked "unverified" (approach C), or must you search by hand?
5. Is Claude the only provider, or do you want others kept open?

## Owner decision — 19 Dec 2026
Tabled before building. The owner doesn't want to put an API key into the app. The approved plan, the mockups (Settings with and without a key, the "How to get a key" guide, the one-time notice, the Guess button and the check screen) and the rule wording stay in `docs/workflows/69-plate-guess-own-key.md` for a later review. CLAUDE.md is unchanged. Note: the owner's Claude plan doesn't cover API use (separate Console billing). Possible later routes: Apple's on-phone tools in the App Store version (I-258), or a key-free option if one appears.

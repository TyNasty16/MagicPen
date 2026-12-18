# 67 — Plate-photo guess: where are photos read? (decision write-up)

Decision only. Nothing is built from this without a new request. Figures marked (W) come from "web search, 18 Dec 2026, to verify before building".

## Opening ideas — 18 Dec 2026

**The request, restated:** You want to snap a plate, get dish suggestions, confirm them, then take portion and macros from the Steady food list, and you need to decide where the photo is read.

**Shared fact, true for every option:** a photo suggests WHAT is on the plate, not HOW MUCH. In every option the app proposes dishes and you confirm the amount with the standard portion buttons (change 65). Macros always come from the Steady list, never from the model. The guess is a shortcut to the right food row, not a measurement.

### Option 1 — On the phone, general model matching names (web app)
- **What it is:** a general open image model (CLIP, MIT, or SigLIP, Apache 2.0; both licences to verify) compares the photo with the names in the Steady list. No food-photo training of our own, so the Food-101 licence problem (change 52) does not arise.
- **Accuracy:** an open benchmark reports roughly 10-12% error for these models on food (W; metric not defined, treat as "good but not exact"). Expect the right dish in the top 3-5 suggestions most times for plain foods, weaker for mixed plates and homemade dishes.
- **Cost:** $0.
- **Privacy and rules:** no change. Photo stays on the phone.
- **Download:** large versions are hundreds of MB (W). Small or quantized ones are smaller but less accurate. Heavy for a web app, and it would be a first-use download like the label reader (3.5 MB).
- **Effort:** L. **Risks:** slow on older iPhones; Safari memory limits; suggestions that look confident but are wrong; model licence must be checked per file.

### Option 2 — App Store version, on-device model later
- **What it is:** in the future App Store build, use Apple's Core ML or a small vision-language model (a 2026 study ran Qwen3-VL-4B at 4-bit offline on an iPad, about 2-3 GB (W); licence to check).
- **Accuracy:** best of the free options; can name mixed dishes, not just single foods.
- **Cost:** $0 beyond the App Store plan already needed.
- **Privacy and rules:** none; stays on the phone.
- **Download:** about 2-3 GB, so an optional download.
- **Effort:** L, and blocked until the App Store version exists. **Risks:** storage and battery; model licence; phone age.

### Option 3 — Cloud API with your own key on the phone
- **What it is:** you paste your own provider key in Settings; the photo goes from the phone straight to the provider (for example Claude Haiku).
- **Accuracy:** the best guesses of all options, including mixed dishes.
- **Cost:** about $0.001-0.003 a photo, so roughly $0.10-0.30 a month at 3 photos a day (W). Not $0, but you control it. Needs your OK to bend the $0 rule, or a free provider tier.
- **Privacy and rules:** meal photos leave the phone. Needs an explicit rule change: a new third party, photos sent, a key stored on the device (and kept out of backups). Needs a first-use notice, like the Open Food Facts one.
- **Download:** none. **Effort:** M. **Risks:** key leakage on a shared phone; provider terms on photo retention (verify); needs internet.

### Option 4 — Cloud via a small proxy
- **What it is:** a free-tier server holds the key; the app calls the proxy.
- **Accuracy:** same as Option 3.
- **Cost:** hosting $0, but anyone who finds the proxy could run up your bill; needs rate limits and a spend cap.
- **Privacy and rules:** same as Option 3, plus your photos pass through a second party you run.
- **Effort:** L. **Risks:** the worst of both: cost exposure and more moving parts. Also breaks "no server" simplicity.

### Option 5 — Keep it tabled
- **What it is:** do not read photos. Do the cheap parts instead: "same plate as last time" (I-257) and an optional on-phone meal photo (I-254) while you pick foods from search.
- **Accuracy:** not applicable; you pick.
- **Cost, privacy, rules:** $0, no change.
- **Effort:** S-M. **Risks:** none; it just does not guess.

### Recommendation
**Option 5 now, Option 2 later.** Take step B (same plate again, plus the optional on-phone photo) next. It delivers most of the daily value with no rule change. Revisit photo reading when the App Store version exists, where a model can run on the phone. Reason: Option 1's size is too heavy for a web app and still wrong often; Options 3-4 break your privacy and $0 rules for a guess you must correct anyway.

If you want a guess sooner, the next-best is **Option 3 as an opt-in switch, off by default**, with your own key and a clear first-use notice. It is the only one that is actually good today.

### Ideas you may not have thought of (optional)
- Photo as a memory aid only: a thumbnail on the log entry, no reading at all (I-254).
- "Looks like your usual": match a new photo only against your own past photos (I-259), which keeps the model small and the list short.
- A trial of Option 1 with a tiny model on 20 of your own plates, to measure the real hit rate before committing.

### Watch-outs
- Photos are health-adjacent data: Options 3 and 4 need a rule change in CLAUDE.md and a plain privacy notice.
- Never show the model's calorie or macro numbers; only Steady list rows.
- Portion size stays user-confirmed; no wording like "you ate" or "you should eat".
- Model licences (CLIP MIT, SigLIP Apache 2.0, Qwen3-VL) are unverified; check the exact weights file before any plan.
- Provider terms (photo retention, training use) must be checked for Options 3 and 4.

### Decision list for the owner
1. May meal photos ever leave the phone? (Yes = Option 3 possible; No = Options 1, 2, 5.)
2. If yes: is about $0.10-0.30 a month acceptable, using your own key?
3. Should the proxy (Option 4) be ruled out? (Recommended: yes.)
4. Do you want the on-phone general model tried in the web app despite the size (Option 1), or wait for the App Store version?
5. Take step B (same plate again, optional photo) next while you decide?

## Owner decision — 18 Dec 2026
- Plate guess: **option 3, cloud with the owner's own key on the phone** (opt-in, off by default, photo goes straight from the phone to the provider). This changes the product rules (photos leaving the phone, a third-party call, a small monthly cost), so it gets its own workflow with the exact CLAUDE.md rule change for the owner's approval before anything is built. Option 4 (proxy) is not chosen.
- Step B (same plate again, plus an optional meal photo kept on the phone) is planned first, as change 68.

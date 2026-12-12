# 53 - Own food photo inventory (ideas)

## Opening ideas - 2026-12-10

**The request, restated:** build our own running list of foods and photos that the app learns from, instead of relying on someone else's training photos.

**Feasibility verdict (honest):** A shared pool across many users is not feasible under today's rules; it would be a different product. A personal version, where the phone learns only from the owner's own photos, is feasible, $0 and fits every rule. It only ever knows foods you have already logged with a photo, so it helps with repeat meals, not new ones.

## Approaches

1. **Shared inventory across users.** People upload photos to a common pool and a model is trained centrally.
 - Owner sees: a community food library that improves for everyone.
 - Needs: a server, accounts, photo storage, moderation, uploader consent and licensing, training compute.
 - Cons: breaks on-phone data, $0/month, no third-party calls and the no-accounts design. Health-adjacent photos leaving the phone. Large ongoing work and legal duty.
 - Effort: L+. **Not recommended.**

2. **Personal "learns from my photos" on the phone.** When you log a food with a photo, the phone stores a small numeric fingerprint (image embedding) with that food. A new photo suggests your closest past foods ("looks like your Greek yogurt bowl, 12 Mar"). You confirm and set the amount.
 - Pros: private, $0, gets better with use, fingerprints are tiny, photos can be optional or kept on the phone only. Repeat meals are where it shines, and GLP-1 users often eat similar meals.
 - Cons: needs a general image-feature model on-device (a few MB to tens of MB download). Cold start: useless until some foods are logged. Does not judge portion size.
 - Licence: pick a model under Apache-2.0 or MIT, and check its training data too. Many are trained on ImageNet or web data, which raises a similar question to Food-101, so a licence check is step 1.
 - Effort: M.

3. **Same idea with no AI model.**
 - 3a. Colour/thumbnail similarity: tiny, no licence issue, but weak (lighting and plate change everything). Effort S.
 - 3b. "Same plate as last time" / recent meals shortcut (I-257): no photo analysis at all, probably gives most of the value. Effort S.

4. **Fingerprints in the encrypted Dropbox backup.** Fingerprints are not photos, but they are derived from them and could in theory leak what you eat. Backup is already encrypted with the owner's password, so this is a rule decision for the owner, not a technical one. Default suggestion: leave them out; they rebuild as new photos are logged.

**Recommended:** do 3b (I-257) first, with I-254 (photo kept with the meal, phone only), then add approach 2 on top if repeat-meal matching still feels worth it. Reason: cheapest path to most of the value, and the model licence check can wait until it is truly needed.

## Ideas you may not have thought of (optional)
- Suggest only from your own last 30 days of meals, which also keeps the list small and quick.
- Let a "not this one" tap teach the app which suggestions to drop.
- Time-of-day hint: breakfast photos match breakfast foods first.
- Pair with the label reader (I-255): a label scan gives exact numbers, the fingerprint finds it again next time.

## Watch-outs
- **Storage:** photos and fingerprints sit in the phone's browser storage. iPhone Safari can evict PWA data when space is low or the app is unused for a while, so the learned list could vanish. Ask for persistent storage and keep photos small (downsized thumbnails, a size cap). Fingerprints are small enough not to matter.
- **Backups and reports:** photos never go to Dropbox or the doctor report (existing rule). Fingerprints only with an owner rule change.
- **Medical wording:** none needed; suggestions are labelled as guesses and you confirm. No advice, no dose talk.
- **Cost/third parties:** model file must be hosted on our own GitHub Pages, not fetched from a model hub at runtime.
- **Relation to existing ideas:** builds on I-254 (photo with the meal), complements I-255 (label reader), and I-257 (same plate as last time) may make it unnecessary. I-256 (Food-101 guesser) stays tabled.

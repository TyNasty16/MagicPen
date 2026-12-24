# Change 70: speak what you ate

## Opening ideas — 23 Dec 2026

**The request, restated.** You want to talk to your phone about what you ate, and have Steady turn that into foods with calories and macros.

### How it fits what Steady already has
- Steady already has the food list with standard portions (changes 63–65), My Foods, Recent foods, Recent plates (change 68) and a check-screen pattern (label reader). Speech only needs a new front door and a sentence-to-foods step.
- You tabled change 69 (AI with your own key) on 19 Dec. So the plan below assumes no key, no cloud AI, and nothing new leaving the phone from Steady's side.

### Two separate problems
1. **Speech to text** (your voice becomes words).
2. **Text to foods** (words become matched foods, amounts and numbers). This is the harder and more important part, and it is the same whether the words are typed or spoken.

### Approaches

**A. Dictate-or-type box + on-phone parser + check screen (Recommended).**
- Owner sees: a "Say it" box in Log food. Tap the box, tap the mic key on the iPhone keyboard, talk, then "Find foods". A check screen lists each food with amount, portion and numbers; you swap, change amount, remove, add, pick the meal, then "Log N foods".
- Pros: no speech code to maintain; works the same for typing; $0; the parser is fully testable; Steady itself sends nothing anywhere.
- Cons: the mic is the keyboard's, not a button in Steady (one extra tap).
- Effort: M.

**B. Mic button inside Steady (Web Speech API) + same parser.**
- Owner sees: a mic button that listens and fills the box live.
- Pros: nicer feel, one tap.
- Cons: likely less reliable in an installed home-screen app on iPhone; also goes through Apple's speech service; can silently fail or stop after a pause. Needs a fallback to A anyway.
- Effort: M on top of A. Sensible as a later add-on once A proves useful.

**C. On-phone speech model (e.g. Whisper in the browser).**
- Pros: voice never leaves the phone by Steady's own code.
- Cons: likely tens to hundreds of MB download, slow on a phone, heavy on battery, hard to keep working inside Safari. Poor fit for a calm, light app.
- Effort: L. Not recommended.

**D. Cloud AI with your own key.** Noted and set aside, same reason as change 69 (you don't want a key in the app). Would only be worth revisiting if the parser proves too weak and you change your mind.

### What the parser does (approach A, no AI)
- Splits on "and", commas, "with", "then".
- Reads amounts: "a", "two", "half", "1.5", "a couple of".
- Reads units: cup, slice, tablespoon, teaspoon, grams, ounce, bowl, piece; sizes small / medium / large.
- Matches names against **your own foods first** (My Foods, Recent foods), then Steady's list, using the portions already stored with each food.
- Spots a meal word ("for breakfast", "at lunch"). "Yesterday" could set the date later.
- Anything it cannot match is shown plainly as "Not found: 'chicken tikka'" with a search button, never guessed.

### Accuracy limits to be honest about
- Mixed dishes ("lasagne", "a stir fry") match only if the list has a close entry; otherwise they land in "Not found".
- Restaurant meals and home recipes are rough at best; the check screen is the safety net.
- Speech mistakes ("pear" vs "pair", "cheerios" spelled oddly) will happen; the sentence stays editable before searching.
- "A bowl" or "a plate" has no fixed size; the parser should use the food's standard portion and mark it as "assumed" so you can change it.

### Privacy note (needs sourced wording)
- iPhone keyboard dictation is done by Apple, often on the phone on recent models but possibly on Apple's servers otherwise. This is Apple's feature, not a Steady call, but the in-app text should say so briefly. Exact wording needs Apple's own privacy text as a source; do not paraphrase from memory.
- Steady stores only the text you confirm as foods. It does not keep audio. Whether to keep the raw sentence at all is a question below.

### "Logs only" wording
- Everything shown is what you said and what the list says it contains. No "you should eat…", no goals, no judgement of the meal. Check-screen heading is plain: "Is this what you ate?"

### Testing
- A fixed set of 40–60 sample sentences as unit tests (amounts, units, "and" lists, meal words, misspellings, unmatched foods, your-own-food-beats-list). Expected output is the food id, grams and meal. New wrong guesses you find become new test lines.

### Ideas you may not have thought of (optional)
- Say a plate name: "same breakfast as yesterday" or "my usual breakfast" fills from Recent plates (change 68) with no parsing.
- Learn your phrasing: when you fix a match once ("my yoghurt" = the Greek yoghurt you picked), remember it on the phone and use it next time.
- "Add to" mode: say "and a coffee with milk" later to add to today's lunch without re-reading the whole meal.
- Show a confidence cue per line (clear match / close match / assumed portion) so the eye goes to the lines worth checking.

### Watch-outs
- No product-rule change is needed for A: no new third-party call from Steady. Apple dictation is the phone's own feature, but mention it plainly.
- Do not auto-log anything; always the check screen.
- Do not invent calories for unmatched foods.
- Cost stays $0; no new data files beyond a small word list (number words, units, synonyms).
- Make the number-word and unit lists small and sourced from the existing portions, not new nutrition claims.

### Recommendation
**A first**, with the check screen and "Not found" lines. Add B (mic button) only if the keyboard mic proves annoying. Skip C and D.

### Questions for the owner
1. Is the keyboard mic (one extra tap) fine for a first version?
2. Should your own foods always beat the Steady list when names clash?
3. Keep the sentence you said (text only, on the phone) so you can see it later, or throw it away after logging?
4. Should "yesterday" and other dates be in version one or later?
5. Where should it live: a "Say it" button next to Scan, Label in Log food?

## After-build ideas — 24 Dec 2026

**What landed.** A "Say it" box at the top of Log food: dictate or type, check the matched foods on your phone, then "Log N foods" with Undo (not yet online).

**Quick wins**
1. Keep the Undo chip clear of the milestone stamp. On a fresh day a stamp such as "Nice start" covers it for its 5 seconds, which also affects Recent plates (I-371).
2. Reword "assumed", for example "usual size, check". "An apple" or "a coffee" shows it only because no size was said (I-373).
3. Add the short note about Apple's keyboard dictation. The plan included it, but only the "Use the 🎙 key" hint shipped. Needs sourced wording (I-375).

**Follow-ups**
1. Grow the short spoken-name table from real misses (I-372), or learn from your swaps (I-369). Common words would then land on the right food.
2. Keep your line edits when you go back and change the sentence, re-reading only the changed parts (I-374).
3. In the iPhone session you agreed to (I-143), dictate three real meals, check the lines, log and Undo.

**What felt off** (from reading the code, not from a phone)
- The check screen's footnote says "assumed" means no amount was said. It is also shown when the unit fits no portion, or the number is implausibly high.
- The plan's heading was "Is this what you ate?", but the screen says "Check foods". Fine if the mockup you approved said so.

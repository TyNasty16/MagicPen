# 57 - Next milestone on Home, checkpoints on the Body tape

## Opening ideas - 2026-12-12

**The request, restated:** Home shows only the next weight milestone; the full set of mini milestones moves onto the tape on Body ("from your start to your goal").

Facts found: the tape is `TapeMeasure` in `src/components/JournalBody.tsx` (346-wide drawing, tape about 310 wide, 10 ruler ticks, "you" marker, start and goal numbers underneath). Checkpoints come from `src/lib/miniGoals.ts` (5% of start, rounded, goal last, a gain un-ticks). Home's `MiniGoals.tsx` also carries Body's pace and goal lines.

### (a) Home

1. **One quiet line** - "next 195 lb · 4.2 to go · ~Jan 9". Pros: calmest, smallest. Cons: loses the circles. Effort S.
2. **One line plus a tiny progress dash** - a short hand-drawn bar showing how far you are between the last checkpoint and the next. Pros: a sense of progress without a ladder. Cons: one more drawing to keep consistent. Effort S-M.
3. **Line plus "see all steps" link to Body** - Pros: tells the owner where the rest went. Cons: extra tap target. Effort S.

### (b) Tape on Body

1. **Ticks and labels on the tape (Recommended)** - a heavier mark at each checkpoint position; reached ones get a small ✓, the next one is circled, the goal keeps the arrow end. Weights written below, alternating above and below the tape when close. Pros: one picture, matches the owner's wording. Cons: needs care for crowding. Effort M.
2. **Checkpoints as a list under the tape** - the old circles row moved to Body. Pros: easy, roomy for ~dates. Cons: not "along the bar"; repeats the thing the owner disliked. Effort S.
3. **Tape with marks only, details on tap** - marks and ✓ only; tap a mark to read "190 lb, ~Jan 9". Pros: never crowded. Cons: dates hidden unless tapped; tap targets need 44 px. Effort M.

**Recommended:** (a)1 with (b)1, plus a short ~date list under the tape only for the next two steps. Reason: it answers the request directly and keeps Home calm.

### Crowding on narrow phones
About 310 units for ~4 to 10 steps. Past about 7 steps, labels about 16 px wide collide at 320 px. Options: alternate labels above and below; show only the weight on the tape and put ~dates in a text list; or label only the next, the last reached and the goal, leaving the rest as ticks.

### Ideas you may not have thought of (optional)
- Draw a small dotted "if this pace continued" tail from "you" to the next tick.
- Read-out line for screen readers listing every checkpoint (the tape drawing is one image today).
- Tap a tape mark for a small note (weight, ~date); same idea as I-284.

### Watch-outs
- Body already has pace and goal lines; Home's copy was approved in 56. Question below.
- ~dates stay guesses, "no estimate yet" when flat or rising. A gain un-ticks a ✓ on the tape too.
- No advice words, no praise; facts only. No new medical text. No cost, no data leaves the phone.
- Check the edge cases on the tape: goal already reached, weight above the start, and no goal set (Home shows nothing then).

### Open questions for the owner
1. Should Home keep the "pace" and "goal" lines (as asked in 56), or only the next-milestone line?
2. On the tape, should ~dates show, or only weights and ticks?
3. Should the "reached" ✓ stay if you gain weight (currently it un-ticks)?
4. Mock up first (as you asked); one or two looks?

## After build - 2026-12-12

1. **What landed:** Home shows only the next mini goal plus one small line (~date, "2 of 4 reached", link to Body). Body's tape carries every checkpoint, with no dates. Built and pushed, not yet online; 14/14 scripted checks at 390 and 320 px.
2. **Delivered from the opening ideas:** the screen-reader read-out (I-288) and crowding handling (I-289, as "drop words that would collide, keep every circle"). Not taken: the progress dash (I-286), the dotted pace tail (I-287), tap-a-mark (I-284).
3. **Quick wins:** (a) look at Home's small line on the real phone and shorten it if it wraps (I-290); (b) say "reached" once or add a tiny legend instead of repeating the word (I-291); (c) check the red "you" line against a circle when you sit right on a checkpoint (I-292).
4. **Felt off, honestly:** the Home small line packs three facts (date, count, link) into one row; it is the busiest thing left on a calm screen. The ~date lives only on Home now, so Body's tape can show "next" but not when. Both are owner-chosen; worth a look on the phone before judging.

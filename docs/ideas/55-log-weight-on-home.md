# 55 — Log weight from Home

## Opening ideas — 2026-12-11

**The request, restated:** Put a front-and-centre "log weight" control on Home, like "log food", so a weigh-in takes one tap and no trip to Body.

**What exists today.** Home already has "log weigh-in" buttons inside the weekly weigh-in card, and "Log your first weigh-in" when empty. They all jump to `#/weight?add=1`, which opens the Body page with the weigh-in sheet on top. The sheet itself (value box, date, optional photo, delete) is a part of `Weight.tsx`, not a shared piece. The big weight on Home opens the Body chart. Weight has no milestones or undo chip today; the sheet's own save is the only step. Once the weekly card is done, nothing on Home invites a weigh-in until next week.

**Approaches**
1. **Taped sticky "+ log weight" beside the weight hero.** Same yellow note as Food's "+ log food". Opens the existing sheet right on Home. Pros: matches Food, unmissable, hero tap stays as chart. Cons: on phones under ~360 px it must wrap below the ring, so the hero block gets taller. Effort M.
2. **Tap the big weight to log.** Pros: zero new clutter. Cons: breaks the one-tap-to-chart habit and is not discoverable. Effort S. Not advised.
3. **"log weight" task line beside "log food".** Pros: tidy, consistent pair. Cons: lower on the page, less "front and centre". Effort S.
4. **Inline number box plus ✓ on Home.** Pros: fastest, two taps. Cons: needs a second form; photo and date still live in the sheet; the keyboard pushes the hero around. Effort M–L.
5. **Quiet "weighed today ✓ · edit" state.** After logging, the note turns into a small line, so Home does not keep asking. Pros: calm, avoids nagging. Cons: one more state to keep right. Effort S on top of 1.

**Recommended: 1 + 5.** Move the sheet into a shared piece, open it from Home as a sheet (no page change), keyboard open, last weight shown as a hint (not filled in, so a stray tap cannot save an old number). Photo stays in the sheet. After saving, the note shows "weighed today ✓" with a tap to edit.

**Ideas you may not have thought of (optional)**
- Quiet "last weighed 2 days ago" under the weight (I-207) so an old number is not read as today's.
- The weekly weigh-in card's "log weigh-in" button opens the same Home sheet instead of leaving Home.
- Remember the last-used unit step and date, so a late weigh-in for yesterday is one tap.
- A short "Undo" chip after saving, matching water.

**Watch-outs**
- No weight-loss nudges, no "great job" lines, no targets suggested; the note says only "log weight".
- Keep tap size at least 44 px; sticky must wrap below under ~360 px.
- No medical wording needed. No new data leaves the phone; $0.
- Keep the hero's link to the chart exactly as is; the note is a separate button, not inside that link (no nested taps).
- Screen reader label should read "Log weight", and the note must not duplicate the weekly card's button confusingly; decide which shows when.

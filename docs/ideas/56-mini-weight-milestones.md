# 56 — Mini weight milestones: ideas

## Opening ideas — 2026-12-12

**The request, restated:** add smaller, more frequent weight milestones, so there is something to mark between the big ones.

### What exists today (the gap)
- Two weight ladders (`wabs`, `wpct` in `src/lib/milestones.ts`): every **5 lb lost** (every **2 kg** if metric) and every **5% of starting weight**. Nothing smaller, nothing before the first 5 lb or 5%.
- Both count from the **single lowest weigh-in ever**, so a gain never undoes a stamp (good), but one mistyped low weight earns a step for good (a risk that grows with smaller steps).
- Weigh-in consistency already exists (`wiw` weeks with a weigh-in, `wis` weeks in a row). Do not repeat it.
- Display: the 5-second confetti pop-up with a rubber stamp and a title by ladder step (I-73 wants the titles revisited). Off switches: `showMilestones`, `showWeightMilestones` (D-55). Earned steps are recorded with a date, so a list is cheap.

### Approaches
1. **Finer fixed steps** — add 2 lb / 1 kg steps (or 1 lb / 0.5 kg). Owner sees more stamps early. Pros: simple, tiny code. Cons: 1 lb is inside daily noise. Effort S.
2. **Owner-settable step** (1, 2, 5) in Settings. Pros: owner decides how often. Cons: one more setting; changing it midway needs a rule so old stamps do not re-fire. M.
3. **Finer percent** — 1% and 2.5% before 5%, 10%. Pros: scales to any body size; 5% and 10% are the commonly cited markers (any wording that says why needs sourced wording). Cons: 1% is small for light starts. S.
4. **Fractions of the way to goal** (a quarter, half, three-quarters), only if a goal weight is set. Pros: personal. Cons: needs a goal; "what remains" edges toward what comes next, which milestone wording avoids; can feel like pressure near the goal. M.
5. **Round-number crossings** ("first time under 200 lb"). Pros: very human. Cons: lb and kg differ; weights below a round number are easy to slip back over, so the stamp must stay earned. S–M.
6. **Quiet display tier** — mini ones show as a small stamp in the margin on Home (and a tick on the weight card), no confetti; the big pop-up stays for the 5 lb / 5% ones. Pros: more frequent without noise. Cons: new Home element. M.
7. **"Milestones so far" list** (Settings or Home), dated, read from the record. Pros: the thing I-74 noted is missing, a place to look back. Cons: new screen. M.
8. **New lowest weight** stamp. Cons: rewards chasing the number, fires on noise; I would skip it. S.
9. **BMI category crossings** — sensitive, needs sourced wording; I would skip it.

**Recommended: 1 or 3 plus 6 and 7** — a quiet tier of 2 lb / 1 kg and 2.5% steps, shown in the margin, plus the list. Reason: more frequent without more confetti, and it all reuses the existing record.

### Ideas you may not have thought of (optional)
- Mini steps only count once the weight shows on **two weigh-ins on different days** (or on the trend curve), so a typo never earns one. Worth doing for the existing ladders too.
- A "Show mini weight milestones" switch under the weight switch; off by default for anyone who already turned weight milestones off.
- Vary the mini stamp's ink and tilt from the big one (I-178).
- First-arrival rule: existing users get the latest mini step once, not a flood of back-dated ones.

### Watch-outs
- No praise for faster loss or eating less (D-55): wording stays a plain fact ("2 lb lost since your starting weight"), no "great job", no pace.
- A gain or plateau shows nothing and never removes a stamp. No "you're close" or "next at..." text.
- Units: steps are defined per unit; a change of units must not re-fire stamps.
- A change of starting weight must stay silent (existing `milestoneStartKg` rule).
- Any medical meaning of 5% or 10% needs sourced wording. $0 and on-device: no issue.

### Questions for the owner
1. Fixed small steps (2 lb / 1 kg and 2.5%), or a step the owner picks in Settings?
2. Should mini ones be **quiet only** (margin stamp plus list), or get a small pop-up without confetti?

## After build — 2026-12-12

**What landed:** change 56 put a quiet row of goal checkpoints (every 5% of start weight, goal last) on Home, using the same pace and goal text as Body. Built and pushed, not yet online. It took a different road from the opening ideas: checkpoints toward the goal, not new stamps.

### Improvements and follow-ups
1. **Old weigh-in (left as is).** If the last weigh-in is over 90 days old, the ~dates say "no estimate yet" and the pace and goal lines vanish, yet "next 184 lb · 7.5 to go" still uses that old weight. Add a small "last weighed N days ago" beside it (pairs with I-207), so an old number is never read as today's. Small.
2. **Passed circles show a date.** "reached" could become "reached Nov 3", read from the daily weights. Why: a look-back that needs no new screen (I-277). Because a gain un-ticks a step, say what the date means or leave it off for un-ticked ones.
3. **Tap a circle.** A tap shows a tiny note with the step weight and the guess date; the goal circle goes to Body. Why: the row is 44 px targets but does nothing when tapped. Small.
4. **Hide switch.** One Settings switch, "Show weight steps on Home", for anyone who finds a ladder pressuring. Why: the app has off switches for milestones (D-55) but this row has none. Small.
5. **Phone check against the mockup.** Look at 56-B2 on the real phone at narrow widths, kg and a 3-digit weight. Join I-143 / I-245.

### Felt off
- **Un-tick versus stamps.** Here a gain un-ticks a step (owner's choice), but the milestone stamps never un-earn. Two rules for "reached" on one screen can confuse. Fine to keep; worth a short explanation if the owner asks why a tick left.
- "to go" and "next" lean toward telling you what comes next, which the older milestone wording avoided. Owner approved it, so only a watch point.
- Dates like "~Jan 9" can read as a promise; the guess note helps, but it is small print.

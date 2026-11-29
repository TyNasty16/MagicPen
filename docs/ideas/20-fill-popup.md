# 20 — Shaker and glass as a pop-up

## Opening ideas — 2026-11-28

**The request, restated:** Play the shaker (shake and pour) and the glass (fill and pour) as a big centred pop-up, like the milestone one, right after protein is logged (when you leave the log screen) and each time water is added, instead of small animations inside the Home tiles.

### Approaches

1. **One app-level host, event-driven (Recommended).** A small "fill pop-up" lives in `App.tsx` beside `MilestonePopup`. Saving food or adding water sends it a note ("protein 12 g to 68 g", "water +8 fl oz"). It reuses the existing drawings and animation driver, scaled up. Owner sees: the same look every time, wherever you log from. Pros: one place, works from Home and Food, matches the milestone pop-up. Cons: the Food and water code must announce changes. Effort M. Recommended because the request names two different screens.
2. **Watch the data instead.** The pop-up notices that today's protein or water total went up and plays. Pros: no changes where you log. Cons: also fires after a restore or a delete or edit, and on the wrong screen; hard to tell "leaving the sheet" from "saving". Effort M.
3. **Per-screen pop-ups.** Home and Food each open their own. Pros: simple to start. Cons: two copies to keep in step; Food's "+" would need its own. Effort M. Not advised.

### Answers to your questions
- **Host:** app level (approach 1).
- **Trigger:** protein once, when the log sheet closes and something was added or its amount changed (not on Cancel, not on a delete). Water on every add; "−" and edits stay silent.
- **Shows:** big drawing moving from the old level to the new, the amount, "of N", and the goal line or bonus cup when reached. The goal and bonus sequences play inside it, so the tiles do not repeat them.
- **Length:** about 3 s for a normal add, longer only for a goal moment. Tap anywhere closes; auto-close. Same "Tap to close" line as milestones.
- **Rapid taps:** merge. A new add during the pop-up extends it and moves the water on from where it is, one popup only (the 17 pours already queue; this replaces that).
- **Milestones and goal queue:** the milestone shows first, the fill pop-up follows after it closes; protein goal before water goal, about 1 s apart, as today. One fill pop-up at a time.
- **Tiles afterwards:** stay still and just show the new level (no tile animation). Quieter Home.
- **Reduce Motion:** pop-up shows the end state with the amount, no shaking, pouring or confetti, and closes by tap or timer.
- **First look:** keep the rule of one goal moment per day, shown first time only; the ordinary add pop-up shows every time.

### Ideas you may not have thought of (optional)
- A "Pop-ups" switch in Profile (all, goals only, off) for days of many small adds.
- Pop-up closes sooner (1.5 s) for the second add in a row.
- Fold in I-74 Preview so you can replay the sequences.

### Watch-outs
- Clunkiness risk: a pop-up after every sip could annoy. See the merge rule and the switch idea.
- No medical wording needed; amounts and "Goal reached" are your own facts. No "drink more" or protein advice in the pop-up.
- Backdrop blocks the first tap (see I-76); water "+" pressed twice quickly would close it, so rapid taps must reach the button or extend the timer.
- Everything stays on the phone; no cost.

### Questions for the owner (opening)
1. Should small water adds pop up every time, or only the first of a run? Suggested: every add, merged when quick.
2. Should the Home tiles stay completely still? Suggested: yes.
3. Show it on a protein edit too? Suggested: only if the amount went up.
4. Add a Profile switch for pop-ups? Suggested: yes, small, default on.
5. Auto-close time? Suggested: about 3 s, goal moments longer.

## After-build ideas — 2026-11-29

**What landed:** The shaker and glass now play big and centred as a fill pop-up when protein or water is added; the Home tiles stay still.

### Follow-ups
1. **More time for screen-reader users (I-107).** The pop-up auto-closes fast, so spoken amounts can be cut off. A longer timer, or staying open until closed, would fix it. Wording stays the same.
2. **Something for protein past the goal (I-108).** The shaker stays empty after the goal, so extra protein shows no pop-up, while water has bonus cups. A plain fact line ("12 g past your goal") would close the gap. No "eat more" wording; owner decision on whether protein should have this at all.
3. **Replay the pop-up (I-74).** The existing Preview idea in Settings could also replay the fill pop-up, so Reduce Motion and the goal moments can be checked without logging.

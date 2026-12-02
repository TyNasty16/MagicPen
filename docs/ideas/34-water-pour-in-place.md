# 34 — Water pour in place

## Opening ideas — 2026-12-02

**The request, restated:** The 2-second wait before the water pop-up feels odd, so either shorten it or drop the pop-up and pour right in the Home tile.

**A. Shorter wait (0.5–0.8 s).** Owner sees: same pop-up, sooner. Pros: tiny change, keeps the big moment. Cons: still a pop-up over the page, and quick taps may split into two pop-ups. Effort: S.

**B. Pour in place, no water pop-up (Recommended).** Owner sees: tap "+" and the Home tile glass pours at once; Food's glass does the same. Each tap continues from the current level. Goal and bonus-cup moments play in the tile. The tile writes the fill memory, so nothing replays. Protein pop-up stays. Pros: instant feedback, no timer, no wait to tune, and quick taps merge naturally. Cons: the tile is small, and the tile becomes a writer (today only the pop-up host writes). Effort: M.

**C. Both: in place for water, shorter protein wait.** Owner sees: water as in B, protein pop-up about 0.3 s sooner. Pros: fixes both waits. Cons: protein is not in the request, and its 600 ms wait is there so the food sheet can close first. Effort: M.

**Pick: B.** Instant response is what the owner asked for. Leave protein alone until the owner mentions it.

**Ideas you may not have thought of (optional)**
- Keep a big pop-up only for the day's goal, as a celebration (water pours small, goal plays large).
- Do the same for protein later: the shaker shakes in place after the food sheet closes.
- A faint "+8 fl oz" flash by the tile on each tap, so fast taps are countable.

**Watch-outs**
- Double animation: the pop-up host must skip water, or both would play. Add a test.
- Undo (5 s chip): if the total returns to the starting level, no replay. The glass should settle back quietly, not pour backwards.
- Reduce Motion: jump to the end state, as the pop-up does now.
- Many fast taps: restart from the current drawn level, not from empty. Cap the work so it can't queue.
- Settings switch "Fill pop-ups": rename to "Fill animations" so it still makes sense. It would turn off water and protein movement (Reduce Motion stays separate). A saved "off" must still mean "off".
- Fill memory written by the tile: Food's glass and Home must not both write. Pick one owner of the writing.
- Backup and restore must not replay a pour. Restored data should only set the level.
- No medical wording, no new network calls, no cost.

## After the build — 2026-12-02

**What landed:** water pours in place on Home and Food with no pop-up (about 150 ms after the tap); "Fill animations" switch; protein pop-up unchanged.

**Follow-up (1):** Check on a real iPhone that the pour feels instant and never flickers on fast taps (I-175), together with the existing phone check (I-143). Tests cannot judge feel, and the 150 ms hold is the one number worth confirming by hand.

The three opening ideas (I-172 to I-174) stay open and optional.

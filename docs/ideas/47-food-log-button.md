# 47 — Food page "log food" button

## Opening ideas — 6 Dec 2026

**The request, restated:** On the Food page the "log food" button is hard to find and use; Home's version is fine.

**Where it sits today (Food, top to bottom):** Food title and doodle, day arrows, Protein (shaker), Calories (plate and rows), Water (glass, − and +), then "Eaten today" with the list of entries, and only then a half-width solid dark "+ log food" button beside a dashed "my foods", then "barely ate". So the main action is the last big thing on a long page, below water and a list that grows through the day, and it is half-width and small (min 44 px tall, plain 18 px text). Home instead has a hand-drawn box, underlined 26 px "log food" and a rust arrow, right beside "Today's log".

**Approaches**
1. **Home-style "log food" task line near the top of Food** (box, underline, rust arrow), under the day arrows, above Protein. Opens the same sheet. See it at once; matches Home exactly. Cons: not under the thumb on a tall phone; on past days it should say "log food for this day". Effort S.
2. **Sticky button above the tab bar** (always visible, any scroll). Best thumb reach, never lost. Cons: covers content, competes with the raised Home tape and the "closer look" chip (I-150), looks like an app button rather than a journal line. Effort M.
3. **Task line twice: top (Home style) and kept at the bottom of "Eaten today"** (bottom one restyled the same, "my foods" stays beside it). Easy to find, and still in reach after reading the list. Cons: two of the same thing, a little clutter. Effort S.
4. **Make the existing button bigger and move "Eaten today" up** (log food full width, my foods small link, eaten list straight under the protein). Fewest new parts. Cons: still low on the page; reorders sections the owner may like. Effort S–M.

**Recommended: 3**, with the top line in Home's style as the main one. Same look as Home, found without scrolling, and it stays easy to reach at the end of the list. The bottom copy can go later if it feels doubled.

**Ideas you may not have thought of (optional)**
- Open the sheet straight on search with the keyboard up, as `?add=1` already does from Home.
- Pre-pick the meal last used (I-112).
- Put "my foods" as a small ink-blue link by the task line, not a second big button.
- Remove the duplicate Home link (I-209).

**Related open ideas:** I-209 (Home duplicate link), I-112 (meal pre-select), I-142 (meal tags on the Eaten list), I-150 and I-149 (tab bar and narrow phone checks, relevant if a sticky button is chosen), I-143 (real-phone check).

**Watch-outs:** Logs only, no "eat more" or praise wording; label stays plain "log food" with `aria-label`. Keep 44 px touch height and a clear spoken name (the arrow and box are decoration). A sticky button must respect the iPhone bottom safe area and not hide the Undo chip. No new data, no cost.

**Questions for the owner**
1. Which option: top line, sticky, both ends (recommended), or bigger button lower down?
2. Keep "my foods" as a button, or make it a small link?
3. Should "Eaten today" move higher, above Calories and Water?

## Owner decisions (6 Dec 2026, by card, after mockups)
Mockups: [`47-options.png`](mockups/47-options.png) (first round), [`47-shaker-options.png`](mockups/47-shaker-options.png) (owner's idea).
- **Owner's idea:** put "log food" in the empty space to the right of the protein shaker, with bullet-journal flair.
- **Look: B, taped sticky note** — butter-yellow note, blue tape, "+ log food", slight tilt.
- **Bottom: keep one** after Eaten today, beside the "my foods" button (my foods stays a button).
- **No profile (no shaker):** the same sticky note sits under the date.
- Eaten today keeps its place.

## After build — 6 Dec 2026
**What landed:** a taped yellow "+ log food" note right of the shaker (under the date with no profile); wraps below at 320 px; bottom button kept.

1. **Open the sheet on search** from the note, keyboard up (I-233).
2. **Retire the bottom button later** if two feel doubled; leave "my foods" (I-234).
3. **Real-phone look** at tilt, tape and the 320 px wrap (I-235).

**Felt off:** nothing wrong in the screenshots. Two same-named buttons on one page is the one thing to watch.

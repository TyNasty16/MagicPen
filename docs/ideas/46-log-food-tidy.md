# 46 — Tidy the Log food screen

## Opening ideas — 2026-12-06

**The request, restated:** Make the Log food sheet less messy, mainly by deciding where Recent items belong and which food source the search treats as the default.

### What the sheet shows today (top to bottom)
1. One framed box (the search box) holding almost everything:
   - **Recent** list (up to 5 foods from the last 60 days, from the food log). It shows only while the search box is empty, nothing is picked, and you have not yet used one. It sits ABOVE the search label.
   - "Search foods" box.
   - "Scan barcode" button (always shown until a food is picked).
   - Results list, titled "Built-in results" for screen readers.
   - "Search online for ..." button, then Open Food Facts results with their own credit line.
   - Portion chips and grams box once a food is picked.
   - A long privacy/credit line at the bottom (I-220).
2. Below the box: Name, four number boxes, Fiber, Servings, Meal, "Save to My Foods", Save button.

### How results are ordered
One list, in this order: built-in USDA generic foods (up to 20; restaurant rows sorted after plain ones), then USDA Branded rows (up to 20, from our own site, fetched in a piece by the typed letters), then a "Searching brand foods…" or "needs a connection" line. Open Food Facts is a separate list, only after tapping "Search online". **My Foods is not searched here at all.** It only appears in the separate My Foods sheet on the Food screen, and as a "Save to My Foods" tick. Recent deliberately leaves out foods already in My Foods ("they have their own list"), so a saved food is in neither list inside this sheet. So the default is effectively "USDA generic first, USDA Branded after", with Open Food Facts as an opt-in extra. Nothing on screen says this.

### (a) Where Recent goes
1. **Above search, empty box only (today's place), tightened.** Keep it, but put search first and Recent as a short list directly under the box; it disappears when you type. Effort S. Pro: fewest taps for repeats. Con: pushes the Name form down.
2. **Recent / My Foods / Search tabs** (small pen-underlined tabs at the top of the sheet). Recent and saved foods become one "Your foods" place; Search is its own. Effort M. Pro: clears the clutter, gives My Foods a real home and makes it loggable in one tap. Con: one more tap to reach search, and a bigger change.
3. **Recent as chips under the search box**, one row, scrolls sideways, hides when typing. Effort S. Pro: compact. Con: long names get cut off, shows no numbers.
4. **Recent inside the results list** as the first group ("Yours") whenever the typed words match something you logged, with no separate block. Effort M. Pro: one list, one mental model. Con: nothing to show on an empty box unless combined with 1.

**Recommended: 2 in a light form, or 1 plus matching saved foods first when typing.** Reason: it fixes the real gap (My Foods is not searchable in the sheet) and keeps the sheet to one job at a time.

### (b) Default search source
1. **One merged list, clear order, small source tags:** Yours (Recent/My Foods matches) then generic USDA then brand foods, each row tagged. Online stays a button. Effort M. Pro: no choice needed, offline-safe for the first two. Con: long list; branded rows arrive late and appear below.
2. **Source chips (Foods / Brands / Online) with a default and remembered last choice.** Effort M. Pro: shorter lists, you control it, branded fetch only starts on the Brands chip (saves mobile data). Con: extra tap, and a wrong chip looks like "no match".
3. **Generic first, brands only after "Search brand foods" tap.** Effort S. Pro: least data; Con: hides our own-site branded list, which was just built.
4. **Branded first** (packaged foods are what most people log). Con: slower (piece fetch), empty offline the first time, and generic staples drown.

**Recommended: 1 now, with the chips (2) as the follow-up if the merged list feels long.** Trade-offs: generic and My Foods work offline and instantly; the branded piece sends typed letters only to our own site (no third party); Open Food Facts remains the one third party and stays tap-to-send with its notice and 3-second wait.

### Other messy items (all optional)
- Long privacy line under the sheet (I-220): shorten to one sentence.
- Three dashed full-width buttons stacked (Scan, Search online, notices); make Scan a small icon-style button beside the search box.
- Results list is labelled "Built-in results" yet holds brand foods; rename.
- Two scroll areas (results 64, online 72) inside a scrolling sheet; use one list.
- "Search foods" label plus a long placeholder; the label can go.
- Name field sits far below the search; after a pick, scroll or collapse the search area.
- Fiber is a lone full-width box; fold into the number row.
- Recent can't be un-hidden after one use (`recentUsed`); fine, but the Hide button idea (I-109) fits here.

### Owner must decide
1. Where Recent lives (approach 1, 2, 3 or 4).
2. Whether My Foods becomes searchable and loggable in this sheet.
3. Default source: merged order, or chips with a remembered choice; and generic-first or branded-first.
4. Whether to include the optional tidy items.

### Watch-outs
- Logs only: no "suggested" or "healthy choice" labels; Recent is a plain history, no praise for eating less.
- Source tags and privacy line are our wording, not medical; keep factual.
- Branded letters go to our own site only; Open Food Facts stays opt-in and noticed. No new third parties, $0.

## After build — 2026-12-06

**What landed:** Search first with a small Scan beside it, one Recent list (My Foods mixed in), one tagged results list (Yours, Brand, Generic, Restaurant), one-line privacy note with "More" to Settings, Fiber in the grid. Delivers I-220, I-223, I-225; I-224 (chips) not taken.

**Ideas (all optional)**
1. **I-226** "More" leaves the sheet, so typed values are lost. A small pop-up or kept draft would fix it, if it annoys.
2. **I-227** A test for the 4 s brand wait; it is only checked by hand and is the trickiest logic in `FoodSheet.tsx`.
3. **I-228** Tags on long names: Recent cuts the name with "…" and can hide the Yours tag; in results a wrapped tag sits under the name (long restaurant names).
4. **I-229** Skip the 4 s wait when the phone is offline, so My Foods and generic rows show at once.
5. **I-230** Scan reads "Wait…" during the Open Food Facts gap even though it is unrelated to the typed search.

**Felt off:** first searches of new letters now wait on the slowest source; this was the owner's choice, but watch it on a weak signal.

## Owner decisions (6 Dec 2026, by card, after mockups)
Mockups: [`mockups/46-today.png`](mockups/46-today.png), [`A`](mockups/46-A-search-first.png), [`B`](mockups/46-B-tabs.png), [`C`](mockups/46-C-chips.png), [`D`](mockups/46-D-no-recent.png), [`typing order`](mockups/46-typing-order.png).
- **Recent: A, search first, Recent below.** Search box and a compact Scan button at the top; one Recent list under them (saved My Foods mixed in, tagged); hidden while typing.
- **My Foods searchable and loggable here: yes.**
- **Search order: your foods first, then newest data.** My Foods → USDA Branded (2026-10-29) → USDA generic FNDDS (2024-10-31) → restaurant (SR Legacy 2018). Each row tagged (Yours, Brand, Generic, Restaurant). Open Food Facts stays behind "Search online".
- **Tidy-ups in:** shorter privacy line (full text elsewhere, I-220); fix labels and scroll areas (drop "Search foods" label, fix "Built-in results", no inner scroll box); Fiber in the grid with the other numbers. **Out:** none other chosen (Scan becomes compact as part of option A).

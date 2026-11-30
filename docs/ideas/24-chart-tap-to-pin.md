# 24 — Weight chart: tap to pin the details

## Opening ideas — 2026-11-30

**The request, restated:** a single tap on the weight chart should open the day's details and keep them up until you tap away, while hold-and-slide still moves them to the date under your finger.

**Approaches**
1. **Pinned state (owner's idea). Recommended.** Lifting your finger keeps the details; a tap outside the chart, or on the same spot again, clears them. Sliding and re-tapping move the details. Owner sees: tap, read at leisure, tap away. Pros: matches the request exactly, small change to the existing touch code. Cons: needs care with iPhone's extra mouse events. Effort: S–M. Reason: it is the least change that does what was asked.
2. **Details panel under the chart.** Tap or slide updates a fixed line under the chart (date, weight, BMI words) and nothing floats over the line. Pros: nothing covers the chart, easy for screen readers, no "tap away" to learn. Cons: a different look from workflow 22; takes permanent space. Effort: M.
3. **Pin with a visible close button** (approach 1 plus a small "x" on the details). Pros: obvious way out. Cons: extra clutter on a small chart. Effort: S.

**Decisions inside the recommendation**
- Scrolling the page: do not unpin. Scrolling should never hide what you are reading. A tap elsewhere or a tap on another control clears it.
- Range buttons: unpin, because the point may no longer be on the chart.
- Two charts: pinning one clears the other (only one pinned at a time).
- Photo dots: the first tap on a dot still opens the photo, not a pin.
- Rotating or resizing the screen: unpin.

**Ideas you may not have thought of (optional)**
- Pinned point gets a slightly larger dot so it is clear it is "held".
- Left and right arrow keys move a pinned point (helps I-116).
- Leaving the screen (switching tabs) clears the pin automatically.

**Watch-outs**
- iPhone sends a pretend mouse click about 300 ms after a tap; it could clear the pin straight away, so ignore mouse events shortly after a touch.
- Pin and clear must use the same "outside tap" check for mouse and touch, or desktop hover will behave differently.
- Accessibility: pinned details should be readable by screen readers (a polite live region) and Escape should clear them. Facts only, no new medical wording, nothing leaves the phone, no cost.

**Owner questions**
1. Should scrolling the page keep the details? Suggested: yes, keep them.
2. Should the details stay on when you tap a range button? Suggested: no, they clear.

## After-build ideas — 2026-11-30

**What landed:** a tap on the weight chart now keeps the weigh-in details until you tap away; slide moves them, range buttons and Escape clear them.

**Follow-ups**
1. **Let a mouse click keep the details on a computer.** Today only hover shows them (a click does not pin, because the chart drops its point when the mouse leaves). Helps anyone using the app on a laptop. Small, optional.
2. **Check pinned details are read out by screen readers** (a polite live region), as the opening pass suggested. Helps VoiceOver users now that details stay up. Pairs with I-116.

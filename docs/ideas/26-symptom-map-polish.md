# 26 — Symptom map polish (ideas)

## Opening ideas — 2026-11-30

**The request, restated:** five small tidy-ups on the Symptoms screen: I-02 shot days on the weekly chart, I-03 a more noticeable hidden-symptoms note, I-04 tap a legend colour to highlight, I-05 numbers on/off, I-06 reword the "3 days" note.

Context: workflows 04c/04d built the 7-day map (`SymptomMap.tsx`) and drill-down (`SymptomDetail.tsx`, `InjectionWeekChart.tsx`). The 3-day hide rule stays (owner's rule, S-06).

### I-02 Shade shot days on "Each injection week"
Finding: that chart has one dot per injection week, and each dot already sits on the shot day. So there is no "non-shot day" to shade. Real options:
1. **Recommended:** a faint vertical band behind each dot, plus "💉" under the date label. It is one soft tint and needs no new data. Effort S.
2. Alternate shading per injection week (shot to next shot), which makes each week read as a block. Effort S–M, busier.

Question: is "a faint band and 💉 at each dot" what you pictured? Suggested: yes.

### I-03 Hidden-symptoms note easier to notice
1. **Recommended:** keep the card, give it a stronger look: a left accent bar, slightly larger text (text-sm, ink colour, not muted), and move it directly under the grid, above the legend. Effort S.
2. Make it a tappable "Show anyway" row that reveals the hidden rows. Useful, but changes the 3-day rule's feel (M).

Proposed wording (with the I-06 reword): "2 symptoms are tucked away because they weren't logged in the last 3 days: Fatigue, Headache."
Question: none needed. Suggested: option 1.

### I-04 Tap a legend colour to highlight
1. **Recommended:** legend swatches become 44 px buttons; tapping one fades every other square to about 30% and shows "Showing severity 3" with a Clear link. Tap again to clear. Local screen state only. Effort S–M.
2. Highlight with an outline instead of fading. Simpler, but weak on small squares.

Question: should it also fade the row labels? Suggested: no, only the squares.

### I-05 Numbers on/off
1. **Recommended:** a "Show numbers in squares" switch, stored on the phone (like "Show milestones"). Default on, so nothing changes today. Effort S.
2. One-tap "123" toggle on the map card itself. Quicker to try, but easy to knock by accident.

Owner question: should the option live in **Settings** or on the **Symptoms screen**? Suggested: on the Symptoms screen (a small "Numbers: on/off" button in the map card header), since you will want to try it while looking at the map. It would still be saved on the phone. Settings is the safer, tidier home if you want the map header kept clean. Note: the notepad says "Profile", but display switches live in Settings.

### I-06 Reword "not logged in over 3 days"
1. **Recommended:** "…weren't logged in the last 3 days" (full wording above). It reads naturally under "Last 7 days".
2. "…have no entries since [weekday]" (more precise, needs per-symptom dates; M).

Question: none. Same words also fix the empty-state line: "Nothing logged in the last 3 days." can stay as is.

### Ideas you may not have thought of
- Show "last logged Mon 23" per hidden symptom in the note (facts only).
- Let the legend tap also work from the numbers (long-press a square to highlight its level).
- Remember the numbers choice per phone so the doctor report matches the map.

### Watch-outs
- No medical wording needed anywhere; all text is facts about your logs.
- Keep the 3-day rule and its tests unchanged (D-08).
- Colour is not the only cue: highlighting must keep the numbers and the accessible row labels working (I-12).
- Phone-only setting; no cost or privacy impact.
- I-01 (tap a day-square) is a natural neighbour of I-04; keep it separate.

## After-build ideas — 2026-11-30

1. **What landed:** shot-day bands, a clearer tucked-away note, tap-the-key highlight and a Settings numbers switch on the Symptoms screen.
2. **Follow-ups:**
   - Tap a day-square to read it ("Nausea, Mon 23: 4 of 5"). Highlighting now exists, so this is the natural next step and helps screen readers (I-01).
   - Tap a dot on the injection-week chart to read its date and score. On long histories only every other date is shown, so a tap would fill the gap (I-134).

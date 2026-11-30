# 23 — Undo water + visit reminder

## Opening ideas — 2026-11-30

**The request, restated:** Add a short "Added 8 fl oz · Undo" after a water "+", and a Home card before an appointment that opens the doctor report.

### I-97 Undo water

How it works today: a "+" calls `announceFill('water')`, then saves. The pop-up appears `WATER_WAIT_MS` (2 s) after the last tap.

**A. Chip that removes the amount (Recommended).** Show "Added 8 fl oz · Undo" for about 5 s, in the same style as the "barely ate" Undo on Food. Undo takes off exactly what that tap added. Pros: simple, matches an existing pattern. Cons: needs one small "cancel pending pop-up" note. Effort S.

**B. Chip that undoes the whole burst.** Several quick taps add up ("Added 24 fl oz · Undo") and Undo removes all of them. Pros: matches the pop-up, which also waits for the burst to end. Cons: could undo more than the owner meant. Effort S–M.

**Pop-up interaction.** If Undo lands before the pop-up shows, cancel the pending timer. Otherwise the pop-up reports a fill that no longer exists. If Undo brings the total back to where it started, the pop-up should show nothing. If the pop-up is already showing, leave it alone and let it fade. The pop-up reads today's totals itself, so it likely needs a new `cancel` note in `fillEvents.ts`. If Undo is rarely used within 2 s, a simpler way out is to restart the 2 s wait after Undo, so the pop-up compares real totals.

**Edge cases:**
- Undo on a past day on Food (no pop-up there).
- Leaving the page while the chip is up (the chip just goes; the amount stays).
- The "−" button already exists on Food (18), so check the chip and "−" don't both fire.
- Two taps in a row. Undo should remove only the last add.
- The bonus-cup state past the goal: after Undo, "Goal reached" should step back correctly (see I-103).

**Owner question:** Undo the last tap only, or the whole burst? Suggested: last tap only. It is the plainest, and the "−" button covers the rest.

### I-43 Visit reminder

**Check in the code:** the report's default period is "last appointment on or before today, through today". On the day before a visit, that is the *previous* visit through today, which is what you want. **On the day of the visit, an appointment dated today becomes the start, so the report covers only one day.** Questions typed on the report also save to the last appointment on or before the end date, so they would attach to the previous appointment, not the upcoming one.

**A. Card the day before only, opens `#/report` as is (Recommended).** Facts only: "Appointment tomorrow, 9:30 · Dr X". One button: "Make report for this visit". Pros: no report changes, so the default period is already right. Cons: nothing on the day itself. Effort S.

**B. Card the day before and the day of.** Needs the report to take "end at this appointment, start at the one before" (e.g. a `?visit=<id>` link). It would also fix where questions are saved. Pros: covers the morning of the visit. Cons: touches the report's period and questions logic. Effort M.

**Edge cases:**
- No upcoming appointment, or one already passed: no card.
- Two appointments on one day: use the earliest.
- First-ever appointment: the report starts from the first entry (works today).
- Dismissed: hide for that day, as the weigh-in card does.
- Reminders show only when the app is opened (no notifications in a web app).
- Time zone and date rollover at midnight.

**Owner question:** Show it the day before only, or also the day of? Suggested: the day before for now (A). Add the day of with B only if you often make the report on the morning.

### Ideas you may not have thought of
- Show "Questions saved: 3" on the card, linking to the report's questions box.
- Offer "Add to calendar" for appointments, on a share file (no network).
- Mention on the card when the last backup was made, before sharing a report. Facts only.

### Watch-outs
- No medical wording is needed; the card is dates and a button. Keep it free of advice such as "ask about your dose".
- No cost or privacy change. Nothing leaves the phone.
- Undo must never change the water goal or step size.

## After-build ideas — 2026-11-30

**What landed:** Water Undo chip and a Home visit card (day before and day of), with the report starting at the previous visit on a visit day.

**Follow-ups:**
- I-122: show "Last backed up" on the visit card, so you can see your data is safe before sharing a report. Facts only.
- I-123: reuse the Undo chip after other quick logs (e.g. a weigh-in), so a stray tap is easy to fix.

Already logged: I-121 (questions typed the day before a visit should go to the next visit).

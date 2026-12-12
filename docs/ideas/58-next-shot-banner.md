# Ideas — 58 next-shot banner

## Opening ideas — 2026-12-12

**The request, restated:** show a banner at the top of the app that tells you the date of the next shot.

Today Home already has a "Next shot Thursday · label" journal line (in the Home list of entries), and Doses has a "Next injection" sticky. Neither is at the very top, so the date is easy to miss.

### Approaches

1. **Taped strip on Home only.** A slim taped label at the top of Home: "Next shot · Thu 18 Dec · in 6 days". The old Home line goes away. Owner sees: one clear date as soon as Home opens. Pros: calm, no crowding elsewhere. Cons: not visible on other tabs. Effort S.
2. **Strip on every tab.** Same strip under the header on all pages. Pros: always visible. Cons: eats screen on pages like Food and Weight; feels like a nag; most pages do not need it. Effort M.
3. **Slim plain line (no tape).** One line of handwriting under the title, no sticky. Pros: smallest, least alarming. Cons: easily mistaken for a caption, so it may not read as "a banner". Effort S.
4. **Sticky note with a button.** A sticky: "Next shot Thu 18 Dec" plus "Log it" once the day arrives. Pros: one tap to log. Cons: taller, pushes Home down, and a button on a banner starts to feel like a prompt. Effort M.

**Recommended: 1.** It answers the request where the owner opens the app, matches the tape-label look, and costs little space. Tapping it goes to Doses (same as the old line does now).

### Content and states
- Normal: date plus "in N days".
- Due today: "Next shot · today".
- Overdue: facts only, "Was due Thu 11 Dec · 1 day ago". No red, no exclamation mark, no "you missed".
- No injection logged yet: hide the banner, or say "Log your first shot to see the next date".
- Show the last shot's dose? Optional. Leave it out; the dose is already in the journal line below, and a banner showing a dose can read as "take this".
- Dismiss: no. A date that can be hidden stops being useful. It should simply sit there.

### Ideas you may not have thought of (optional)
- Let the strip carry the day-count only in the last 2 days, so the rest of the week it is just a date.
- A "snooze" for the iPhone home-screen app badge is not possible without notifications; skip unless you want reminders as a separate change.
- Tap and hold to add the date to the phone calendar (a file you choose to share, no account).

### Watch-outs
- Product rule: dates only, never advice. No "take your dose" wording; no dose suggestions.
- Overdue wording is the main risk: keep it neutral, no "late" or "missed" warnings. Anything about what to do after a missed dose is medical guidance and needs sourced wording; do not add it.
- iPhone safe area: the strip must sit below the notch/status bar in the installed app.
- Home top is already busy; avoid stacking this with the existing alert card.
- Cost and privacy: no effect; dates come from data on the device.
- Avoid saying it twice: remove the "Next shot" line from Home's list, or keep the list line and drop the banner on Home.

### Open questions for the owner (answered: Home only, plain-facts overdue, tap opens Doses, old line removed)
1. Home only (recommended), or every tab?
2. Overdue: plain facts ("was due 11 Dec") in the same calm look, or no special overdue state?
3. Should tapping open Doses (recommended) or go straight to Log injection?
4. OK to remove the existing Home "Next shot" line so it is not shown twice?

## After-build ideas — 2026-12-12

**What landed:** a blue tape strip under Home's date showing the next shot date (usual, shot day, overdue wording), tapping opens Doses; the old Home line is gone. Built and pushed, not yet online.

**Quick wins**
- Look at the strip on the real phone in all three states, especially tilt and wrapped dates at 320 px (I-297). Scripted checks cannot judge the look.
- The strip could carry the calendar-file idea as a later tap-and-hold (I-295, still open).

**Follow-ups**
- Weekday set but no injection logged: decide whether the strip should say anything extra (I-298). Dates only, no advice.

**Anything that felt off**
- "Shot day: today" has "today" twice in feel next to the small date; fine, but read it on the phone.
- The overdue strip uses the same colours as the usual one, as chosen. That is calm, but easy to miss at a glance; the owner may want to judge this after a real overdue day.
- The wording of the screen-reader name ends "Opens Doses", slightly different from the plan's "Open doses". Harmless, but be consistent with other links.

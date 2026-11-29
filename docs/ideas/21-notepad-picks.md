# 21 — Three picks from the notepad (I-23, I-69, I-87)

## Opening ideas — 2026-11-29

**The request, restated:** Build three small notepad ideas (recent foods, a plain build version in Settings, weight change for the chosen range) and put them online after the usual workflow.

### I-23 Recent foods
- **A (Recommended): read recents from the existing food log.** Each log entry already stores its own copy of the food's name and numbers, so no new table or stored field is needed. The Log food sheet shows a "Recent" list of the last few different foods; one tap fills the sheet, and the owner picks the meal and servings and logs. Pros: nothing new stored, works offline, covers unsaved foods and online picks. Cons: if the owner deletes a log entry, that food leaves "Recent". Effort S.
- **B: a separate "recents" table.** Survives deleting entries, but needs a database upgrade and backup/restore handling. Effort M. Not worth it.
- **Edge cases:** Show the last 8 distinct foods, newest first. Treat two entries as the same food when name and numbers match (ignore case). Look back about 60 days, so it stays quick. Show nothing when the list is empty, and hide it once the owner types in the search box. Foods already in My Foods can show in both lists; label the section "Recent" and skip any that are an exact match for a My Foods row.
- **Questions:**
  1. One tap logs straight away, or fills the sheet so you can change meal and servings first? Suggested: fills the sheet (a stray tap does not log).
  2. Servings: start at 1, or at what you used last time? Suggested: last time's amount.

### I-69 Build version and date in Settings
- **A (Recommended): the build date and time only,** set when the app is built, shown as "App updated: 29 Nov 2026, 14:05". Simple to compare with the last deploy.
- **B:** date plus a plain number ("Version 21"). It needs someone to bump it by hand, so it will go stale. Skip.
- **What "version" means:** the date and time the app was built, not a commit code. If the Home Screen copy shows an older time than the website, it has not updated yet.
- **Edge cases:** Show the date in the phone's own local time. In dev and tests it shows "Development build". The text must be set at build time only; nothing is fetched.
- **Question:** Show it at the bottom of Settings in small muted text? Suggested: yes.

### I-87 Weight change for the chosen range
- **A (Recommended): one muted line under the range toggle,** e.g. "−2.1 lb over 30 days (first to last weigh-in)". Uses the weigh-ins shown in the range, in the owner's units. Effort S. Same line on Home and Body so they agree.
- **B:** show it only on the Body screen. Less to build, but Home has the range toggle too, so the two would disagree.
- **Edge cases:** Fewer than 2 weigh-ins in the range: show "Not enough weigh-ins in this range" (or nothing; see the question). "All": label "since your first weigh-in", which will match Home's change since start. Use the raw weigh-ins, not the 7-day average, and say so in the label. Round to 0.1. Zero change reads "No change". Use "−" and "+" signs and no colour judgement (no green for loss). The label says the actual span ("over 12 days") if the first weigh-in in range is well after the range start.
- **Questions:**
  1. Should the line say the real dates ("12 Nov to 28 Nov") instead of "30 days"? Suggested: "30 days", plus the real span only when it differs a lot.
  2. With fewer than 2 weigh-ins, show a quiet note or nothing? Suggested: a quiet one-line note.

### Ideas you may not have thought of (optional)
- Tap "Recent" rows' small "x" to hide a food you never want suggested (stored on the phone).
- Make the build line tappable to copy it, handy when you report a problem.
- A "Check for update" button next to the build line, doing a plain reload of the app files.

### Watch-outs
- Product rules: nothing here recommends doses or amounts; the weight line is facts only (no "good" or "bad" wording, no colour praise). No medical wording is needed.
- Privacy: recents come from data already on the phone; the build date is baked in at build time; no new network calls.
- Cost: $0. A build-time define in `vite.config.ts` adds nothing to hosting.
- Keep the Recent list from re-sending foods online; picking one must never trigger a search.

## After-build ideas — 2026-11-29

**What landed:** Recent foods (5) in Log food, an "App updated" line at the bottom of Settings, and a weight-change line under the 7/30/90 day buttons on Home and Body.

**Follow-ups**
1. **Tap the weight-change line to see the two weigh-ins it used** (dates and weights). Why: "over 28 days" is easier to trust when you can see which weigh-ins it compared. Facts only.
2. **Pre-select the meal you used last time for a Recent food.** Why: the form fills the numbers and servings, but you still pick the meal each time; the same food is usually eaten at the same meal.
3. **Tap the "App updated" line to copy it.** Why: handy when you report a problem or check that the Home Screen copy matches the website. Pairs with I-110 ("Check for update").

**Anything that felt off:** Nothing serious. The weight line says "over 28 days" under a "30 days" button, which is honest but may look like a mismatch at first glance; the tap-for-detail idea above would explain it. Recent foods leave the list when the matching log entry is deleted (known and accepted).

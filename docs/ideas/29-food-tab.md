## Opening ideas — 2026-12-01

**The request, restated:** Put Food in the bottom tab bar where Profile is now, and move Profile into the ☰ menu on Home.

### Approaches
1. **Profile last in the menu, plain swap (Recommended).** Tabs: Home, Doses, Body, Symptoms, Food. Menu: Doctor report, Appointments, Backup, Profile, Settings. Profile sits next to Settings because both are "about me and the app". Food becomes its own tab, so `activeTab` no longer maps food to home; report/appointments/backup still map to home. Pros: smallest change, nothing new to learn. Cons: Profile is only reachable from Home. Effort: S.
2. **Same, plus a "Profile" link inside Settings.** Pros: a second route from the screen people already associate with setup. Cons: two doors to one page; Settings has no back link yet (I-45). Effort: S.
3. **Profile first in the menu.** Pros: it is the most personal item. Cons: Profile is rarely needed (set once), so it would push the often-used report and appointments down. Effort: S.

**Pick:** approach 1. Keep the Home sticky note and Food's "Set a target" pointing at Profile, but give them `?from=home` / `?from=food` so Profile shows a back link as the other menu pages do. Food no longer needs `?from=home`; as a tab it needs no back link. Home's links into Food should simply open the tab.

### Fresh small ideas (optional)
- Show today's protein as a tiny number under the Food tab label (facts only, no target colour).
- Show your name (from Profile) as a small line on the menu's Profile row.
- Let the menu also open from Food and Body, so Profile is not Home-only.

### Watch-outs
- No medical wording or data changes; this is navigation only.
- Five tabs stay five, so label widths do not change. Check the handwritten "food" label fits.
- Old bookmarks and links to #/profile must still work.
- Profile loses its tab highlight; decide it highlights nothing (or Home), since it opens from the Home menu.

## After the build — 2026-12-02

Landed: bar is doses, body, home (raised on yellow tape), symptoms, food; Profile moved into Home's menu with back arrows.

Follow-ups:
1. Narrow-phone check (320 px) of the raised tape and five labels; real-iPhone check joins I-143.
2. Menu only on Home, so Profile is two taps from other tabs (I-148 covers it).
3. Floating "Take a closer look" chip sits near the bar; check it never covers the raised Home tab.
4. Wavy underline and tape: confirm they are clear in Plain mode / Reduce motion (pairs with I-135).

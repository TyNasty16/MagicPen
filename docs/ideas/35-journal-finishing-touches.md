# 35 — Journal finishing touches

## Opening ideas — 2026-12-03

**Request:** finish the journal look: handwritten empty-state lines (I-154), varied sticky notes (I-155), varied small labels (I-170), a hand-drawn stamp on the milestone pop-up (I-139).

### I-154 Empty-state lines
- A: change words only, in the same pencil text. Safe, S.
- B: words plus a small pencil squiggle or arrow beside them. Looks nicer, M, but needs SVG with no `data:` images.
- **Pick A.** Short lines, same font, no new art. Keep the instruction lines whole.

### I-155 Sticky notes
- A: small `stickyLook(text)` next to `tapeLook` giving tilt, shade, and a corner fold, from the note's words. Notes: Doses "next injection" (-0.6deg), Home profile (-1), weigh-in (-1), visit card (+1).
- B: only change the fixed tilts by hand. S, but still repeats.
- **Pick A.** Same hash approach, tested like `tapeLook`. Keep text colour fixed so contrast stays 4.5:1; vary only the paper shade, never lighter than today.

### I-170 Small labels ("now", "lost", "to goal", "next injection")
- A: `labelLook(text)` giving tilt (-1.5..1.5deg), slight size (15-17px) and 2 pencil greys.
- B: reuse `tapeLook` as is. Less code, but it carries tape-only fields (torn edge).
- **Pick A**, sharing the same `hash`. Greys must pass 4.5:1 on the sand background; use only the existing `text-pencil` or darker.

### I-139 Milestone stamp
- A: inline SVG ink circle (wobbly ring) around the title, drawn in with a stroke animation; Reduce Motion shows it already drawn.
- B: a rotated rectangular "stamp" border with the title inside, no animation.
- **Pick A.** Inline SVG, so CSP is fine. Keep the title and lines readable at the same size; ring is decoration only (`aria-hidden`). Make sure it does not clash with the confetti or the slam-in.

### Empty-state sentences found in src
| Where | Today | Proposed |
|---|---|---|
| Injections.tsx:49 | No injections logged yet. | Nothing logged yet. |
| Food.tsx:162 | Nothing logged yet today. / Nothing logged on this day. | Nothing yet today. / Nothing this day. |
| Food.tsx:212 | No saved foods yet. When logging a food, tick "Save to My Foods". | Nothing saved yet. Tick "Save to My Foods" when you log one. |
| Measurements.tsx:81 | No [field] entries yet. | No [field] yet. |
| Measurements.tsx:39 | Log your waist to see it | Log your waist to see it (keep; it is an instruction) |
| SymptomMap.tsx:36 | Nothing logged in the last 3 days. | Nothing in the last 3 days. |
| Appointments.tsx:28 | No appointments yet. Add a visit to keep notes and questions for next time. | No visits yet. Add one to keep notes and questions. |
| Weight.tsx:110 | Log your first weigh-in to start your graph. | Log a weigh-in to start your graph. |
| Home.tsx:164, Weight.tsx:112 | No weigh-ins in the last N days. Choose "all" to see earlier ones. | None in the last N days. Choose "all" for earlier ones. |
| SymptomDetail.tsx:45 | Log your injections to see which days X tends to show up. | Keep as is (instruction with meaning). |
| SymptomDetail.tsx:54 | No injections logged in the last 8 weeks. | No injections in the last 8 weeks. |
| Backup.tsx:131, 203 | No backup yet. | Keep (status; clarity beats charm). |
| FoodSheet.tsx:314 | No match. Try fewer words, or type the values below. | Keep (instruction). |
| Charts (aria, "No entries") | No entries / No entries yet. | Keep for screen readers. |

Rule used: shorten, never drop the "what to do next" part.

### Watch-outs
- No medical or dose wording touched; none needed. Do not turn "Nothing logged" into anything that sounds like praise or blame.
- Screen readers read the new lines literally; keep them full sentences.
- Same sticky/label looks must not change tap targets or layout shift.
- Cost and privacy: none.
- Effort: M overall; I-154 S, I-155 S-M, I-170 S-M, I-139 M.

### Fresh ideas (optional)
- One "hand" helper file holding tapeLook, stickyLook and labelLook so all share a hash.
- A dev-only sample page showing each look side by side for checking contrast.

## After the build — 2026-12-03

**What landed:** inked milestone stamp, varied sticky notes and small labels, and short handwritten empty-state lines, with instructions kept whole. Delivers I-139, I-154, I-155, I-170.

**Follow-ups**
- I-178: let the stamp's tilt and ink vary by milestone kind (weight, injections, streaks), so repeat pop-ups do not look identical. Helps the pop-up feel earned, not stamped out.
- I-179: give the stamp's look a real-phone check with the longest titles and Reduce Motion, since the pop-up was never shot live (needs a round number). Prevents squeezed or clipped titles reaching you first.

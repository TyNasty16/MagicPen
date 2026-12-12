## Opening ideas — 12 Dec 2026

**Request, restated:** Remove the pace line ("About −4.0 lb a week") and the goal line from Home; they stay only on Body.

**Approaches**
1. **Just stop rendering them (Recommended).** In `MiniGoals.tsx`, stop showing `notes.top` / `notes.bottom`. Keep the straight-fit computation, since the next-mini-goal "~date" needs it. Owner sees Home without the two lines and nothing else changes. Pros: tiny, safe. Cons: Home still calls `trendNotes()` for text it doesn't show. Effort: S.
2. **Also stop using `trendNotes` on Home.** Compute the fit directly in `MiniGoals.tsx` or a small helper in `trend.ts`, and leave `trendNotes` to Body only. Pros: cleaner code. Cons: more to touch and test for no visible gain. Effort: S–M.

**Risks**
- The next-mini-goal "~date" must still show and match what it showed before; check it is unchanged.
- Body's TrendNotes must not change (same text, same wording).

**Open question:** none.

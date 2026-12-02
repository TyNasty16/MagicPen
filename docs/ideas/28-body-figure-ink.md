# 28 — Body figure in pen-outline style (I-138)

## Opening ideas — 2026-12-01

**The request, restated:** make the injection-sheet figure and BodyMap look like the rest of the journal (pen outline, wobble, colour slightly outside the lines) instead of the old flat beige drawing.

### Approaches
1. **Restyle only (recommended).** Keep BODY_PATH and ZONES untouched. Swap tan stroke/fill for pen #4d4740 at ~1.6px with the `wobble` filter, paper-tone fill drawn as an offset copy at opacity .55–.7. Zones become pen-ringed ovals: recent = rust hatch lines (not just colour), rested = ink-blue wash, suggested = dashed pencil ring (already dashed), selected = thicker double ring. Pros: site positions and tap areas cannot move; tiny diff; matches 27d thumbnail. Cons: silhouette stays the smooth "blob". Effort S.
2. **Redraw the outline by hand.** New path with slightly uneven lines, a few extra strokes (collarbone, knees, elbow creases), same zone ellipses on top. Pros: truly looks sketched. Cons: BodyThumb shares the outline so it must be re-checked; ZONES must still land on abdomen/thigh/upper arm; more review. Effort M.
3. **Restyle plus light sketch marks.** Approach 1 with a few pencil hatch/shade strokes (belly button, spine line on back already exists) in pencil #776c5e. Pros: nearly the look of 2 at the cost of 1. Cons: more marks to keep calm. Effort S–M.

**Pick:** approach 1, optionally with the spine/navel marks from 3. Reason: the sites are medically sourced, so geometry should not change for a styling task.

### Fresh small ideas (optional)
- Tiny handwritten "front" / "back" captions under each figure.
- Last-used date as a small pencil note beside each zone (facts only), not just in the list.
- A one-time look at the sheet in dark/large-text settings, since hatch plus colour must carry meaning.

### Watch-outs
- Sites stay exactly abdomen, thigh, upper arm (Wegovy label); no dose or "best site" advice. "Suggested" stays a rotation hint only.
- Keep the 44px invisible tap ovals (rx/ry +10) unchanged.
- Meaning never by colour alone: keep hatch/dash/ring differences and the text labels in the grid.
- The wobble filter must not shift the zones visibly; apply it to outlines, not to hit areas.
- No new fonts or network calls; $0.

## After the build — 2026-12-02

**What landed:** the body figure and BodyMap now have a pen outline on paper with colour slightly outside the lines; zones and tap areas unchanged.

**Follow-ups**
- Add "chosen" (rust fill with outer ring) to the legend; it is the only state not listed (I-152).
- Strengthen the sage "rested" wash a little; it is light on paper. Check on a real phone first (I-153).

**Still open from opening:** front/back captions (I-144), last-used pencil note per zone (I-145).

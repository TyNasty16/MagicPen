# 30 - Less AI feel (ideas)

## Opening ideas - 2026-12-02

**The request, restated:** The AI-feel score fell from 62 to 39; make the app feel hand-made by explaining less, drawing the charts in pen, shortening Quick add, and varying the headings, without touching safety wording.

### 1. Cut the explaining
- **A. One "?" per screen** opens a short key sheet (the four legends, one place each). Pros: calm pages, one habit to learn. Cons: a key behind a tap. Effort M. **Recommended.**
- **B. Keep keys but write them as a margin note** in handwriting, one line. Pros: nothing hidden. Cons: still reads as explaining. Effort S.
- **Pick A**, with the BMI note and the Calendar-reminder paragraph cut to one line and each Settings switch trimmed to one sentence. Keep inline anything that explains a colour (see risks).

### 2. Hand-drawn charts
- **A. Restyle in place** (Recharts): ink axes, Caveat tick labels, end-of-line labels, hatched bar fills via an SVG pattern. Pros: small diff, behaviour and tap-to-pin untouched. Cons: Recharts limits how wobbly the lines get. Effort M. **Recommended.**
- **B. Redraw by hand in plain SVG** (own chart code). Pros: full control of the look. Cons: loses tap-to-pin, range toggle and tests; large risk. Effort L.
- **Pick A**, covering TrendChart, PatternChart and InjectionWeekChart together so they match.

### 3. Quick add line
- **A. One handwritten line, each word a link** ("log: dose · weight · symptom · food"). Pros: lightest look. Cons: words are small to hit. Effort S.
- **B. Same line with padded tap rows** of at least 44 px. **Recommended**: it keeps the look and the touch target.

### 4. Vary the headings
- **A. Tape for main sections, pen underline for minor ones, margin note for sub-labels.** Effort S. **Recommended.**
- **B. Tape only on Home and tab titles.** Effort S; screens may feel plain.

### Key risks
- Charts keep a text summary and aria label; tap-to-pin and keyboard use must still work.
- End-of-line labels must not overlap; hatch pattern plus a direct label (never colour alone) for severity and BMI categories.
- Every "?" and Quick add link: 44 px target, with a visible label.
- The BMI category words stay exactly as sourced from the CDC; only the note around them is shortened.
- NOT to be cut or hidden: disclaimer, "When to get help", label-sourced text, "not medical advice", backup and password wording.
- Mockups: you asked for them, but this pass is words only; the planner can ask for them.

### Fresh small ideas (optional)
- I-154: Replace a few stock empty-state sentences with a short handwritten line ("nothing yet").
- I-155: Slightly vary the tilt and ink of sticky notes so no two look stamped.
- I-156: Re-run the AI-feel review after the build and keep the score in the docs.

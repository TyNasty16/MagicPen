# 41 — Calmer weight chart

## Opening ideas — 2026-12-05

**The request, restated:** make the weight graph easier to read by letting the trend curve stand out and quieting everything else (dots, lost patch, dose lines), and remove the "you" label.

**What I found in the code and screenshots**
- The thickest mark on the chart is not the curve. The BMI-coloured line joining the weigh-ins is 3 px; the curve is 1.8 px. That joining line is the likely cause of the "crowded" look.
- The thick red segment near 240 lb on 90d is that joining line, not a bug: two weigh-ins several days apart, with the line running below the curve there. Nothing else draws it. It was never an explicit design choice, so it needs an owner decision (see approaches).
- Dots are 4 px red with a 2 px paper ring, so they look bigger and clump. Stems are 1 px. Dose lines are 1.5 px dotted.

**Approaches**
1. **Quiet everything except the curve (all style).** Curve thicker (about 2.5 px) and darker; dots about 2.5 px with no ring, lighter; joining line thin (about 1 px) and softer; patch fainter; dose lines about 1 px. Owner sees: same chart, calmer, one clear line. Pros: matches the brief exactly. Cons: BMI colour is harder to see on a thin line. Effort: S.
2. **Move the BMI colour onto the dots only and drop the joining line.** Owner sees: dots coloured by category, the curve as the only line. Pros: biggest cut in clutter. Cons: removes a line the owner did not ask to remove; colour changes show less clearly between dots. Effort: S–M.
3. **Approach 1 plus the curve in a quiet halo** (a paper-coloured under-stroke so the curve stays clear where dots and stems cross it). Pros: fixes overlap directly. Cons: a little extra drawing, tiny risk with the wobble filter. Effort: S.

**Recommended: 1, with the halo from 3 only if the shots still look busy.** It follows the brief and keeps the BMI colours. Question for the owner: is thinning the joining line (not removing it) fine?

**Fresh, optional**
- Fade the dots more on 90d and All than on 7d and 30d (this is I-186).
- Make the pinned (tapped) dot clearly larger so it stands out against the smaller dots (I-124).
- Keep the stems lighter than the dots so they read as a texture, not lines.

**Watch-outs**
- BMI colours must stay with "not a diagnosis" wording; thinner lines must still be tellable apart (I-86, colour-blind readers).
- Dots still need a sensible tap/hover area and the photo badge must stay reachable.
- No wording or data changes. Wobble filter and Plain-mode ideas unaffected. $0, nothing leaves the phone.
- Out of scope: text above the chart, bottom dates, goal-date maths (I-184), new tap features.

## After-build ideas — 2026-12-05

**What landed:** the trend curve (2.8 px, darker) now leads; dots, joining line, lost patch, stems and dose lines are quieter; "you" is gone. No halo needed.

**Quick wins**
- If BMI colours look too faint on the phone, raise the joining line to about 60% and the dots to r 3 (I-199).
- Give the latest weigh-in a slightly stronger dot, since "you" no longer marks it (I-200).
- Soften the pinned dot's size step: r 6 against 2.6 resting dots is a big jump (I-124).

**Follow-ups**
- Real-phone look check of the fainter colours, with colour-blind readability (join I-143, I-86). Why: only mocked shots were checked.
- Give dose labels their own row (I-192), still open from 40.

**Felt off:** nothing in the shots; the only risk is BMI colour on a 1 px line at 45%, so judge it on the phone before anything else.

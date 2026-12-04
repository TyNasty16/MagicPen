// The short key behind each screen's circled "?" (workflow 30): how to read the page, so the page itself explains less.
// Facts about the page only — never dose or medical advice. Safety wording stays on screen, not here.

export type KeyScreen = 'home' | 'doses' | 'body' | 'symptoms' | 'detail' | 'food';

export const KEYS: Record<KeyScreen, string[]> = {
  home: ['• done   × injection   − symptom   ○ coming up', 'Tap the weight, the shaker, the glass or a line to open it.'],
  doses: ['× an injection you logged.', 'Tap a line to edit or delete it.'],
  body: [
    'On a chart, “you” is your latest reading. On the weight chart, the straight dashed blue line is your trend; past “today” it carries on faintly inside a shaded band, a guess at where it would go if this pace continued. A dotted line marks a dose change.',
    'On the calendar, a circled day has a weigh-in; a double circle has a photo too.',
    'Tap a day or a point to open it.',
  ],
  symptoms: [
    '− a symptom you logged. Tap a line to edit it.',
    'On the map, 💉 marks an injection day and the number is the highest severity that day (1–5).',
    'The trend compares these 7 days with the 7 before. Tap a symptom for details.',
  ],
  detail: [
    'The bars show the average severity (1–5) on each day after your shot.',
    'The weeks chart shows the average per injection week; a dashed line marks a dose change.',
    'The trend at the top compares your last 2 injection weeks with the 2 before.',
  ],
  food: [
    'One shape is coloured in for every tenth of your target.',
    'Food piles onto the plate as your calories reach your target.',
    'Tap a food to edit it.',
  ],
};

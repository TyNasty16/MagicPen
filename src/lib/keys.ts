// The short key behind each screen's circled "?" (workflow 30): how to read the page, so the page itself explains less.
// Facts about the page only — never dose or medical advice. Safety wording stays on screen, not here.

export type KeyScreen = 'home' | 'doses' | 'body' | 'symptoms' | 'detail' | 'food';

export const KEYS: Record<KeyScreen, string[]> = {
  home: [
    '• done   × injection   − symptom   ○ coming up',
    'Weight chart: the dashed line is your trend; past “today” the dotted line and band are a guess at where it would go if this pace continued, not a promise. The colour is the adult BMI category for your height (CDC), a screening measure, not a diagnosis.',
    'Tap the weight, the shaker, the glass or a line to open it.',
  ],
  doses: ['× an injection you logged.', 'Tap a line to edit or delete it.'],
  body: [
    'On a chart, “you” is your latest reading. On the weight chart, the straight dashed blue line is your trend. Past “today” it carries on, dotted, inside a shaded band: a guess at where it would go if this pace continued. The band is wider while you have only a few weeks of weigh-ins.',
    'The goal date is a guess from your recent weigh-ins, not a promise. Weight loss on these medicines isn’t a straight line; everything updates with every weigh-in.',
    'The line’s colour shows the adult BMI category for your height (CDC). BMI is a screening measure, not a diagnosis. A dotted upright line marks a dose change.',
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

// Each washi-tape heading is cut a little differently (workflow 32): tilt, width and shade come from its words, so the
// same heading always looks the same but no two headings look stamped. Torn ends are a zigzag clip-path.

const hash = (t: string) => [...t].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

export interface TapeLook { tiltDelta: number; padX: number; shade: number; torn: string }

/** Zigzag ends: x offsets in px for each step down the left and right edges. */
const EDGES = [
  [3, 0, 4, 1, 3, 0],
  [2, 4, 0, 3, 1, 4],
  [4, 1, 3, 0, 4, 2],
];

function tornPath(h: number): string {
  const l = EDGES[h % 3], r = EDGES[(h >>> 2) % 3];
  const steps = l.length;
  const left = l.map((x, i) => `${x}px ${Math.round((i / (steps - 1)) * 100)}%`).reverse();
  const right = r.map((x, i) => `calc(100% - ${x}px) ${Math.round((i / (steps - 1)) * 100)}%`);
  return `polygon(${[...right, ...left].join(', ')})`;
}

export function tapeLook(text: string): TapeLook {
  const h = hash(text);
  return {
    tiltDelta: [-0.8, 0.5, 0, 0.9, -0.4][h % 5],
    padX: [12, 14, 16, 13][(h >>> 3) % 4],
    shade: [1, 0.94, 0.97, 1.04][(h >>> 5) % 4],
    torn: tornPath(h),
  };
}

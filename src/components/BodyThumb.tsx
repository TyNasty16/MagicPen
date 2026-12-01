import type { Site } from '../db/db';
import { BODY_PATH, ZONES } from './bodyFigure';

/** Tiny figure in pen (front or back, whichever shows the site) with the site marked in rust. Decorative. */
export default function BodyThumb({ site }: { site: Site }) {
  const { g } = ZONES[site];
  const [cx, cy, rx, ry, rot] = g;
  return (
    <svg viewBox="28 0 144 396" className="h-14 w-auto flex-none" aria-hidden>
      <path d={BODY_PATH} fill="#fffdf8" stroke="#776c5e" strokeWidth="4" />
      <ellipse cx="100" cy="27" rx="18" ry="22" fill="#fffdf8" stroke="#776c5e" strokeWidth="4" />
      <ellipse transform={`rotate(${rot} ${cx} ${cy})`} cx={cx} cy={cy} rx={rx + 4} ry={ry + 4} fill="#9a3f27" />
    </svg>
  );
}

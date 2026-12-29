/** Corners of a one-piece shape, clockwise, in any units that suit it. */
export type Corner = [x: number, y: number];

/** Part of an ellipse as short straight steps. Angles run clockwise from the right. */
function arc(
  x: number,
  y: number,
  rx: number,
  ry: number,
  from: number,
  to: number,
  steps = 20,
): Corner[] {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const angle = from + ((to - from) * i) / steps;
    return [x + rx * Math.cos(angle), y + ry * Math.sin(angle)];
  });
}

/** Stretches a shape to fill a 2 by 2 box around its centre. */
function fit(corners: Corner[]): Corner[] {
  const xs = corners.map(([x]) => x);
  const ys = corners.map(([, y]) => y);
  const [left, right] = [Math.min(...xs), Math.max(...xs)];
  const [top, bottom] = [Math.min(...ys), Math.max(...ys)];
  return corners.map(([x, y]) => [
    ((x - left) / (right - left)) * 2 - 1,
    ((y - top) / (bottom - top)) * 2 - 1,
  ]);
}

const { PI } = Math;
const TEETH = 6;
const BITE = 0.36;

/**
 * Anything that reads as one object is one shape. Overlapping simpler blocks to
 * fake it leaves gaps and stubs at the joins.
 */
export const silhouettes = {
  tick: fit([
    [0, 0],
    [-20, -20],
    [-12, -28],
    [0, -16],
    [26, -42],
    [34, -34],
  ]),
  receipt: fit([
    [0, 0],
    [180, 0],
    ...Array.from({ length: TEETH * 2 + 1 }, (_, i): Corner => [
      180 - (i * 180) / (TEETH * 2),
      i % 2 ? 241 : 223,
    ]),
  ]),
  /** A round claw with a bite out of the top. */
  claw: fit([
    ...arc(0, 0, 1, 1, -PI / 2 + BITE, 1.5 * PI - BITE, 40),
    [0, 0.05],
  ]),
  /** A dome with straight sides below it. */
  arch: fit([...arc(82, 54, 82, 54, PI, 2 * PI, 32), [164, 110], [0, 110]]),
  /** Tail, foot, neck and head. */
  snail: fit([
    ...arc(234, 122, 31, 28, 2.63 - 2 * PI, 1.07, 28),
    ...arc(235, 233, 14, 14, 0, PI / 2, 6),
    [7, 247],
    ...arc(76, 262, 62, 49, 1.2 * PI, 1.5 * PI, 8),
    ...arc(193, 199, 14, 14, PI / 2, 0, 6),
  ]),
  /** A hard hat, with more brim at the front. */
  hat: fit([
    ...arc(232, 105, 36, 38, PI, 2 * PI, 24),
    [287, 105],
    [287, 116],
    [189, 116],
    [189, 105],
  ]),
  hair: fit([
    ...arc(150, 102, 69, 64, PI, 2 * PI, 32),
    [219, 128],
    [206, 128],
    [206, 102],
    [94, 102],
    [94, 128],
    [81, 128],
  ]),
  glasses: fit([
    [96, 108],
    [146, 108],
    [146, 112],
    [154, 112],
    [154, 108],
    [204, 108],
    [201, 140],
    [157, 140],
    [154, 121],
    [146, 121],
    [143, 140],
    [99, 140],
  ]),
} satisfies Record<string, Corner[]>;

export type Silhouette = keyof typeof silhouettes;

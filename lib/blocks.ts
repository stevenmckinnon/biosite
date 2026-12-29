import type { Block, Shape } from "./scenes.ts";
import { type Silhouette, silhouettes } from "./silhouettes.ts";

type SimpleShape = Exclude<Shape, Silhouette>;

export type Point = [x: number, y: number];

/** Outline points per block. A multiple of 8, so square corners land on a point. */
export const OUTLINE_POINTS = 96;

/** Physics runs at a fixed rate, so motion feels the same at 60 Hz and 120 Hz. */
export const STEP = 1 / 120;

const POSITION = { stiffness: 340, damping: 29 };
const TURN = { stiffness: 300, damping: 27 };
const SIZE = { stiffness: 420, damping: 28 };
/** How quickly outlines and colours catch up with the scroll, per second. */
const CATCH_UP = 34;

/** Distance from the centre of a 2 by 2 box to the shape's edge, by direction. */
function reach(shape: SimpleShape, cos: number, sin: number): number {
  const toBase = sin > 0 ? 1 / sin : Infinity;
  switch (shape) {
    case "block":
      return 1 / Math.max(Math.abs(cos), Math.abs(sin));
    case "ball":
      return 1;
    case "wedge": {
      const slope = 2 * Math.abs(cos) - sin;
      return Math.min(toBase, slope > 0 ? 1 / slope : Infinity);
    }
    case "dome": {
      // Half an ellipse whose centre sits on the base: x² + ((y - 1) / 2)² = 1.
      const a = cos * cos + (sin * sin) / 4;
      const b = -sin / 4;
      return Math.min(toBase, (-b + Math.sqrt(b * b + a * 0.75)) / a);
    }
  }
}

function outline(shape: SimpleShape): Point[] {
  return Array.from({ length: OUTLINE_POINTS }, (_, i) => {
    const angle = (i / OUTLINE_POINTS) * 2 * Math.PI;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const distance = reach(shape, cos, sin);
    return [cos * distance, sin * distance];
  });
}

const ring = outline("ball");

/**
 * Walks round a one-piece shape, keeping every corner and spreading the other
 * points along the edges. Starts where it lines up best with a ball, so it
 * doesn't twist as it changes into something else.
 */
export function trace(corners: Point[]): Point[] {
  const edges = corners.map((from, i) => {
    const to = corners[(i + 1) % corners.length];
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    return { from, to, length, parts: 1 };
  });
  for (let used = corners.length; used < OUTLINE_POINTS; used++) {
    const longest = edges.reduce((a, b) =>
      b.length / b.parts > a.length / a.parts ? b : a,
    );
    longest.parts++;
  }
  const points = edges.flatMap(({ from, to, parts }) =>
    Array.from({ length: parts }, (_, i): Point => [
      from[0] + ((to[0] - from[0]) * i) / parts,
      from[1] + ((to[1] - from[1]) * i) / parts,
    ]),
  );
  const mismatch = (start: number) =>
    ring.reduce((sum, [x, y], i) => {
      const [px, py] = points[(start + i) % OUTLINE_POINTS];
      return sum + (px - x) ** 2 + (py - y) ** 2;
    }, 0);
  let best = 0;
  for (let i = 1; i < OUTLINE_POINTS; i++)
    if (mismatch(i) < mismatch(best)) best = i;
  return [...points.slice(best), ...points.slice(0, best)];
}

const traced = Object.fromEntries(
  Object.entries(silhouettes).map(([name, corners]) => [name, trace(corners)]),
) as Record<Silhouette, Point[]>;

/** Every shape has the same number of points, so any shape can become any other. */
export const outlines: Record<Shape, Point[]> = {
  block: outline("block"),
  ball: ring,
  dome: outline("dome"),
  wedge: outline("wedge"),
  ...traced,
};

/** Where one block sits in one picture, and the way it gets there. */
export interface Pose {
  block: Block;
  rgb: number[];
  layer: number;
  turn: number;
  /** How far the block swings out on its way here. */
  swing: Point;
}

/** What the scroll is asking of a block right now. */
interface Goal {
  x: number;
  y: number;
  width: number;
  height: number;
  turn: number;
  points: Point[];
  rgb: number[];
}

export interface LiveBlock extends Goal {
  /** One pose for each picture, in page order. */
  poses: Pose[];
  /** When this block sets off, as a share of the way between two screens. */
  start: number;
  goal: Goal;
  layer: number;
  vx: number;
  vy: number;
  vWidth: number;
  vHeight: number;
  vTurn: number;
}

export interface Pointer {
  x: number;
  y: number;
}

const toRgb = (hex: string): number[] =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * Gives every block a place in the next picture. A block goes to a place with
 * its own shape and colour where it can. Spares hide exactly behind another
 * block, so the same set is always on screen. Returns a place for each block.
 */
export function assign(from: Block[], scene: Block[]): number[] {
  const free = new Set(from.keys());
  const places: number[] = [];
  const cost = (a: Block, b: Block) =>
    (a.shape === b.shape ? 0 : 400) +
    (a.color === b.color ? 0 : 200) +
    Math.hypot(a.x - b.x, a.y - b.y) +
    Math.abs(a.width - b.width) +
    Math.abs(a.height - b.height);
  const take = (place: number) => {
    let best = -1;
    let bestCost = Infinity;
    for (const i of free) {
      const c = cost(from[i], scene[place]);
      if (c < bestCost) [best, bestCost] = [i, c];
    }
    if (best < 0) return;
    free.delete(best);
    places[best] = place;
  };
  const area = (i: number) => scene[i].width * scene[i].height;
  const largestFirst = [...scene.keys()].sort((a, b) => area(b) - area(a));
  largestFirst.forEach(take);
  const canHide = largestFirst.filter((i) => scene[i].pop === 0);
  for (let i = 0; free.size > 0; i++) take(canHide[i % canHide.length]);
  return places;
}

const SPIN_SIZE = 64;

/** Plans the whole page: which block goes where, for every picture in turn. */
export function createBlocks(
  pictures: Block[][],
  count: number,
  random: () => number = Math.random,
): LiveBlock[] {
  const lap = 2 * Math.PI;
  const routes: Pose[][] = Array.from({ length: count }, () => []);
  pictures.forEach((scene, n) => {
    const places =
      n === 0
        ? routes.map((_, i) => i % scene.length)
        : assign(
            routes.map((route) => route[n - 1].block),
            scene,
          );
    const taken = new Set<number>();
    places.forEach((place, i) => {
      const block = scene[place];
      const before = routes[i][n - 1]?.turn ?? block.turn;
      // The short way round, with the odd full spin for fun. Big blocks would
      // sweep across everything else, so only small ones spin.
      const isSmall = Math.max(block.width, block.height) <= SPIN_SIZE;
      let turn = block.turn + Math.round((before - block.turn) / lap) * lap;
      if (n > 0 && isSmall && random() < 0.35) turn += random() < 0.5 ? lap : -lap;
      routes[i].push({
        block,
        rgb: toRgb(block.color),
        layer: taken.has(place) ? place - 0.5 : place,
        turn,
        swing: [(random() - 0.5) * 90, (random() - 0.6) * 90],
      });
      taken.add(place);
    });
  });
  return routes.map((poses) => {
    const makeGoal = (): Goal => ({
      x: 0,
      y: 0,
      width: 0,
      height: 0,
      turn: 0,
      points: outlines.ball.map(([x, y]) => [x, y]),
      rgb: [0, 0, 0],
    });
    const b: LiveBlock = {
      ...makeGoal(),
      goal: makeGoal(),
      poses,
      start: 0.06 + random() * 0.2,
      layer: 0,
      vx: 0,
      vy: 0,
      vWidth: 0,
      vHeight: 0,
      vTurn: 0,
    };
    settle(b, 0);
    return b;
  });
}

const TRAVEL = 0.64;

/**
 * Aims a block at a point on the page. 2 is the third picture, and 2.5 is
 * half way from there to the fourth. The same place always gives the same goal,
 * so scrolling back undoes exactly what scrolling forward did.
 */
export function aim(b: LiveBlock, position: number): void {
  const at = Math.min(b.poses.length - 1, Math.max(0, position));
  const index = Math.min(b.poses.length - 2, Math.floor(at));
  const share = at - index;
  const from = b.poses[index];
  const to = b.poses[index + 1];
  const { goal } = b;
  const pop = to.block.pop;

  const start = pop > 0 ? 0 : b.start;
  const travel = smooth(clamp01((share - start) / TRAVEL));
  const swing = Math.sin(Math.PI * travel);
  goal.x = mix(from.block.x, to.block.x, travel) + to.swing[0] * swing;
  goal.y = mix(from.block.y, to.block.y, travel) + to.swing[1] * swing;
  goal.turn = mix(from.turn, to.turn, travel);
  // Popping blocks shrink away early, then jump up to size near the end.
  const isAway = pop > 0 && share > 0.12 && share < 0.68 + pop * 0.35;
  goal.width = isAway ? 0 : mix(from.block.width, to.block.width, travel);
  goal.height = isAway ? 0 : mix(from.block.height, to.block.height, travel);

  // Shape and colour change over quickly in the middle. The rest of the way a
  // block is one solid thing or the other, not a lump in between.
  const change = smooth(clamp01((travel - 0.41) / 0.18));
  const a = outlines[from.block.shape];
  const z = outlines[to.block.shape];
  for (let i = 0; i < OUTLINE_POINTS; i++) {
    goal.points[i][0] = mix(a[i][0], z[i][0], change);
    goal.points[i][1] = mix(a[i][1], z[i][1], change);
  }
  for (let i = 0; i < 3; i++) goal.rgb[i] = mix(from.rgb[i], to.rgb[i], change);
  b.layer = travel < 0.5 ? from.layer : to.layer;
}

/** Puts a block straight where it should be, with nothing moving. */
export function settle(b: LiveBlock, position: number): void {
  aim(b, position);
  const { x, y, width, height, turn, points, rgb } = b.goal;
  Object.assign(b, { x, y, width, height, turn });
  b.points = points.map(([px, py]) => [px, py]);
  b.rgb = [...rgb];
  b.vx = b.vy = b.vWidth = b.vHeight = b.vTurn = 0;
}

const REACH = 64;
const PUSH = 15000;

/** Moves one block on by one STEP. */
export function step(b: LiveBlock, pointer: Pointer | null): void {
  const { goal } = b;
  let ax = (goal.x - b.x) * POSITION.stiffness - b.vx * POSITION.damping;
  let ay = (goal.y - b.y) * POSITION.stiffness - b.vy * POSITION.damping;
  if (pointer) {
    const dx = b.x - pointer.x;
    const dy = b.y - pointer.y;
    const distance = Math.hypot(dx, dy) || 1;
    if (distance < REACH) {
      const push = ((1 - distance / REACH) * PUSH) / distance;
      ax += dx * push;
      ay += dy * push;
      b.vTurn += dx * 5 * STEP;
    }
  }
  b.vx += ax * STEP;
  b.vy += ay * STEP;
  b.vTurn +=
    ((goal.turn - b.turn) * TURN.stiffness - b.vTurn * TURN.damping) * STEP;
  b.vWidth +=
    ((goal.width - b.width) * SIZE.stiffness - b.vWidth * SIZE.damping) * STEP;
  b.vHeight +=
    ((goal.height - b.height) * SIZE.stiffness - b.vHeight * SIZE.damping) *
    STEP;
  b.x += b.vx * STEP;
  b.y += b.vy * STEP;
  b.turn += b.vTurn * STEP;
  b.width = Math.max(0, b.width + b.vWidth * STEP);
  b.height = Math.max(0, b.height + b.vHeight * STEP);

  const near = Math.min(1, CATCH_UP * STEP);
  for (let i = 0; i < OUTLINE_POINTS; i++) {
    b.points[i][0] += (goal.points[i][0] - b.points[i][0]) * near;
    b.points[i][1] += (goal.points[i][1] - b.points[i][1]) * near;
  }
  for (let i = 0; i < 3; i++) b.rgb[i] += (goal.rgb[i] - b.rgb[i]) * near;
}

export function isSettled(b: LiveBlock): boolean {
  const { goal } = b;
  return (
    Math.abs(b.vx) + Math.abs(b.vy) < 0.4 &&
    Math.abs(b.vTurn) < 0.01 &&
    Math.abs(b.vWidth) + Math.abs(b.vHeight) < 0.4 &&
    Math.abs(goal.width - b.width) + Math.abs(goal.height - b.height) < 0.1 &&
    b.rgb.every((value, i) => Math.abs(goal.rgb[i] - value) < 0.4)
  );
}

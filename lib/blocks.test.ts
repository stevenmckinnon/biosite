import assert from "node:assert/strict";
import { test } from "node:test";
import {
  OUTLINE_POINTS,
  STEP,
  type LiveBlock,
  aim,
  createBlocks,
  isSettled,
  outlines,
  settle,
  step,
} from "./blocks.ts";
import { BLOCK_COUNT, BOARD, scenes, type SceneName } from "./scenes.ts";
import { silhouettes } from "./silhouettes.ts";

const names = Object.keys(scenes) as SceneName[];
const pictures = names.map((name) => scenes[name]);
const makeSet = () => createBlocks(pictures, BLOCK_COUNT);
const run = (blocks: LiveBlock[], seconds: number) => {
  for (let t = 0; t < seconds; t += STEP) blocks.forEach((b) => step(b, null));
};
const assertShows = (blocks: LiveBlock[], index: number) => {
  for (const b of blocks) {
    const { block, rgb } = b.poses[index];
    assert.ok(isSettled(b), `${names[index]} is still moving`);
    assert.ok(Math.hypot(b.x - block.x, b.y - block.y) < 0.5, names[index]);
    assert.ok(Math.abs(b.width - block.width) < 0.5, names[index]);
    assert.deepEqual(b.rgb.map(Math.round), rgb);
  }
};

test("every shape has the same number of points and fills its box", () => {
  for (const points of Object.values(outlines)) {
    assert.equal(points.length, OUTLINE_POINTS);
    const xs = points.map(([x]) => x);
    const ys = points.map(([, y]) => y);
    for (const edge of [Math.max(...xs), -Math.min(...xs), Math.max(...ys), -Math.min(...ys)])
      assert.ok(Math.abs(edge - 1) < 1e-9, `edge at ${edge}`);
  }
});

test("one-piece shapes keep all their corners", () => {
  for (const [name, corners] of Object.entries(silhouettes)) {
    const points = outlines[name as keyof typeof silhouettes];
    for (const [x, y] of corners)
      assert.ok(
        points.some(([px, py]) => Math.hypot(px - x, py - y) < 1e-9),
        `${name} lost a corner`,
      );
  }
});

test("every block sits on the board", () => {
  for (const name of names)
    for (const b of scenes[name])
      assert.ok(b.x > 0 && b.x < BOARD && b.y > 0 && b.y < BOARD, name);
});

test("every place in every picture gets a block", () => {
  const blocks = makeSet();
  assert.equal(blocks.length, BLOCK_COUNT);
  pictures.forEach((scene, i) =>
    assert.equal(new Set(blocks.map((b) => b.poses[i].block)).size, scene.length),
  );
});

test("the blocks settle into each picture within 0.8 seconds of a jump", () => {
  const blocks = makeSet();
  for (const index of [...names.keys(), 0, 7, 2]) {
    blocks.forEach((b) => aim(b, index));
    run(blocks, 0.8);
    assertShows(blocks, index);
  }
});

test("stopping half way holds the blocks between two pictures", () => {
  const blocks = makeSet();
  blocks.forEach((b) => aim(b, 0.5));
  run(blocks, 1);
  assert.ok(blocks.every(isSettled));
  const travelled = blocks.filter((b) => {
    const [from, to] = b.poses;
    return (
      Math.hypot(b.x - from.block.x, b.y - from.block.y) > 5 &&
      Math.hypot(b.x - to.block.x, b.y - to.block.y) > 5
    );
  });
  assert.ok(travelled.length > BLOCK_COUNT / 2);
});

test("blocks keep a whole shape for most of the way", () => {
  const blocks = makeSet();
  let whole = 0;
  let total = 0;
  for (let position = 0; position < names.length - 1; position += 0.05)
    for (const b of blocks) {
      settle(b, position);
      const isWhole = Object.values(outlines).some((outline) =>
        outline.every(
          ([x, y], i) => Math.hypot(b.points[i][0] - x, b.points[i][1] - y) < 1e-6,
        ),
      );
      if (isWhole) whole++;
      total++;
    }
  assert.ok(whole / total > 0.85, `whole ${((100 * whole) / total).toFixed()}%`);
});

test("scrolling back undoes scrolling forward", () => {
  const blocks = makeSet();
  const at = (position: number) => {
    blocks.forEach((b) => settle(b, position));
    return blocks.map(({ x, y, width, turn }) => [x, y, width, turn]);
  };
  const before = at(3.3);
  at(5.8);
  assert.deepEqual(at(3.3), before);
});

test("a poke moves nearby blocks, then they come back", () => {
  const blocks = makeSet();
  const nose = blocks.find((b) => b.poses[0].block.width === 16)!;
  const { x, y } = nose;
  for (let i = 0; i < 24; i++) step(nose, { x: x - 10, y });
  assert.ok(nose.x - x > 5);
  run(blocks, 0.8);
  assert.ok(Math.abs(nose.x - x) < 0.5);
});

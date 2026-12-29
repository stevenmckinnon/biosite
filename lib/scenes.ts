/**
 * Every picture is built from four shapes on a 300 by 300 board. Blocks are
 * listed back to front, and x and y are the centre of the block.
 */
export type Shape = "block" | "ball" | "dome" | "wedge";

export interface Block {
  shape: Shape;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  /** Clockwise, in radians. */
  turn: number;
  /** Seconds to wait before the block pops into place. 0 travels with the rest. */
  pop: number;
}

export type SceneName =
  | "steve"
  | "broadcast"
  | "stills"
  | "website"
  | "snag"
  | "binMan"
  | "dashbar"
  | "caley"
  | "marquee"
  | "letter";

export const BOARD = 300;

/** Blocks are drawn with a rounded edge of this width, inside their own size. */
export const EDGE = 3;

const C = {
  white: "#ffffff",
  red: "#d62f23",
  yellow: "#ffc832",
  navy: "#1c2a5e",
  sky: "#8fd0ee",
  ink: "#0d1534",
  green: "#3fae6a",
  skin: "#f0b48f",
  shade: "#d99a78",
  hair: "#4b2e22",
  beard: "#7b4a33",
  blue: "#40559e",
  track: "#33468a",
  shell: "#cc803d",
  ring: "#8c4f24",
  mist: "#c9cfe4",
  frost: "#e6e9f4",
  sunset: "#ff9d5c",
  crab: "#e8623f",
  claw: "#ad3d29",
  hiVis: "#cced33",
  snail: "#f2d199",
} as const;

const make =
  (shape: Shape) =>
  (
    x: number,
    y: number,
    width: number,
    height: number,
    color: string,
    turn = 0,
    pop = 0,
  ): Block => ({ shape, x, y, width, height, color, turn, pop });

const block = make("block");
const ball = make("ball");
const dome = make("dome");
const wedge = make("wedge");

/** A block and its reflection on the other side of the board. */
const pair = (b: Block): Block[] => [b, { ...b, x: BOARD - b.x, turn: -b.turn }];

export const scenes: Record<SceneName, Block[]> = {
  steve: [
    ball(246, 52, 62, 62, C.yellow),
    dome(150, 262, 226, 76, C.red),
    block(150, 212, 48, 56, C.shade),
    ...pair(ball(84, 134, 20, 32, C.skin)),
    ball(150, 130, 126, 164, C.skin),
    dome(150, 183, 122, 66, C.beard, Math.PI),
    dome(150, 70, 138, 64, C.hair),
    ...pair(block(89, 108, 13, 40, C.hair)),
    dome(150, 176, 42, 12, C.skin, Math.PI),
    ...pair(block(121, 124, 50, 32, C.ink)),
    block(150, 116, 24, 8, C.ink),
    block(112, 120, 8, 18, C.sky, 0.5, 0.42),
    block(170, 120, 8, 18, C.sky, 0.5, 0.5),
    ball(150, 148, 16, 22, C.shade),
  ],
  broadcast: [
    block(116, 238, 13, 112, C.white, 0.38),
    block(204, 238, 13, 112, C.white, -0.38),
    block(160, 236, 13, 108, C.mist),
    block(160, 184, 52, 16, C.yellow),
    block(84, 128, 34, 46, C.blue),
    block(48, 128, 44, 72, C.sky),
    block(165, 128, 140, 88, C.white),
    block(165, 158, 140, 16, C.red),
    block(150, 66, 82, 40, C.red),
    block(142, 66, 48, 22, C.ink),
    ball(200, 118, 36, 36, C.yellow),
    ball(200, 118, 14, 14, C.navy),
    block(140, 112, 54, 10, C.mist),
    block(140, 130, 54, 10, C.mist),
    block(254, 108, 46, 13, C.sky),
    block(254, 146, 46, 13, C.sky),
    ball(206, 74, 18, 18, C.red, 0, 0.6),
  ],
  stills: [
    block(150, 250, 124, 86, C.white),
    block(150, 252, 100, 58, C.sky),
    wedge(134, 264, 56, 34, C.blue),
    wedge(172, 268, 46, 26, C.navy),
    ball(186, 238, 16, 16, C.yellow, 0, 0.6),
    block(150, 68, 96, 44, C.navy),
    block(238, 76, 46, 18, C.yellow),
    ball(50, 76, 26, 26, C.sky),
    block(150, 142, 266, 124, C.navy),
    block(150, 104, 266, 18, C.white),
    ball(150, 146, 122, 122, C.white),
    ball(150, 146, 98, 98, C.ink),
    ball(150, 146, 66, 66, C.blue),
    ball(150, 146, 34, 34, C.sky),
    ball(134, 128, 18, 18, C.white, 0, 0.5),
    block(246, 132, 36, 20, C.sky),
  ],
  website: [
    block(150, 150, 276, 220, C.white),
    block(150, 56, 276, 34, C.navy),
    ball(32, 56, 14, 14, C.red),
    ball(54, 56, 14, 14, C.yellow),
    ball(76, 56, 14, 14, C.sky),
    block(84, 128, 116, 82, C.sky),
    ball(116, 108, 22, 22, C.yellow),
    wedge(68, 148, 60, 38, C.navy),
    wedge(106, 153, 48, 28, C.blue),
    block(216, 100, 112, 18, C.navy),
    block(202, 128, 84, 12, C.mist),
    block(204, 162, 88, 30, C.red),
    block(204, 162, 46, 8, C.white),
    block(60, 218, 72, 48, C.yellow, 0, 0.34),
    block(150, 218, 72, 48, C.red, 0, 0.42),
    block(240, 218, 72, 48, C.sky, 0, 0.5),
  ],
  snag: [
    block(150, 252, 284, 12, C.navy),
    wedge(34, 230, 54, 34, C.snail),
    block(146, 230, 206, 34, C.snail),
    block(228, 178, 42, 120, C.snail),
    ball(234, 122, 62, 56, C.snail),
    ball(118, 152, 154, 154, C.shell),
    ball(118, 152, 118, 118, C.ring),
    ball(118, 152, 88, 88, C.shell),
    ball(118, 152, 54, 54, C.ring),
    ball(118, 152, 24, 24, C.shell),
    ball(250, 128, 11, 11, C.ink),
    ball(230, 128, 11, 11, C.ink),
    dome(232, 90, 72, 46, C.white),
    block(238, 110, 98, 11, C.white),
    block(274, 190, 40, 52, C.white, 0.12),
    block(275, 180, 22, 8, C.red, 0.12, 0.5),
    block(273, 196, 22, 8, C.mist, 0.12, 0.58),
  ],
  binMan: [
    ...[100, 133, 167, 200].map((x) => block(x, 226, 16, 40, C.claw)),
    ...pair(block(62, 162, 56, 16, C.claw, 0.6)),
    ...pair(block(122, 100, 13, 40, C.crab)),
    dome(150, 128, 164, 54, C.crab),
    block(150, 176, 164, 70, C.crab),
    block(150, 184, 164, 32, C.hiVis),
    block(150, 184, 164, 9, C.white),
    ...pair(ball(122, 76, 36, 36, C.white)),
    ball(126, 78, 15, 15, C.ink, 0, 0.42),
    ball(182, 78, 15, 15, C.ink, 0, 0.42),
    dome(150, 150, 40, 16, C.ink, Math.PI),
    ...pair(ball(36, 120, 54, 54, C.crab)),
    ...pair(wedge(36, 102, 20, 34, C.navy, Math.PI)),
  ],
  dashbar: [
    block(150, 256, 46, 40, C.ink),
    block(150, 274, 130, 14, C.ink),
    block(150, 138, 284, 208, C.navy),
    block(150, 54, 260, 22, C.track),
    block(60, 54, 60, 9, C.mist),
    ...(
      [
        [100, C.yellow, 196],
        [150, C.sky, 130],
        [200, C.green, 74],
      ] as const
    ).flatMap(([y, color, width]) => [
      block(168, y, 212, 28, C.track),
      block(62 + width / 2, y, width, 28, color),
      ball(34, y, 24, 24, color),
    ]),
    ball(264, 54, 13, 13, C.green, 0, 0.55),
  ],
  caley: [
    ...[0, 1, 2, 3, 4, 5].map((i) =>
      wedge(75 + i * 30, 266, 30, 20, C.white, Math.PI),
    ),
    block(150, 146, 180, 222, C.white),
    block(108, 62, 64, 22, C.navy),
    ball(216, 62, 26, 26, C.sky),
    block(106, 98, 60, 11, C.mist),
    block(218, 98, 28, 11, C.navy),
    block(114, 122, 76, 11, C.mist),
    block(218, 122, 28, 11, C.navy),
    block(102, 146, 52, 11, C.mist),
    block(218, 146, 28, 11, C.navy),
    block(156, 204, 144, 60, C.red, -0.16, 0.46),
    block(156, 204, 122, 40, C.white, -0.16, 0.46),
    block(143, 211, 11, 24, C.red, -0.85, 0.62),
    block(166, 202, 11, 42, C.red, 0.75, 0.68),
  ],
  marquee: [
    wedge(150, 250, 110, 44, C.ink),
    block(150, 270, 150, 12, C.ink),
    block(150, 134, 288, 196, C.ink),
    block(150, 134, 260, 168, C.sunset),
    ball(150, 126, 106, 106, C.yellow),
    block(150, 192, 260, 52, C.navy),
    dome(150, 176, 86, 24, C.white, Math.PI),
    wedge(168, 132, 46, 62, C.white),
    wedge(134, 138, 32, 48, C.red),
    block(150, 132, 6, 72, C.navy),
    ...pair(block(30, 134, 20, 168, C.red)),
    ...pair(block(50, 134, 16, 168, C.claw)),
    ...pair(block(66, 134, 14, 168, C.red)),
  ],
  letter: [
    block(150, 102, 190, 120, C.yellow),
    block(120, 72, 90, 12, C.navy),
    block(150, 94, 150, 10, C.white),
    // The folds share the envelope's own corners, so no edges double up.
    block(150, 186, 276, 150, C.white),
    wedge(150, 212, 276, 98, C.frost),
    wedge(150, 157, 276, 92, C.mist, Math.PI),
    ball(150, 194, 56, 56, C.red, 0, 0.46),
    // Two arms of a tick, meeting in one square corner.
    block(140.8, 197.4, 8, 20, C.white, -Math.PI / 4, 0.6),
    block(154.2, 192.4, 8, 34, C.white, Math.PI / 4, 0.66),
  ],
};

/** How many blocks are on screen at once: enough for the busiest picture. */
export const BLOCK_COUNT = Math.max(
  ...Object.values(scenes).map((scene) => scene.length),
);

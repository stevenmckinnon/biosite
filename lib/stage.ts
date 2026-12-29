import {
  STEP,
  type Pointer,
  aim,
  createBlocks,
  isSettled,
  settle,
  step,
} from "./blocks";
import { BLOCK_COUNT, BOARD, EDGE, scenes } from "./scenes";
import { type Tone, stops, toneColors } from "./stops";


const BALL = 13;
const RAIL = 8;
const POKE_MS = 200;
/** A mouse wheel starts with a jump this big. A trackpad starts smaller. */
const NOTCH = 50;
const WHEEL_QUIET_MS = 180;
const WHEEL_REPEAT_MS = 480;
/** With no scrolling for this long, the page should be resting on a screen. */
const REST_MS = 150;
const RETRY_MS = 500;
const MAX_TRIES = 3;
const railColors: Record<Tone, string> = {
  sky: toneColors.navy,
  yellow: toneColors.navy,
  navy: "#ffffff",
  red: "#ffffff",
};
const clamp = (n: number, low: number, high: number) =>
  Math.min(high, Math.max(low, n));

/**
 * Runs the blocks over the page. Returns a function that stops everything.
 *
 * The page works without this. It takes over from the still pictures only when
 * motion is welcome and every screen fits the window, and hands back when not.
 */
export function startStage(canvas: HTMLCanvasElement): () => void {
  const context = canvas.getContext("2d");
  const root = document.documentElement;
  const sections = [...document.querySelectorAll<HTMLElement>(".stop")];
  const picture = sections[0]?.querySelector<HTMLElement>(".picture");
  const rail = sections[0]?.querySelector<HTMLElement>(".rail");
  if (!context || !picture || !rail) return () => {};

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const themeColor = document.querySelector<HTMLMetaElement>(
    'meta[name="theme-color"]',
  );
  const words = sections.map((section) =>
    section.querySelector<HTMLElement>(".words"),
  );
  const blocks = createBlocks(
    stops.map(({ scene }) => scenes[scene]),
    BLOCK_COUNT,
  );

  const screen = document.createElement("div");
  screen.style.cssText =
    "position:fixed;top:0;width:0;height:100svh;visibility:hidden;pointer-events:none";
  document.body.append(screen);

  let current = -1;
  let live = false;
  let frame = 0;
  let last = 0;
  let owed = 0;
  let pointer: Pointer | null = null;
  let pokeTimer = 0;
  let ball = 0;
  let position = 0;
  let followed = -1;
  let restTimer = 0;
  let tries = 0;
  let isTouching = false;
  let board = { x: 0, y: 0, scale: 1 };
  let track = { left: 0, right: 0, y: 0 };

  /**
   * How far down the page we are, counted in screens. When a phone hides its
   * toolbar the page ends a little early, so the last stretch is scaled to fit.
   */
  function readPosition(): number {
    const height = sections[0].offsetHeight;
    const lastStart = (sections.length - 2) * height;
    const lastTop = lastStart + height;
    const end = Math.min(root.scrollHeight - innerHeight, lastTop);
    return scrollY <= lastStart || end <= lastStart
      ? clamp(scrollY / height, 0, sections.length - 1)
      : sections.length - 2 + clamp((scrollY - lastStart) / (end - lastStart), 0, 1);
  }
  const ballGoal = () => {
    const from = track.left + BALL;
    const to = track.right - BALL;
    return from + ((to - from) * position) / (sections.length - 1);
  };

  function wake() {
    if (!live || frame || document.hidden) return;
    last = performance.now();
    owed = 0;
    frame = requestAnimationFrame(tick);
  }

  /** Matches everything to the scroll. The blocks then spring after it. */
  function follow() {
    followed = scrollY;
    position = readPosition();
    const index = Math.round(position);
    if (index !== current) {
      current = index;
      const { tone } = stops[index];
      root.dataset.tone = tone;
      themeColor?.setAttribute("content", toneColors[tone]);
    }
    if (!live) return;
    blocks.forEach((b) => aim(b, position));
    // Words are gone before they reach the picture, and arrive as theirs forms.
    words.forEach((element, i) => {
      const past = position - i;
      const opacity = clamp(past > 0 ? 1.05 - past * 7 : 1.15 + past * 2.6, 0, 1);
      element?.style.setProperty("opacity", opacity.toFixed(3));
    });
    wake();
  }

  /**
   * Browsers normally finish a snap themselves, but iOS can drop one and leave
   * the page between two screens. This finishes it: gently, then at once.
   */
  function rest() {
    follow();
    const isZoomed = (visualViewport?.scale ?? 1) > 1.01;
    if (!live || isTouching || isZoomed || document.querySelector("dialog[open]"))
      return;
    const end = root.scrollHeight - innerHeight;
    const top = Math.min(sections[current].offsetTop, end);
    if (Math.abs(scrollY - top) < 2) {
      tries = 0;
      return;
    }
    if (tries >= MAX_TRIES) return;
    scrollTo({ top, behavior: tries === 0 ? "smooth" : "instant" });
    tries++;
    restSoon(RETRY_MS);
  }
  function restSoon(delay = REST_MS) {
    clearTimeout(restTimer);
    restTimer = window.setTimeout(rest, delay);
  }

  function draw() {
    const g = context!;
    const { x, y, scale } = board;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    // The next screen's colour slides up with the page.
    const index = Math.min(sections.length - 2, Math.floor(position));
    const seam = height * (1 - (position - index));
    const above = stops[index].tone;
    const below = stops[index + 1].tone;
    g.fillStyle = toneColors[above];
    g.fillRect(0, 0, width, height);
    g.fillStyle = toneColors[below];
    g.fillRect(0, seam, width, height);
    g.lineCap = "round";
    g.lineWidth = RAIL;
    g.strokeStyle = railColors[seam > track.y ? above : below];
    g.beginPath();
    g.moveTo(track.left + RAIL / 2, track.y);
    g.lineTo(track.right - RAIL / 2, track.y);
    g.stroke();

    g.lineJoin = "round";
    blocks.sort((a, b) => a.layer - b.layer);
    for (const b of blocks) {
      if (b.width < 1 || b.height < 1) continue;
      const cos = Math.cos(b.turn) * scale;
      const sin = Math.sin(b.turn) * scale;
      const w = Math.max(0.5, b.width - EDGE) / 2;
      const h = Math.max(0.5, b.height - EDGE) / 2;
      g.beginPath();
      for (const [px, py] of b.points)
        g.lineTo(
          x + b.x * scale + px * w * cos - py * h * sin,
          y + b.y * scale + px * w * sin + py * h * cos,
        );
      g.closePath();
      const [red, green, blue] = b.rgb;
      g.fillStyle = `rgb(${Math.round(red)} ${Math.round(green)} ${Math.round(blue)})`;
      g.strokeStyle = g.fillStyle;
      g.lineWidth = EDGE * scale;
      g.fill();
      g.stroke();
    }
    drawBall(g, ball, track.y - BALL - RAIL / 2);
  }

  function drawBall(g: CanvasRenderingContext2D, x: number, y: number) {
    const turn = (ball - track.left) / BALL;
    const third = (2 * Math.PI) / 3;
    g.fillStyle = "#ffffff";
    g.beginPath();
    g.arc(x, y, BALL - 1, 0, 2 * Math.PI);
    g.fill();
    g.fillStyle = "#d62f23";
    for (let i = 0; i < 3; i++) {
      g.beginPath();
      g.moveTo(x, y);
      g.arc(x, y, BALL - 1, turn + i * third, turn + (i + 0.5) * third);
      g.fill();
    }
    g.strokeStyle = "#1c2a5e";
    g.lineWidth = 2.5;
    g.beginPath();
    g.arc(x, y, BALL - 1.25, 0, 2 * Math.PI);
    g.stroke();
  }

  function tick(now: number) {
    // After a long gap, carry on from here rather than rushing to catch up.
    owed += Math.min(0.05, (now - last) / 1000);
    last = now;
    // Scroll events can arrive late or not at all, so check for ourselves.
    if (scrollY !== followed) follow();
    const goal = ballGoal();
    while (owed >= STEP) {
      for (const b of blocks) step(b, pointer);
      ball += (goal - ball) * 0.12;
      owed -= STEP;
    }
    draw();
    const isStill =
      !pokeTimer && Math.abs(goal - ball) < 0.1 && blocks.every(isSettled);
    frame = isStill ? 0 : requestAnimationFrame(tick);
  }

  /** Reads the layout from the page, so CSS alone decides where things go. */
  function measure() {
    // Sections are one small-viewport screen tall unless their text needs more.
    // innerHeight can't tell us that: Safari's floating bar makes it shorter.
    const tooTall = sections.some(
      (section) => section.offsetHeight > screen.offsetHeight + 1,
    );
    const canMove = !reduced.matches && !tooTall;
    root.dataset.motion = canMove ? "live" : "still";

    const ratio = Math.min(devicePixelRatio || 1, 3);
    canvas.width = Math.round(canvas.clientWidth * ratio);
    canvas.height = Math.round(canvas.clientHeight * ratio);
    context!.setTransform(ratio, 0, 0, ratio, 0, 0);

    const top = sections[0].getBoundingClientRect().top;
    const box = picture!.getBoundingClientRect();
    const size = Math.min(box.width, box.height);
    board = {
      x: box.left + (box.width - size) / 2,
      y: box.top - top + (box.height - size) / 2,
      scale: size / BOARD,
    };
    const line = rail!.getBoundingClientRect();
    track = { left: line.left, right: line.right, y: line.top - top + RAIL / 2 };

    const isStarting = canMove && !live;
    if (canMove) live = true;
    else if (live) {
      live = false;
      cancelAnimationFrame(frame);
      frame = 0;
      words.forEach((element) => element?.style.removeProperty("opacity"));
    }
    follow();
    if (isStarting) {
      blocks.forEach((b) => settle(b, position));
      ball = ballGoal();
    }
    if (live) draw();
  }


  const toBoard = ({ clientX, clientY }: PointerEvent): Pointer => ({
    x: (clientX - board.x) / board.scale,
    y: (clientY - board.y) / board.scale,
  });
  const isNear = ({ x, y }: Pointer) =>
    x > -60 && x < BOARD + 60 && y > -60 && y < BOARD + 60;
  const onMove = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    const at = toBoard(event);
    const had = pointer !== null;
    pointer = isNear(at) ? at : null;
    if (pointer || had) wake();
  };
  // A tap is one short shove. A drag is left alone, because it scrolls the page.
  const onDown = (event: PointerEvent) => {
    if (event.pointerType !== "touch") return;
    const at = toBoard(event);
    if (!isNear(at)) return;
    pointer = at;
    clearTimeout(pokeTimer);
    pokeTimer = window.setTimeout(() => {
      pointer = null;
      pokeTimer = 0;
    }, POKE_MS);
    wake();
  };
  // Lifting a finger counts as leaving too, and the poke timer handles that.
  const onLeave = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    pointer = null;
    wake();
  };
  // One click of a mouse wheel is too short to reach the next screen, so the
  // page would snap back. Move a whole screen instead. Trackpads scroll as usual.
  let lastWheel = 0;
  let lastMove = 0;
  let isNotched = false;
  const onWheel = (event: WheelEvent) => {
    if (!live || event.ctrlKey || document.querySelector("dialog[open]")) return;
    const size = Math.abs(event.deltaY) * (event.deltaMode === 0 ? 1 : 40);
    if (event.timeStamp - lastWheel > WHEEL_QUIET_MS) isNotched = size >= NOTCH;
    lastWheel = event.timeStamp;
    if (!isNotched || size < Math.abs(event.deltaX)) return;
    event.preventDefault();
    if (event.timeStamp - lastMove < WHEEL_REPEAT_MS) return;
    lastMove = event.timeStamp;
    const next = clamp(
      current + Math.sign(event.deltaY),
      0,
      sections.length - 1,
    );
    scrollTo({ top: sections[next].offsetTop, behavior: "smooth" });
  };
  const onScroll = () => {
    follow();
    restSoon();
  };
  const onTouch = (event: TouchEvent) => {
    isTouching = event.touches.length > 0;
    tries = 0;
    restSoon();
  };
  const onVisibility = () => {
    if (!document.hidden) {
      wake();
      return restSoon();
    }
    isTouching = false;
    cancelAnimationFrame(frame);
    frame = 0;
  };

  const resize = new ResizeObserver(measure);
  resize.observe(canvas);
  resize.observe(screen);
  sections.forEach((section) => resize.observe(section));
  const stop = new AbortController();
  const options = { passive: true, signal: stop.signal };
  addEventListener("scroll", onScroll, options);
  addEventListener("resize", onScroll, options);
  addEventListener("touchstart", onTouch, options);
  addEventListener("touchend", onTouch, options);
  addEventListener("touchcancel", onTouch, options);
  addEventListener("pointermove", onMove, options);
  addEventListener("pointerdown", onDown, options);
  addEventListener("wheel", onWheel, { passive: false, signal: stop.signal });
  root.addEventListener("pointerleave", onLeave, options);
  document.addEventListener("visibilitychange", onVisibility, options);
  reduced.addEventListener("change", measure, options);
  measure();

  return () => {
    stop.abort();
    resize.disconnect();
    screen.remove();
    clearTimeout(pokeTimer);
    clearTimeout(restTimer);
    cancelAnimationFrame(frame);
    words.forEach((element) => element?.style.removeProperty("opacity"));
    delete root.dataset.motion;
  };
}

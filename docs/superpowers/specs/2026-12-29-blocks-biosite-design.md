# Biosite rebuild: Blocks

**Status:** direction approved by Steve on 29 December 2026, from a working prototype.

## Why

mckinnon.bio is the link in every social profile, so most visits come from a phone and last seconds. The old page was a dark link list that only mentioned photography and camera work. The new one should be memorable, feel like Steve, and still get people to a link quickly.

## What it is

One set of toy blocks that rebuilds itself into a picture for each thing Steve does. The scroll drives the blocks, so they follow your finger, hold if you stop half way and go back if you do. The face becomes a broadcast camera, then a stills camera, a web page, the snail, the crab and so on. Poke the blocks and they scatter, then pull themselves together.

Ten screens: Steve, camera operator (WWE, ICW), photographer, front-end developer, Snag, Bin Man, Dashbar, Caley, Marquee TV, say hello (email and socials). An "All links" button is on every screen, so any link is two taps away. A striped ball rolls along a rail to show how far through you are.

## Goals

- **Crisp motion.** Springs run at a fixed 120 steps a second, so they feel the same on 60 Hz and 120 Hz screens. The blocks spring after the scroll and settle within 0.8 seconds. Drawing stops when nothing is moving.
- **Fully responsive.** Picture above words on phones, side by side on wide screens and on phones held sideways. Works from 320 px up.
- **Accessible.** WCAG 2.2 AA. All text and links are real HTML from the server. Still pictures replace the motion for reduced motion, for text too large to fit one screen, and when the script fails.

## Not doing

- No Tripkit, no birds, no game, no sound, no CMS.

## Approaches considered

| Approach | Trade-off |
|---|---|
| **Canvas over server-rendered HTML (chosen)** | Smooth shape changes on cheap phones. Needs a separate still version, which also covers accessibility and no-script. |
| Animate SVG elements with Motion | Less code, but about 27 changing paths a frame is heavy on phones, and it adds a library. |
| WebGL | Smoothest, but far more download than flat shapes justify. |

## How it fits together

- `lib/stops.ts`: the words, links and colour of each screen.
- `lib/scenes.ts`: each picture as a list of blocks on a 300 by 300 board.
- `lib/blocks.ts`: outlines, springs and matching. No browser code, so it has unit tests.
- `lib/stage.ts`: scroll, pointer, drawing and sleeping.
- `components/`: `stop`, `still-picture`, `block-stage`, `all-links`, `social-links`.

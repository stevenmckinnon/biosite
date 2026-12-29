# mckinnon.bio

Steve McKinnon's link in bio. One set of toy blocks rebuilds itself into a picture for each thing he does.

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm test       # block physics and pictures
pnpm lint
pnpm typecheck
pnpm build
```

## Changing things

- **Words and links:** `lib/stops.ts`. Social links are in `components/social-links.tsx`.
- **Pictures:** `lib/scenes.ts`. Each one is a list of blocks, back to front, on a 300 by 300 board. Give a block a `pop` time and it jumps in after the rest.
- **How it moves:** the springs at the top of `lib/blocks.ts`.

A new screen needs an entry in `stops` and a picture in `scenes`. If it isn't one of the apps, check `allLinks` too, because that list is put together by position.

## How it works

The server sends every word, link and picture as plain HTML and SVG. `lib/stage.ts` then draws the moving blocks on a canvas over the top, reading their position from the page's own layout. It hands back to the still pictures when the visitor prefers reduced motion or when a screen's text is too tall for the window.

The design note is in `docs/superpowers/specs/`.

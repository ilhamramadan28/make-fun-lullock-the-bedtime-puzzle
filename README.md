# Lullock — the bedtime puzzle that dims you to sleep

[![make.fun](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/ilhamramadan28/make-fun-lullock-the-bedtime-puzzle/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/ilhamramadan28/make-fun-lullock-the-bedtime-puzzle/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

Lullock is one slow rotating puzzle for the end of the day. Two rings of
moon-phase tiles turn around a still moon; drag a ring (or choose one with
1 / 2 and nudge it with the arrow keys) until every tile rests on the slot
whose phase it carries. Each ring that locks chimes softly, the sky deepens
a little more, and the low hum quiets a little more. When both rings rest,
the moon is full and the session closes on three slow breaths — in for five
seconds, out for five — then a quiet goodnight.

There is no score, no timer, no fail state and no fast action. The whole
point is a calm wind down.

## How to open it

Serve `game/` with any static HTTP server and open `index.html` in desktop
Chrome. No install, no network, no build step. For example:

```sh
node serve.ts
# open http://localhost:8080
```

## How it is built

- `game/index.html` — the page shell and its quiet styling.
- `game/src/main.js` — boot, the frame loop, the session's shape.
- `game/src/dial.js` — the two rings: their tiles, their answers, their locks.
- `game/src/render.js` — everything drawn: sky, stars, moon, rings, breath.
- `game/src/sound.js` — the hum, the chimes and the breath swell, all
  synthesised with WebAudio; nothing is loaded from a file.
- `game/src/breath.js` — the closing cue: three slow breaths.
- `game/src/input.js` — dragging a ring, arrow keys, mute.
- `main.ts` — the hand-in: copies `game/` and `screenshots/` to `/output`
  and writes `/output/dossier.json` with the vendored make.fun library.
- `screenshots/` — four real renders of the app in a browser, taken by
  the maker: the start, one ring locked, the breathing cue, the goodnight.

## Screenshots

The cover shows the puzzle near its start, the second shows one ring locked
and the night half dimmed, the third shows the closing breathing cue, and
the fourth shows the goodnight at the end of the session.

---

Made with [make.fun](https://make.fun/?ref=wa8qfxzr)

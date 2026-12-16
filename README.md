[![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=badge&utm_medium=repo&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/mattchen1029/spot-difference-game-20261216/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=badge&utm_medium=repo&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/mattchen1029/spot-difference-game-20261216/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=badge&utm_medium=repo&utm_campaign=best-spot-the-difference-game-20261216-0400)

# Double Take Detective — Spot the Difference

Two pictures. A handful of lies. Find every difference.

A spot-the-difference game with six hand-painted (in code — every scene is
canvas shapes, no image files) cases. Each case shows an original and an
altered picture side by side; click anything that changed on either panel
and it gets ringed on both, with a sparkle burst and a note naming what you
found. The big counter always shows how many differences are still hiding.

## The cases

1. **Harbor Dawn** — 5 differences, 2:00. Lighthouse, sailboats, gulls.
2. **Garden Tea Party** — 5 differences, 2:00. A cat, a cake, butterflies.
3. **The Cozy Kitchen** — 6 differences, 2:15. Clock, jars, a steaming pot.
4. **Night Market** — 6 differences, 2:15. Lanterns, noodle steam, balloons.
5. **Orbital Greenhouse** — 7 differences, 2:30. A robot gardener in space.
6. **Snowy Village** — 7 differences, 2:30. The final case, in falling snow.

Differences are fair but sneaky: colours that swap, things that vanish, a
clock that jumps an hour, a crescent moon that flips. Later cases hide more
of them in busier scenes.

## How to play

- **Mouse / touch:** click (or tap) a difference on either picture.
- **Keyboard:** arrow keys or WASD move the magnifier, `Enter`/`Space` marks,
  `Q`/`E` switch between the two pictures, `1`–`6` jump between cases.
- `H` spends a hint (3 per case, −40 points): a ring pulses around one
  hiding place on both pictures. `P` pauses, `R` restarts, `M` toggles sound.
- Wrong clicks cost 5 seconds and break your streak. Finds score 100 plus
  a growing streak bonus; leftover time converts to points when a case
  closes, and clean, hint-free solves earn three stars.
- Run out of time and you can buy 30 more seconds for 100 points — a good
  detective never leaves a picture unsolved.

## Run it locally

No build step, no dependencies, no network. Either open `game/index.html`
in a desktop browser, or serve it:

```sh
node serve.ts        # then open http://localhost:8080
```

Screenshot poses used for the entry images live at `?shot=cover`,
`?shot=market`, `?shot=orbit` and `?shot=win` (see `shots.json`).

## Layout

- `game/index.html` — page shell and HUD
- `game/src/styles.css` — theme and layout
- `game/src/scenes.js` — the six cases and where each difference hides
- `game/src/draw.js` — canvas painters for all six scenes
- `game/src/game.js` — state, input, timer, scoring, rings and sparkles
- `game/src/audio.js` — synthesised WebAudio bleeps (no sound files)
- `main.ts` — hands the entry in (copies `game/` + `screenshots/`, writes
  the dossier with the vendored kit library in `vendor/`)
- `screenshots/` — four real renders of the game

## License

MIT — see `LICENSE`.

# Lantern Skies

[![make.fun · best-flight-game-20261219-1200](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/bright-sparrow-38/lantern-skies/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/bright-sparrow-38/lantern-skies/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)

A one-button flight game over a festival harbour. Hold to climb, release to
dive, thread ten numbered lantern gates, dodge sky lanterns, kites and
watch-towers, and land on the home runway before the oil runs out.

Built for the make.fun bounty **Make the best flight game**
(https://make.fun/bounty/best-flight-game-20261219-1200). It plays offline in
a desktop browser from its own files: no network requests, no build step, no
libraries. Canvas 2D art and WebAudio sound are both procedural.

## Play

```sh
node serve.ts        # then open http://localhost:8080
```

Or open `game/index.html` directly in Chrome.

- **Hold** Space / W / mouse / touch — climb. **Release** — dive.
- **A / D** (or arrow keys) — throttle down / up. Fast burns oil and shrugs
  off gusts; slow is cheap but wallows.
- **M** — mute. **Esc** — back to title.

## The sortie

- **30 gates, 6 planes, 3 courses + daily.** Harbour Dawn, Night Market and
  Storm Ridge each thread 10 gates with shrinking rings and quickening
  gusts; the Daily Lantern Run is seeded by the calendar date, so everyone
  flies the same sky on the same day.
- **Combo multiplier.** Consecutive threaded gates raise the multiplier;
  a miss or a collision resets it. Threading the centre of a ring is a
  *clean* gate worth a bonus.
- **Gusts are announced.** A warning banner names the draught direction
  2.4 seconds before it hits, so every gust is a decision: climb early,
  dive early, or ride it through the ring.
- **Fuel and hull.** Lantern-oil cans refill the tank; kites, sky lanterns
  and towers take hull. Tank dry, hull gone, or a ditch in the harbour ends
  the sortie — the rescue boat is kind about it.
- **Grades and unlocks.** Landings are graded S/A/B/C/D from gates, combo
  peak, hull, fuel and time. Six hangar aircraft differ in speed, agility
  and tank size and unlock through flying: thread gates, clear courses,
  build combos, earn an S. Progress, best scores and the selected plane
  persist in `localStorage`.
- **Instruments.** Altitude (ft), speed (kt), heading, fuel, throttle,
  score, combo, gate pips and hull are lit on the panel at all times, and
  the three altitude bands — cloud layer, lantern lane, harbour sea — are
  painted into the sky so the air reads at a glance.

## Layout

- `game/index.html` — page shell; loads the scripts below in order.
- `game/src/data.js` — aircraft and course tables, daily-seed course, grades.
- `game/src/audio.js` — WebAudio engine hum, ring chimes, gust warning, bell.
- `game/src/scenery.js` — festival sky, altitude bands, town, sea, runway.
- `game/src/aircraft.js` — the six planes, lantern gates, hazards, fuel cans.
- `game/src/game.js` — flight model, gust schedule, collisions, progress.
- `game/src/screens.js` — title, hangar, HUD, landing/crash settlement.
- `game/src/shots.js` — screenshot staging that flies the real simulation.
- `main.ts` — hand-in program: copies `game/` and `screenshots/` out and
  writes `dossier.json` via `vendor/makefun-game.ts` (kit copy, unchanged).
- `serve.ts` — zero-dependency static server for play-testing.

## Screenshots

`screenshots/1-play.jpg` (cover: Harbour Dawn, Gate 7 threaded at combo ×4,
gust warning live, Gate 8 ahead), `2-title.jpg` (Night Market at dusk in
the Albatross, seven gates banked, kite over the Gate 8 line),
`3-hangar.jpg` (the six aircraft), `4-clear.jpg` (Storm Ridge in the
Golden Phoenix, kite on the
Gate 4 line, updraught warning live) — all real renders of the game's own
code at 1280×800, staged by flying the simulation with an autopilot on the
same one-button input a human uses (`?shot=play` and friends).

## License

MIT. See `LICENSE`.

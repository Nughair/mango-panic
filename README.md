# Mango Panic — an orchard arcade

Catch the ripe mangoes. Dodge the rotten ones and the wasps.

You are the keeper of a sunny mango orchard, sliding a woven basket along
the grass while the trees drop their harvest. Ripe mangoes are points,
golden mangoes pay five times as much, rotten mangoes cost a life if you
catch one, and wasps sting. Catch mangoes in a row to build a combo
multiplier up to x8; let one hit the grass and the combo is gone. Every
wave asks for more mangoes and drops them faster, and power-ups — a wide
basket, a fruit magnet, slow-falling fruit — tilt the odds back your way.

## How to play

- **Move:** ← → / A D, or move the mouse
- **Pause:** P · **Mute:** M · **Restart after game over:** R or click
- **Score:** shown at the top of the screen, lives counted as mangoes in
  the top-right corner, wave number top-left with a quota bar.

## The game

- `game/index.html` — the page; `game/src/` holds the game, one file per
  job: `config.js` (tuning and palette), `random.js` (seeded RNG),
  `audio.js` (synthesized WebAudio sounds), `input.js` (keyboard and
  mouse), `world.js` (falling fruit, wasps, the wave director),
  `render.js` (the orchard, the sprites, the HUD), `main.js` (the loop
  and the state machine), `shots.js` (deterministic screenshot staging).
- No libraries, no network requests, no assets: every sprite is drawn as
  vector shapes on canvas and every sound is synthesized.
- Screenshots are real renders of the game's own code, staged with
  `?shot=start|play|storm|end&seed=N` (see `shots.json`).

## Play it

Serve `game/` with any static server and open `index.html`, for example
`node serve.ts` from the kit, or `python3 -m http.server` inside `game/`.

License: MIT.

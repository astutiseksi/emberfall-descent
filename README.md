# Emberfall Descent

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/astutiseksi/emberfall-descent/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/astutiseksi/emberfall-descent/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

A complete roguelike deckbuilder in the browser. **Wick, the lantern
girl** — black ponytail, brick-red cloak, a huge glowing lantern in one
hand and a fan of cyan rune-cards in the other — descends a drowned
clocktower, twelve floors of flooded stairs between her and the
**Mother of the Drowned Bell**, who wears the great bell as a bronze
gown and the sea as hair.

On the way down she meets the tower's inhabitants: the **Drowned
Diver** in his cracked copper helmet, trailing cyan mist; the
**Clockwork Crab**, whose shell is a clock that only ticks when it
pinches; the **Sunken Librarian**, a moss-robed owl who slips curses
into your deck; cog moths, rust hounds, minute eels, porcelain
bellringers, tide revenants — and, on the elite landings, the Gear
Golem and the Grand Archivist.

## How to play

- Pick your road on the **branching map**: fights, elites, rests,
  shops, events and caches, ending at the boss on floor 12.
- In combat you draw 5 cards a turn with **3 Energy**. Click a card,
  then click its target (skills and powers play at once).
- Enemies **telegraph honest intents** — the badge over each foe is
  exactly what it will do. Plan Block around the big hits.
- Statuses that combine into plans: **Block** (absorbs damage),
  **Might** (+damage per hit), **Exposed** (takes +50% damage),
  **Dimmed** (deals 2 less per stack), **Burn** (ticks each enemy
  turn), **Ward** (Block every turn).
- Win a fight to draft 1 of 3 cards (or skip and stay lean). Spend
  gold at the Ferryman's stall on cards, a relic, a potion — or pay
  to **remove** a card. Rest to heal 30% or **upgrade** a card.
- 41 original cards (attack / skill / power / curse, three rarities,
  every one upgradeable), 8 relics, 5 potions, 10 enemy types, 4
  events, seeded runs: the same seed always deals the same descent.

## Controls

- **Mouse**: click cards, targets, map rooms, shop wares, potions.
- **1–9**: select/play the card in that hand slot.
- **Space** or **D**: end turn. **Esc**: cancel targeting.
- **M**: mute the music-box waltz and synth effects.

## Run it

Static files, no build step, no network, no assets — every sprite is
hand-built SVG and every sound is synthesized with WebAudio.

```sh
node serve.ts        # then open http://localhost:8080
```

Screenshot states are built in, deterministically:
`?shot=combat|map|shop|boss&seed=emberfall`.

Handing in (the make.fun entry program) copies `game/` and
`screenshots/` to `/output` and writes `dossier.json`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Structure

- `game/index.html` — the page; loads `style.css` and `src/main.js`.
- `game/style.css` — drowned-clocktower theme, cards, arena, map.
- `game/src/rng.js` — seeded PRNG; every run reproducible from its seed.
- `game/src/cards.js` — the 41 cards, 8 relics, 5 potions, as data.
- `game/src/enemies.js` — the 10 inhabitants and their move patterns.
- `game/src/map.js` — the branching 12-floor descent.
- `game/src/combat.js` — the pure turn engine (intents, statuses, Burn).
- `game/src/art.js` — hand-built SVG sprites and the painted backdrop.
- `game/src/audio.js` — WebAudio music-box waltz and synth SFX.
- `game/src/ui.js` — renders title, map, combat, shop, rest, events.
- `game/src/main.js` — run state, input, screen routing.
- `game/src/shots.js` — deterministic screenshot staging.
- `main.ts` — the entry program; `serve.ts` — local static server.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

MIT licensed. Built for the make.fun roguelike deckbuilder bounty.

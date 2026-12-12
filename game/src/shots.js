// shots.js — deterministic screenshot staging. Opening the game with
// ?shot=combat|map|shop|boss&seed=emberfall builds exactly the state
// each screenshot needs (same seed, same picture, every time), so the
// entry's screenshots are honest renders of the real game.

import { spawnEnemy } from './enemies.js';
import { newCombat, startPlayerTurn } from './combat.js';

function stageCombat(api, enemyIds, floor, hand, tweak) {
  const { S } = api;
  const run = S.run;
  run.floor = floor;
  const enemies = enemyIds.map((id) => spawnEnemy(run.rng, id, floor));
  S.view.combat = newCombat(run, enemies);
  S.view.screen = 'combat';
  S.view.selected = null;
  api.present(startPlayerTurn(run, S.view.combat));
  S.view.combat.hand = hand;
  if (tweak) tweak(S.view.combat, enemies);
  api.draw();
}

export function applyShot(api, shot, seed) {
  const { S } = api;
  api.beginRun(seed);
  const run = S.run;

  if (shot === 'map') {
    // Walk a plausible road three floors down, leaving the choice open.
    let node = run.map.rows[0][1] || run.map.rows[0][0];
    for (let step = 0; step < 3; step++) {
      node.done = true;
      run.currentNodeId = node.id;
      run.floor = node.floor;
      const next = node.edges.map((id) => run.map.byId[id]);
      node = next[Math.min(1, next.length - 1)];
    }
    run.hp = 63;
    run.gold = 141;
    api.gainRelic('brass-compass');
    run.deck.push({ id: 'oil-splash', up: false }, { id: 'soot-veil', up: true });
    S.view.screen = 'map';
    api.draw();
    return;
  }

  if (shot === 'shop') {
    run.floor = 6;
    run.hp = 57;
    run.gold = 268;
    api.gainRelic('tide-charm');
    api.gainPotion('ember-bomb');
    api.makeShop();
    S.view.screen = 'shop';
    api.draw();
    return;
  }

  if (shot === 'boss') {
    run.hp = 58;
    run.gold = 87;
    api.gainRelic('bell-clapper');
    api.gainRelic('ember-heart');
    api.gainPotion('warmth');
    run.deck.push(
      { id: 'dawn-bell', up: true }, { id: 'furnace-kiss', up: false },
      { id: 'iron-mantle', up: false }, { id: 'brighten', up: true },
    );
    stageCombat(api, ['mother'], 12, [
      { id: 'dawn-bell', up: true },
      { id: 'furnace-kiss', up: false },
      { id: 'iron-mantle', up: false },
      { id: 'ember-jab', up: true },
      { id: 'salt-circle', up: false },
    ], (combat, [mother]) => {
      mother.hp = 96;
      mother.burn = 4;
      mother.exposed = 1;
      mother.moveIndex = 5; // the 19-damage bell swing, honestly telegraphed
      combat.block = 12;
      combat.might = 2;
      combat.ward = 2;
      S.view.log = 'The Mother of the Drowned Bell swings her whole gown. Block, burn, or end it now.';
    });
    return;
  }

  // Default: the cover shot — Wick mid-fight against the Drowned Diver
  // and the Clockwork Crab, hand fanned, energy full, intents showing.
  run.hp = 64;
  run.gold = 132;
  api.gainRelic('brass-compass');
  api.gainPotion('iron-salt');
  run.deck.push(
    { id: 'oil-splash', up: false }, { id: 'chain-rattle', up: false },
    { id: 'brighten', up: false }, { id: 'soot-veil', up: false },
  );
  stageCombat(api, ['diver', 'crab'], 4, [
    { id: 'ember-jab', up: true },
    { id: 'oil-splash', up: false },
    { id: 'soot-veil', up: false },
    { id: 'chain-rattle', up: false },
    { id: 'brighten', up: false },
  ], (combat, [diver, crab]) => {
    diver.hp = 27;
    diver.burn = 2;
    diver.moveIndex = 0; // ⚔️ 7
    crab.hp = 38;
    crab.block = 6;
    crab.moveIndex = 1; // ⚔️ 9
    combat.block = 8;
    combat.might = 1;
    S.view.log = 'The Diver rattles his cracked helmet. The Crab ticks toward a pinch.';
  });
}

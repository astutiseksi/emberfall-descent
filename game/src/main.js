// main.js — Emberfall Descent's conductor: owns the run state, wires
// clicks and keys to the combat engine, runs the painted backdrop,
// and routes between map, combat, reward, shop, rest and event
// screens. Wick descends; this file keeps the lantern lit.

import { Rng } from './rng.js';
import {
  CARD_BY_ID, RELICS, POTIONS, starterDeck, rollCardId, cardPrice,
} from './cards.js';
import { encounterFor, spawnEnemy } from './enemies.js';
import { buildMap } from './map.js';
import {
  newCombat, startPlayerTurn, playCard, endPlayerTurn, usePotion, canPlay,
} from './combat.js';
import { paintBackdrop } from './art.js';
import { render } from './ui.js';
import { unlockAudio, setMuted, isMuted, sfx } from './audio.js';
import { applyShot } from './shots.js';

const app = document.getElementById('app');
const canvas = document.getElementById('backdrop');

const S = {
  run: null,
  view: {
    screen: 'title', seedInput: 'emberfall', combat: null, selected: null,
    log: '', floaters: [], shakeHero: false, shakeEnemies: new Set(),
    reward: null, shop: null, event: null, cacheFlavor: '', picker: null,
    pickerReturn: 'map', deckReturn: 'map', nodeKind: 'fight',
  },
};

function freshRun(seed) {
  const rng = new Rng(seed);
  return {
    seed, rng, hp: 80, maxHp: 80, gold: 99,
    deck: starterDeck(), relics: [], potions: ['warmth'],
    map: buildMap(rng), currentNodeId: null, floor: 1, removals: 0,
    stats: { floors: 0, fightsWon: 0, cardsPlayed: 0, goldEarned: 0 },
  };
}

function draw() {
  render(app, S);
}

/** Turn combat events into floaters, shakes, sounds and the log line. */
function present(events) {
  const view = S.view;
  view.floaters = [];
  view.shakeHero = false;
  view.shakeEnemies = new Set();
  const lines = [];
  for (const ev of events) {
    if (ev.text) lines.push(ev.text);
    const key = ev.target === 'hero' ? 'hero'
      : ev.target && view.combat ? `e${view.combat.enemies.indexOf(ev.target)}` : null;
    if (key && ev.amount) {
      const cls = ev.kind === 'hurt' ? 'hurt'
        : ev.kind === 'heal' ? 'heal'
        : ev.kind === 'block' || ev.kind === 'ward' ? 'block' : '';
      const sign = ev.kind === 'heal' || ev.kind === 'block' || ev.kind === 'ward' ? '+' : '-';
      view.floaters.push({ key, text: `${sign}${ev.amount}`, cls });
    }
    if (ev.kind === 'hurt') { view.shakeHero = true; sfx('hurt'); }
    if (ev.kind === 'hit' || ev.kind === 'kill') {
      if (ev.target) view.shakeEnemies.add(view.combat.enemies.indexOf(ev.target));
      sfx(ev.kind === 'kill' ? 'bell' : 'hit');
    }
    if (ev.kind === 'blocked' || ev.kind === 'block') sfx('block');
    if (ev.kind === 'burn' || ev.kind === 'burnTick') sfx('burn');
    if (ev.kind === 'heal') sfx('heal');
    if (ev.kind === 'play') sfx('card');
    if (ev.kind === 'curse') sfx('lose');
  }
  view.log = lines.slice(-2).join(' · ');
}

function beginRun(seed) {
  S.run = freshRun(seed || 'emberfall');
  S.view.screen = 'map';
  S.view.combat = null;
  S.view.selected = null;
  draw();
}

function gainRelic(id) {
  const run = S.run;
  if (run.relics.includes(id)) return false;
  run.relics.push(id);
  if (id === 'deep-lungs') {
    run.maxHp += 12;
    run.hp = Math.min(run.maxHp, run.hp + 12);
  }
  return true;
}

function randomRelic() {
  const owned = new Set(S.run.relics);
  const pool = RELICS.filter((r) => !owned.has(r.id));
  return pool.length ? S.run.rng.pick(pool).id : null;
}

function gainPotion(id) {
  if (S.run.potions.length >= 3) return false;
  S.run.potions.push(id);
  return true;
}

function startFight(node) {
  const run = S.run;
  const kind = node.type === 'boss' ? 'boss' : node.type === 'elite' ? 'elite' : 'fight';
  S.view.nodeKind = kind;
  const enemies = encounterFor(run.rng, node.floor, kind)
    .map((id) => spawnEnemy(run.rng, id, node.floor));
  S.view.combat = newCombat(run, enemies);
  S.view.selected = null;
  S.view.screen = 'combat';
  present(startPlayerTurn(run, S.view.combat));
  S.view.log = kind === 'boss'
    ? 'The Mother of the Drowned Bell rises from the flood. Her intent is honest. So is her bell.'
    : `${enemies.map((e) => e.name).join(' and ')} bar${enemies.length > 1 ? '' : 's'} the stair.`;
  if (kind === 'boss') sfx('bell');
  draw();
}

function afterFight() {
  const run = S.run;
  const kind = S.view.nodeKind;
  run.stats.fightsWon += 1;
  if (kind === 'boss') {
    S.view.screen = 'victory';
    sfx('win');
    draw();
    return;
  }
  const heal = 5 + (run.relics.includes('ember-heart') ? 4 : 0);
  run.hp = Math.min(run.maxHp, run.hp + heal);
  const gold = kind === 'elite' ? run.rng.int(35, 55) : run.rng.int(14, 28);
  run.gold += gold;
  run.stats.goldEarned += gold;
  const potion = run.rng.chance(0.35) && run.potions.length < 3
    ? run.rng.pick(POTIONS).id : null;
  if (potion) gainPotion(potion);
  const relic = kind === 'elite' ? randomRelic() : null;
  if (relic) gainRelic(relic);
  const bonus = kind === 'elite' ? 14 : 0;
  const draftIds = new Set();
  while (draftIds.size < 3) draftIds.add(rollCardId(run.rng, bonus));
  S.view.reward = {
    gold, potion, relic,
    draft: [...draftIds].map((id) => ({ id, up: false })),
    flavor: `The stair is quiet again. Wick catches her breath (+${heal} HP).`,
  };
  S.view.screen = 'reward';
  sfx('coin');
  draw();
}

function combatResolved() {
  const combat = S.view.combat;
  if (!combat || !combat.over) return false;
  if (combat.won) {
    setTimeout(afterFight, 650);
  } else {
    S.view.screen = 'defeat';
    sfx('lose');
    draw();
  }
  return true;
}

function playFromHand(index, targetEnemy) {
  const run = S.run;
  const combat = S.view.combat;
  const events = playCard(run, combat, index, targetEnemy);
  if (!events) return;
  run.stats.cardsPlayed += 1;
  S.view.selected = null;
  present(events);
  draw();
  combatResolved();
}

function makeShop() {
  const run = S.run;
  const discount = run.relics.includes('ferrymans-token') ? 0.75 : 1;
  const price = (n) => Math.max(1, Math.round(n * discount));
  const cardIds = new Set();
  while (cardIds.size < 4) cardIds.add(rollCardId(run.rng, 6));
  const relicId = randomRelic();
  S.view.shop = {
    cards: [...cardIds].map((id) => ({
      inst: { id, up: false }, price: price(cardPrice(id, run.rng)), sold: false,
    })),
    relic: relicId ? { id: relicId, price: price(160), sold: false } : null,
    potion: { id: run.rng.pick(POTIONS).id, price: price(50), sold: false },
    removalPrice: price(75 + run.removals * 25),
  };
}

const EVENTS = [
  {
    title: '❓ The Sunken Chapel',
    flavor: 'A chapel drowned mid-hymn. The offering bowl still floats, and something in it glitters.',
    choices: (run) => [
      { title: '🪙 Take the offering', text: 'Gain 60 gold. The hymn stops, pointedly.',
        apply: () => { run.gold += 60; run.stats.goldEarned += 60; } },
      { title: '🕯️ Light a candle', text: 'Heal 14 HP. Warmth, briefly.',
        apply: () => { run.hp = Math.min(run.maxHp, run.hp + 14); } },
      { title: '📄 Read the wet psalter', text: 'Add a random uncommon card — and a Sodden Page.',
        apply: () => {
          run.deck.push({ id: rollCardId(run.rng, 40), up: false });
          run.deck.push({ id: 'sodden-page', up: false });
        } },
    ],
  },
  {
    title: '❓ The Diver\'s Locker',
    flavor: 'A brass locker, chained shut, with a name scratched out. It ticks, very softly.',
    choices: (run) => [
      { title: '🔓 Force it open', text: 'Lose 7 HP. Gain a random relic.',
        apply: () => { run.hp -= 7; const r = randomRelic(); if (r) gainRelic(r); } },
      { title: '🪙 Sell the chain', text: 'Gain 40 gold. The ticking follows you a while.',
        apply: () => { run.gold += 40; run.stats.goldEarned += 40; } },
      { title: '🚶 Walk away', text: 'Some doors are load-bearing.',
        apply: () => {} },
    ],
  },
  {
    title: '❓ The Librarian\'s Margin',
    flavor: 'A dry page pinned above the waterline: "Reader, one of these sentences is yours. Choose."',
    choices: (run) => [
      { title: '✒️ "She grew stronger."', text: 'Upgrade a random card in your deck.',
        apply: () => {
          const pool = run.deck.filter((c) => !c.up && CARD_BY_ID[c.id].type !== 'curse');
          if (pool.length) run.rng.pick(pool).up = true;
        } },
      { title: '✒️ "She travelled lighter."', text: 'Remove a random starter card from your deck.',
        apply: () => {
          const i = run.deck.findIndex((c) => CARD_BY_ID[c.id].rarity === 'starter');
          if (i >= 0) run.deck.splice(i, 1);
        } },
      { title: '🧪 "She was prepared."', text: 'Gain two random potions (if you have room).',
        apply: () => { gainPotion(run.rng.pick(POTIONS).id); gainPotion(run.rng.pick(POTIONS).id); } },
    ],
  },
  {
    title: '❓ The Flooded Vault',
    flavor: 'Gold bars under green water, guarded by nothing but depth. Wick can hold her breath — mostly.',
    choices: (run) => [
      { title: '🤿 Dive for it', text: 'Gain 90 gold. Lose 10 HP to the cold.',
        apply: () => { run.gold += 90; run.stats.goldEarned += 90; run.hp -= 10; } },
      { title: '🎣 Fish with the lantern chain', text: 'Gain 35 gold, safely.',
        apply: () => { run.gold += 35; run.stats.goldEarned += 35; } },
    ],
  },
];

function enterNode(node) {
  const run = S.run;
  node.done = true;
  run.currentNodeId = node.id;
  run.floor = node.floor;
  run.stats.floors = Math.max(run.stats.floors, node.floor);
  S.view.floaters = [];
  if (node.type === 'fight' || node.type === 'elite' || node.type === 'boss') {
    startFight(node);
  } else if (node.type === 'shop') {
    makeShop();
    S.view.screen = 'shop';
    draw();
  } else if (node.type === 'rest') {
    S.view.screen = 'rest';
    draw();
  } else if (node.type === 'event') {
    const ev = run.rng.pick(EVENTS);
    S.view.event = { title: ev.title, flavor: ev.flavor, choices: ev.choices(run) };
    S.view.screen = 'event';
    draw();
  } else if (node.type === 'cache') {
    const roll = run.rng.next();
    if (roll < 0.4) {
      const gold = run.rng.int(45, 80);
      run.gold += gold;
      run.stats.goldEarned += gold;
      S.view.cacheFlavor = `Inside the oilskin wrapping: ${gold} gold, dry as a bone. The tower provides, occasionally.`;
    } else if (roll < 0.7 && randomRelic()) {
      const id = randomRelic();
      gainRelic(id);
      S.view.cacheFlavor = 'Inside, wrapped in waxed cloth, something the flood could not spoil. A relic joins your belt.';
    } else {
      gainPotion(run.rng.pick(POTIONS).id);
      const gold = run.rng.int(15, 30);
      run.gold += gold;
      run.stats.goldEarned += gold;
      S.view.cacheFlavor = `A potion, a handful of coin (${gold} gold), and a note: "For whoever is still descending."`;
    }
    S.view.screen = 'cache';
    sfx('coin');
    draw();
  }
}

const actions = {
  begin() {
    const input = document.getElementById('seed');
    beginRun(input ? input.value.trim() : 'emberfall');
    sfx('bell');
  },
  again() {
    S.view.screen = 'title';
    S.view.seedInput = S.run ? S.run.seed : 'emberfall';
    draw();
  },
  mute() {
    setMuted(!isMuted());
    draw();
  },
  deck() {
    S.view.deckReturn = S.view.screen;
    S.view.screen = 'deck';
    draw();
  },
  deckback() {
    S.view.screen = S.view.deckReturn;
    draw();
  },
  node(arg) {
    const node = S.run.map.byId[arg];
    if (node && !node.done) enterNode(node);
  },
  card(arg) {
    const index = Number(arg);
    const combat = S.view.combat;
    if (!combat || combat.over || !canPlay(combat, index)) {
      sfx('click');
      return;
    }
    const def = CARD_BY_ID[combat.hand[index].id];
    if (def.target === 'enemy') {
      S.view.selected = S.view.selected === index ? null : index;
      sfx('click');
      draw();
    } else {
      playFromHand(index, null);
    }
  },
  target(arg) {
    const combat = S.view.combat;
    if (S.view.selected === null) return;
    playFromHand(S.view.selected, combat.enemies[Number(arg)]);
  },
  endturn() {
    const combat = S.view.combat;
    if (!combat || combat.over) return;
    S.view.selected = null;
    sfx('turn');
    present(endPlayerTurn(S.run, combat));
    draw();
    combatResolved();
  },
  potion(arg) {
    const run = S.run;
    const index = Number(arg);
    const id = run.potions[index];
    if (!id) return;
    const inCombat = S.view.screen === 'combat' ? S.view.combat : null;
    const events = usePotion(run, inCombat, id);
    if (!events) {
      S.view.log = 'That potion is for combat. (Warmth works anywhere.)';
      if (S.view.screen === 'combat') draw();
      return;
    }
    run.potions.splice(index, 1);
    if (inCombat) present(events);
    sfx('heal');
    draw();
    combatResolved();
  },
  draft(arg) {
    S.run.deck.push(S.view.reward.draft[Number(arg)]);
    S.view.screen = 'map';
    sfx('card');
    draw();
  },
  skipdraft() {
    S.view.screen = 'map';
    draw();
  },
  buycard(arg) {
    const item = S.view.shop.cards[Number(arg)];
    if (item.sold || S.run.gold < item.price) { sfx('click'); return; }
    S.run.gold -= item.price;
    item.sold = true;
    S.run.deck.push(item.inst);
    sfx('coin');
    draw();
  },
  buyrelic() {
    const item = S.view.shop.relic;
    if (!item || item.sold || S.run.gold < item.price) { sfx('click'); return; }
    S.run.gold -= item.price;
    item.sold = true;
    gainRelic(item.id);
    sfx('coin');
    draw();
  },
  buypotion() {
    const item = S.view.shop.potion;
    if (item.sold || S.run.gold < item.price || S.run.potions.length >= 3) { sfx('click'); return; }
    S.run.gold -= item.price;
    item.sold = true;
    gainPotion(item.id);
    sfx('coin');
    draw();
  },
  removecard() {
    if (S.run.gold < S.view.shop.removalPrice) return;
    S.view.picker = 'remove';
    S.view.pickerReturn = 'shop';
    S.view.screen = 'picker';
    draw();
  },
  pickremove(arg) {
    S.run.gold -= S.view.shop.removalPrice;
    S.run.removals += 1;
    S.run.deck.splice(Number(arg), 1);
    S.view.shop.removalPrice = Math.round((75 + S.run.removals * 25) *
      (S.run.relics.includes('ferrymans-token') ? 0.75 : 1));
    S.view.screen = 'shop';
    sfx('coin');
    draw();
  },
  restheal() {
    const run = S.run;
    run.hp = Math.min(run.maxHp, run.hp + Math.floor(run.maxHp * 0.3));
    S.view.screen = 'map';
    sfx('heal');
    draw();
  },
  restupgrade() {
    S.view.picker = 'upgrade';
    S.view.pickerReturn = 'rest';
    S.view.screen = 'picker';
    draw();
  },
  pickupgrade(arg) {
    S.run.deck[Number(arg)].up = true;
    S.view.screen = 'map';
    sfx('heal');
    draw();
  },
  pickerback() {
    S.view.screen = S.view.pickerReturn;
    draw();
  },
  eventchoice(arg) {
    const choice = S.view.event.choices[Number(arg)];
    if (!choice || choice.disabled) return;
    choice.apply();
    if (S.run.hp <= 0) {
      S.run.hp = 0;
      S.view.screen = 'defeat';
      sfx('lose');
    } else {
      S.view.screen = 'map';
      sfx('coin');
    }
    draw();
  },
  leave() {
    S.view.screen = 'map';
    draw();
  },
};

app.addEventListener('click', (event) => {
  unlockAudio();
  const el = event.target.closest('[data-act]');
  if (!el) return;
  const action = actions[el.dataset.act];
  if (action) action(el.dataset.arg);
});

window.addEventListener('keydown', (event) => {
  unlockAudio();
  const view = S.view;
  if (event.key === 'm' || event.key === 'M') {
    actions.mute();
    return;
  }
  if (view.screen === 'title' && event.key === 'Enter') {
    actions.begin();
    return;
  }
  if (view.screen !== 'combat') return;
  if (event.key === ' ' || event.key === 'd' || event.key === 'D') {
    event.preventDefault();
    actions.endturn();
  } else if (event.key === 'Escape') {
    view.selected = null;
    draw();
  } else if (/^[1-9]$/.test(event.key)) {
    actions.card(String(Number(event.key) - 1));
  }
});

// Painted backdrop, gently animated behind everything.
function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();
function frame(t) {
  paintBackdrop(canvas, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Screenshot staging (?shot=combat|map|shop|boss&seed=emberfall) or title.
const params = new URLSearchParams(location.search);
if (params.has('shot')) {
  applyShot({
    S, beginRun, enterNode, makeShop, draw, present,
    startFight, gainRelic, gainPotion,
  }, params.get('shot'), params.get('seed') || 'emberfall');
} else {
  S.run = freshRun('emberfall');
  draw();
}

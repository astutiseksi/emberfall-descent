// combat.js — the turn engine. Pure logic, no DOM: it mutates a combat
// state and returns event records ({kind, text, target, amount}) that
// the UI turns into floating numbers, shakes and sounds. The same
// engine drives the headless balance simulator.
//
// Statuses: Block absorbs damage and expires at your next turn; Might
// adds damage to every hit; Exposed makes an enemy take +50% damage;
// Dimmed makes an enemy deal 2 less damage per stack; Burn ticks at
// the start of the enemy's turn, then fades by 1; Ward grants Block at
// the start of each of your turns.

import { CARD_BY_ID, cardFx } from './cards.js';
import { ENEMIES } from './enemies.js';

export function newCombat(run, enemies) {
  const relics = new Set(run.relics);
  const combat = {
    enemies,
    drawPile: run.rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhaustPile: [],
    energy: 3, maxEnergy: 3, turn: 0,
    block: relics.has('brass-compass') ? 6 : 0,
    might: relics.has('bell-clapper') ? 1 : 0,
    ward: 0, drawPerTurn: 0,
    over: false, won: false,
  };
  return combat;
}

export function livingEnemies(combat) {
  return combat.enemies.filter((e) => !e.dead);
}

function drawCards(run, combat, n, events) {
  for (let i = 0; i < n; i++) {
    if (combat.hand.length >= 10) break;
    if (combat.drawPile.length === 0) {
      if (combat.discard.length === 0) break;
      combat.drawPile = run.rng.shuffle(combat.discard);
      combat.discard = [];
      events.push({ kind: 'shuffle', text: 'Discard shuffled back in' });
    }
    combat.hand.push(combat.drawPile.pop());
  }
}

/** Begin the player's turn: energy, Ward, fresh hand. */
export function startPlayerTurn(run, combat) {
  const events = [];
  combat.turn += 1;
  combat.block = combat.turn === 1 ? combat.block : 0;
  if (combat.ward > 0) {
    combat.block += combat.ward;
    events.push({ kind: 'block', target: 'hero', amount: combat.ward, text: `Ward +${combat.ward} Block` });
  }
  combat.energy = combat.maxEnergy +
    (combat.turn === 1 && run.relics.includes('second-wick') ? 1 : 0);
  const draw = 5 + combat.drawPerTurn +
    (combat.turn === 1 && run.relics.includes('wide-pockets') ? 1 : 0);
  drawCards(run, combat, draw, events);
  return events;
}

/** Damage one enemy, honouring Exposed and Block. Returns HP lost. */
export function damageEnemy(combat, enemy, raw, events, source) {
  if (enemy.dead) return 0;
  let dmg = raw;
  if (enemy.exposed > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const lost = dmg - blocked;
  enemy.hp -= lost;
  enemy.flash = 1;
  events.push({
    kind: lost > 0 ? 'hit' : 'blocked', target: enemy, amount: lost,
    text: lost > 0 ? `${enemy.name} takes ${lost}` : `${enemy.name} blocks it all`,
    source,
  });
  if (enemy.hp <= 0) {
    enemy.dead = true;
    enemy.hp = 0;
    events.push({ kind: 'kill', target: enemy, text: `${enemy.name} goes dark` });
  }
  return lost;
}

/** Damage the hero through Block. Returns HP lost. */
export function damageHero(run, combat, raw, events, source) {
  const blocked = Math.min(combat.block, raw);
  combat.block -= blocked;
  const lost = raw - blocked;
  run.hp -= lost;
  events.push({
    kind: lost > 0 ? 'hurt' : 'blocked', target: 'hero', amount: lost,
    text: lost > 0 ? `Wick takes ${lost}` : 'Block holds', source,
  });
  return lost;
}

function applyBurn(run, enemy, stacks, events) {
  if (enemy.dead) return;
  const total = stacks + (run.relics.includes('tide-charm') ? 1 : 0);
  enemy.burn += total;
  events.push({ kind: 'burn', target: enemy, amount: total, text: `${enemy.name} burns (${enemy.burn})` });
}

export function canPlay(combat, handIndex) {
  const inst = combat.hand[handIndex];
  if (!inst || combat.over) return false;
  const def = CARD_BY_ID[inst.id];
  return def.cost >= 0 && def.cost <= combat.energy;
}

/**
 * Play hand[handIndex] at targetEnemy (for target:'enemy' cards).
 * Returns events, or null if the play is illegal.
 */
export function playCard(run, combat, handIndex, targetEnemy) {
  const inst = combat.hand[handIndex];
  if (!inst || !canPlay(combat, handIndex)) return null;
  const def = CARD_BY_ID[inst.id];
  const fx = cardFx(inst);
  if (def.target === 'enemy' && (!targetEnemy || targetEnemy.dead)) return null;
  const events = [{ kind: 'play', text: `Wick plays ${def.name}${inst.up ? '+' : ''}` }];
  combat.energy -= def.cost;
  combat.hand.splice(handIndex, 1);

  const targets = fx.aoe || def.target === 'all'
    ? livingEnemies(combat)
    : targetEnemy ? [targetEnemy] : [];

  if (fx.block) {
    combat.block += fx.block;
    events.push({ kind: 'block', target: 'hero', amount: fx.block, text: `+${fx.block} Block` });
  }
  if (fx.ward) {
    combat.ward += fx.ward;
    events.push({ kind: 'ward', target: 'hero', amount: fx.ward, text: `+${fx.ward} Ward` });
  }
  if (fx.might) {
    combat.might += fx.might;
    events.push({ kind: 'might', target: 'hero', amount: fx.might, text: `+${fx.might} Might` });
  }
  if (fx.drawPerTurn) combat.drawPerTurn += fx.drawPerTurn;
  if (fx.heal) {
    const healed = Math.min(run.maxHp - run.hp, fx.heal);
    run.hp += healed;
    events.push({ kind: 'heal', target: 'hero', amount: healed, text: `Wick heals ${healed}` });
  }
  if (fx.energy) combat.energy += fx.energy;

  const baseDmg = fx.dmgFromBlock !== undefined
    ? combat.block + fx.dmgFromBlock
    : fx.dmg;
  if (baseDmg !== undefined) {
    const hits = fx.hits || 1;
    for (let h = 0; h < hits; h++) {
      for (const enemy of targets) {
        damageEnemy(combat, enemy, baseDmg + combat.might, events, def.name);
      }
    }
  }
  for (const enemy of targets) {
    if (fx.exposed) {
      enemy.exposed += fx.exposed;
      events.push({ kind: 'exposed', target: enemy, amount: fx.exposed, text: `${enemy.name} Exposed` });
    }
    if (fx.dimmed) {
      enemy.dimmed += fx.dimmed;
      events.push({ kind: 'dimmed', target: enemy, amount: fx.dimmed, text: `${enemy.name} Dimmed` });
    }
    if (fx.burn) applyBurn(run, enemy, fx.burn, events);
  }
  if (fx.draw) drawCards(run, combat, fx.draw, events);

  if (fx.exhaust || def.type === 'power') combat.exhaustPile.push(inst);
  else combat.discard.push(inst);

  if (livingEnemies(combat).length === 0) {
    combat.over = true;
    combat.won = true;
  }
  return events;
}

/** The honest, telegraphed intent of an enemy's next move. */
export function intentOf(enemy) {
  const move = ENEMIES[enemy.id].moves[enemy.moveIndex % ENEMIES[enemy.id].moves.length];
  if (move.kind === 'attack' || move.kind === 'attackBlock') {
    const per = Math.max(0, move.dmg + enemy.might - enemy.dimmed * 2);
    return {
      kind: 'attack', dmg: per, hits: move.hits || 1, block: move.block || 0,
      label: `⚔️ ${per}${move.hits > 1 ? `×${move.hits}` : ''}${move.block ? ` 🛡️${move.block}` : ''}`,
    };
  }
  if (move.kind === 'block') return { kind: 'block', block: move.block, label: `🛡️ ${move.block}` };
  if (move.kind === 'buff') return { kind: 'buff', might: move.might, label: `💪 +${move.might} Might` };
  return { kind: 'debuff', curse: move.curse, label: '🌀 Curse' };
}

/**
 * End the player's turn: discard the hand, Burn ticks, then each living
 * enemy performs exactly the move its intent promised.
 */
export function endPlayerTurn(run, combat) {
  const events = [];
  combat.discard.push(...combat.hand);
  combat.hand = [];

  for (const enemy of livingEnemies(combat)) {
    if (enemy.burn > 0) {
      const tick = enemy.burn;
      enemy.burn -= 1;
      events.push({ kind: 'burnTick', target: enemy, amount: tick, text: `${enemy.name} burns for ${tick}` });
      enemy.hp -= tick;
      enemy.flash = 1;
      if (enemy.hp <= 0) {
        enemy.dead = true;
        enemy.hp = 0;
        events.push({ kind: 'kill', target: enemy, text: `${enemy.name} burns out` });
      }
    }
  }
  if (livingEnemies(combat).length === 0) {
    combat.over = true;
    combat.won = true;
    return events;
  }

  for (const enemy of livingEnemies(combat)) {
    enemy.block = 0;
    const intent = intentOf(enemy);
    const move = ENEMIES[enemy.id].moves[enemy.moveIndex % ENEMIES[enemy.id].moves.length];
    enemy.moveIndex += 1;
    if (intent.kind === 'attack') {
      for (let h = 0; h < intent.hits; h++) {
        damageHero(run, combat, intent.dmg, events, enemy.name);
        if (run.hp <= 0) break;
      }
      if (intent.block) enemy.block += intent.block;
    } else if (intent.kind === 'block') {
      enemy.block += intent.block;
      events.push({ kind: 'enemyBlock', target: enemy, amount: intent.block, text: `${enemy.name} gains ${intent.block} Block` });
    } else if (intent.kind === 'buff') {
      enemy.might += intent.might;
      events.push({ kind: 'enemyBuff', target: enemy, amount: intent.might, text: `${enemy.name} grows stronger` });
    } else if (intent.kind === 'debuff') {
      combat.discard.push({ id: move.curse, up: false });
      events.push({ kind: 'curse', target: 'hero', text: `${enemy.name} slips a curse into your discard` });
    }
    if (enemy.exposed > 0) enemy.exposed -= 1;
    if (enemy.dimmed > 0) enemy.dimmed -= 1;
    if (run.hp <= 0) break;
  }

  if (run.hp <= 0) {
    run.hp = 0;
    combat.over = true;
    combat.won = false;
    return events;
  }
  events.push(...startPlayerTurn(run, combat));
  return events;
}

/** Drink a potion (combat only, except warmth which works anywhere). */
export function usePotion(run, combat, potionId) {
  const events = [];
  if (potionId === 'warmth') {
    const healed = Math.min(run.maxHp - run.hp, 14);
    run.hp += healed;
    events.push({ kind: 'heal', target: 'hero', amount: healed, text: `Wick heals ${healed}` });
  } else if (!combat || combat.over) {
    return null;
  } else if (potionId === 'lamp-oil') {
    combat.energy += 2;
    events.push({ kind: 'energy', target: 'hero', amount: 2, text: '+2 Energy' });
  } else if (potionId === 'iron-salt') {
    combat.block += 14;
    events.push({ kind: 'block', target: 'hero', amount: 14, text: '+14 Block' });
  } else if (potionId === 'fury-ink') {
    combat.might += 2;
    events.push({ kind: 'might', target: 'hero', amount: 2, text: '+2 Might' });
  } else if (potionId === 'ember-bomb') {
    for (const enemy of livingEnemies(combat)) applyBurn(run, enemy, 6, events);
  } else {
    return null;
  }
  if (combat && livingEnemies(combat).length === 0) {
    combat.over = true;
    combat.won = true;
  }
  return events;
}

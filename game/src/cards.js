// cards.js — the 41 original cards of Emberfall Descent, plus relics and
// potions. A card is pure data: `fx` describes what playing it does, and
// `up` overrides fields of `fx` (and sometimes the cost) once upgraded.
// fx keys: dmg, hits, aoe, block, draw, energy, might, exposed, dimmed,
// burn, ward, heal, drawPerTurn, dmgFromBlock, exhaust.

export const CARDS = [
  // ---- starter kit: what Wick carries down the first stair ----
  { id: 'ember-jab', name: 'Ember Jab', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy',
    text: 'Deal 6 damage.', upText: 'Deal 9 damage.', fx: { dmg: 6 }, up: { dmg: 9 } },
  { id: 'wick-guard', name: 'Wick Guard', cost: 1, type: 'skill', rarity: 'starter', target: 'self',
    text: 'Gain 7 Block.', upText: 'Gain 10 Block.', fx: { block: 7 }, up: { block: 10 } },
  { id: 'flare-toss', name: 'Flare Toss', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy',
    text: 'Deal 3 damage. Apply 1 Burn.', upText: 'Deal 5 damage. Apply 2 Burn.',
    fx: { dmg: 3, burn: 1 }, up: { dmg: 5, burn: 2 } },

  // ---- commons: the everyday tools of the descent ----
  { id: 'cinder-hook', name: 'Cinder Hook', cost: 1, type: 'attack', rarity: 'common', target: 'enemy',
    text: 'Deal 7 damage.', upText: 'Deal 10 damage.', fx: { dmg: 7 }, up: { dmg: 10 } },
  { id: 'twin-sparks', name: 'Twin Sparks', cost: 1, type: 'attack', rarity: 'common', target: 'enemy',
    text: 'Deal 3 damage twice.', upText: 'Deal 4 damage twice.', fx: { dmg: 3, hits: 2 }, up: { dmg: 4 } },
  { id: 'gear-tooth', name: 'Gear Tooth', cost: 1, type: 'attack', rarity: 'common', target: 'enemy',
    text: 'Deal 8 damage.', upText: 'Deal 11 damage.', fx: { dmg: 8 }, up: { dmg: 11 } },
  { id: 'bell-toll', name: 'Bell Toll', cost: 2, type: 'attack', rarity: 'common', target: 'enemy',
    text: 'Deal 12 damage.', upText: 'Deal 16 damage.', fx: { dmg: 12 }, up: { dmg: 16 } },
  { id: 'oil-splash', name: 'Oil Splash', cost: 1, type: 'attack', rarity: 'common', target: 'enemy',
    text: 'Deal 4 damage. Apply 2 Burn.', upText: 'Deal 6 damage. Apply 3 Burn.',
    fx: { dmg: 4, burn: 2 }, up: { dmg: 6, burn: 3 } },
  { id: 'pendulum-arc', name: 'Pendulum Arc', cost: 2, type: 'attack', rarity: 'common', target: 'all',
    text: 'Deal 6 damage to ALL enemies.', upText: 'Deal 9 damage to ALL enemies.',
    fx: { dmg: 6, aoe: true }, up: { dmg: 9 } },
  { id: 'wick-snip', name: 'Wick Snip', cost: 0, type: 'attack', rarity: 'common', target: 'enemy',
    text: 'Deal 3 damage.', upText: 'Deal 5 damage.', fx: { dmg: 3 }, up: { dmg: 5 } },
  { id: 'chain-rattle', name: 'Chain Rattle', cost: 1, type: 'attack', rarity: 'common', target: 'enemy',
    text: 'Deal 5 damage. Apply 1 Exposed.', upText: 'Deal 7 damage. Apply 2 Exposed.',
    fx: { dmg: 5, exposed: 1 }, up: { dmg: 7, exposed: 2 } },
  { id: 'copper-nail', name: 'Copper Nail', cost: 1, type: 'attack', rarity: 'common', target: 'enemy',
    text: 'Deal 6 damage. Apply 1 Burn.', upText: 'Deal 8 damage. Apply 2 Burn.',
    fx: { dmg: 6, burn: 1 }, up: { dmg: 8, burn: 2 } },
  { id: 'tide-hook', name: 'Tide Hook', cost: 1, type: 'attack', rarity: 'common', target: 'enemy',
    text: 'Deal 7 damage. Apply 1 Dimmed.', upText: 'Deal 9 damage. Apply 2 Dimmed.',
    fx: { dmg: 7, dimmed: 1 }, up: { dmg: 9, dimmed: 2 } },
  { id: 'soot-veil', name: 'Soot Veil', cost: 1, type: 'skill', rarity: 'common', target: 'self',
    text: 'Gain 9 Block.', upText: 'Gain 13 Block.', fx: { block: 9 }, up: { block: 13 } },
  { id: 'trim-the-wick', name: 'Trim the Wick', cost: 1, type: 'skill', rarity: 'common', target: 'self',
    text: 'Draw 2 cards.', upText: 'Draw 3 cards.', fx: { draw: 2 }, up: { draw: 3 } },
  { id: 'kindle', name: 'Kindle', cost: 1, type: 'skill', rarity: 'common', target: 'self',
    text: 'Gain 2 Energy. Draw 1 card. Exhaust.', upText: 'Gain 2 Energy. Draw 2 cards. Exhaust.',
    fx: { energy: 2, draw: 1, exhaust: true }, up: { draw: 2 } },
  { id: 'salt-circle', name: 'Salt Circle', cost: 1, type: 'skill', rarity: 'common', target: 'self',
    text: 'Gain 6 Block and 1 Ward.', upText: 'Gain 9 Block and 1 Ward.',
    fx: { block: 6, ward: 1 }, up: { block: 9 } },
  { id: 'dimming-oil', name: 'Dimming Oil', cost: 1, type: 'skill', rarity: 'common', target: 'enemy',
    text: 'Apply 2 Dimmed.', upText: 'Apply 3 Dimmed.', fx: { dimmed: 2 }, up: { dimmed: 3 } },
  { id: 'mend-wick', name: 'Mend Wick', cost: 1, type: 'skill', rarity: 'common', target: 'self',
    text: 'Heal 5 HP. Exhaust.', upText: 'Heal 8 HP. Exhaust.',
    fx: { heal: 5, exhaust: true }, up: { heal: 8 } },
  { id: 'pocket-bell', name: 'Pocket Bell', cost: 0, type: 'skill', rarity: 'common', target: 'self',
    text: 'Gain 4 Block.', upText: 'Gain 7 Block.', fx: { block: 4 }, up: { block: 7 } },
  { id: 'ash-step', name: 'Ash Step', cost: 1, type: 'skill', rarity: 'common', target: 'self',
    text: 'Gain 5 Block. Draw 1 card.', upText: 'Gain 8 Block. Draw 1 card.',
    fx: { block: 5, draw: 1 }, up: { block: 8 } },
  { id: 'wax-seal', name: 'Wax Seal', cost: 1, type: 'skill', rarity: 'common', target: 'self',
    text: 'Gain 4 Block and 1 Ward.', upText: 'Gain 6 Block and 2 Ward.',
    fx: { block: 4, ward: 1 }, up: { block: 6, ward: 2 } },

  // ---- uncommons: where a deck starts to have a plan ----
  { id: 'lantern-ram', name: 'Lantern Ram', cost: 2, type: 'attack', rarity: 'uncommon', target: 'enemy',
    text: 'Deal 15 damage.', upText: 'Deal 20 damage.', fx: { dmg: 15 }, up: { dmg: 20 } },
  { id: 'second-hand', name: 'Second Hand', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy',
    text: 'Deal 3 damage 3 times.', upText: 'Deal 4 damage 3 times.', fx: { dmg: 3, hits: 3 }, up: { dmg: 4 } },
  { id: 'furnace-kiss', name: 'Furnace Kiss', cost: 2, type: 'attack', rarity: 'uncommon', target: 'enemy',
    text: 'Deal 9 damage. Apply 4 Burn.', upText: 'Deal 12 damage. Apply 5 Burn.',
    fx: { dmg: 9, burn: 4 }, up: { dmg: 12, burn: 5 } },
  { id: 'counterweight', name: 'Counterweight', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy',
    text: 'Deal damage equal to your Block.', upText: 'Deal damage equal to your Block + 4.',
    fx: { dmgFromBlock: 0 }, up: { dmgFromBlock: 4 } },
  { id: 'harpoon-of-hours', name: 'Harpoon of Hours', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy',
    text: 'Deal 8 damage. Draw 1 card.', upText: 'Deal 11 damage. Draw 1 card.',
    fx: { dmg: 8, draw: 1 }, up: { dmg: 11 } },
  { id: 'brighten', name: 'Brighten', cost: 1, type: 'power', rarity: 'uncommon', target: 'self',
    text: 'Gain 1 Might.', upText: 'Gain 2 Might.', fx: { might: 1 }, up: { might: 2 } },
  { id: 'glass-chimney', name: 'Glass Chimney', cost: 2, type: 'power', rarity: 'uncommon', target: 'self',
    text: 'Gain 3 Ward.', upText: 'Gain 4 Ward.', fx: { ward: 3 }, up: { ward: 4 } },
  { id: 'deep-breath', name: 'Deep Breath', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self',
    text: 'Draw 3 cards.', upText: 'Draw 3 cards. Gain 1 Energy.', fx: { draw: 3 }, up: { energy: 1 } },
  { id: 'iron-mantle', name: 'Iron Mantle', cost: 2, type: 'skill', rarity: 'uncommon', target: 'self',
    text: 'Gain 17 Block.', upText: 'Gain 23 Block.', fx: { block: 17 }, up: { block: 23 } },
  { id: 'siphon-glow', name: 'Siphon Glow', cost: 1, type: 'skill', rarity: 'uncommon', target: 'enemy',
    text: 'Apply 2 Dimmed. Draw 1 card.', upText: 'Apply 3 Dimmed. Draw 1 card.',
    fx: { dimmed: 2, draw: 1 }, up: { dimmed: 3 } },
  { id: 'ember-ward', name: 'Ember Ward', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self',
    text: 'Gain 8 Block. Apply 2 Burn to ALL enemies.', upText: 'Gain 11 Block. Apply 3 Burn to ALL enemies.',
    fx: { block: 8, burn: 2, aoe: true }, up: { block: 11, burn: 3 } },
  { id: 'hourglass-sand', name: 'Hourglass Sand', cost: 1, type: 'power', rarity: 'uncommon', target: 'self',
    text: 'Draw 1 extra card each turn.', upText: 'Draw 1 extra card each turn. Draw 1 card now.',
    fx: { drawPerTurn: 1 }, up: { draw: 1 } },

  // ---- rares: the cards runs are remembered by ----
  { id: 'dawn-bell', name: 'Dawn Bell', cost: 3, type: 'attack', rarity: 'rare', target: 'all',
    text: 'Deal 17 damage to ALL enemies.', upText: 'Deal 22 damage to ALL enemies.',
    fx: { dmg: 17, aoe: true }, up: { dmg: 22 } },
  { id: 'heart-of-the-tower', name: 'Heart of the Tower', cost: 3, type: 'power', rarity: 'rare', target: 'self',
    text: 'Gain 2 Might and 2 Ward.', upText: 'Gain 3 Might and 2 Ward.',
    fx: { might: 2, ward: 2 }, up: { might: 3 } },
  { id: 'last-light', name: 'Last Light', cost: 2, type: 'skill', rarity: 'rare', target: 'self',
    text: 'Heal 11 HP. Draw 2 cards. Exhaust.', upText: 'Heal 15 HP. Draw 2 cards. Exhaust.',
    fx: { heal: 11, draw: 2, exhaust: true }, up: { heal: 15 } },
  { id: 'minute-hand', name: 'Minute Hand', cost: 2, type: 'attack', rarity: 'rare', target: 'enemy',
    text: 'Deal 19 damage.', upText: 'Deal 25 damage.', fx: { dmg: 19 }, up: { dmg: 25 } },
  { id: 'storm-of-sparks', name: 'Storm of Sparks', cost: 2, type: 'attack', rarity: 'rare', target: 'all',
    text: 'Deal 3 damage to ALL enemies 3 times.', upText: 'Deal 4 damage to ALL enemies 3 times.',
    fx: { dmg: 3, hits: 3, aoe: true }, up: { dmg: 4 } },

  // ---- curses: dead weight the tower slips into your deck ----
  { id: 'sodden-page', name: 'Sodden Page', cost: -1, type: 'curse', rarity: 'curse', target: 'none',
    text: 'Unplayable. The ink has drowned.', upText: 'Unplayable.', fx: {}, up: {} },
  { id: 'rust-in-the-lungs', name: 'Rust in the Lungs', cost: -1, type: 'curse', rarity: 'curse', target: 'none',
    text: 'Unplayable. It rattles when you breathe.', upText: 'Unplayable.', fx: {}, up: {} },
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

/** Wick's starting deck: five jabs, four guards, one flare. */
export function starterDeck() {
  return [
    ...Array(5).fill('ember-jab'),
    ...Array(4).fill('wick-guard'),
    'flare-toss',
  ].map((id) => ({ id, up: false }));
}

/** Effective fx of a deck instance {id, up}. */
export function cardFx(inst) {
  const def = CARD_BY_ID[inst.id];
  return inst.up ? { ...def.fx, ...def.up } : def.fx;
}

export function cardText(inst) {
  const def = CARD_BY_ID[inst.id];
  return inst.up ? def.upText : def.text;
}

/** Roll one draftable card id by rarity weights. */
export function rollCardId(rng, eliteBonus = 0) {
  const rarity = rng.weighted([
    ['common', 62],
    ['uncommon', 30 + eliteBonus],
    ['rare', 8 + eliteBonus],
  ]);
  const pool = CARDS.filter((c) => c.rarity === rarity);
  return rng.pick(pool).id;
}

/** Shop price in gold for a card id. */
export function cardPrice(id, rng) {
  const base = { common: 45, uncommon: 75, rare: 150, starter: 35, curse: 0 }[CARD_BY_ID[id].rarity];
  return base + rng.int(-8, 12);
}

export const RELICS = [
  { id: 'brass-compass', name: 'Brass Compass', icon: '🧭',
    text: 'Start each fight with 6 Block.' },
  { id: 'second-wick', name: 'Second Wick', icon: '🕯️',
    text: 'Gain 1 extra Energy on your first turn of each fight.' },
  { id: 'wide-pockets', name: 'Wide Pockets', icon: '🎒',
    text: 'Draw 1 extra card on your first turn of each fight.' },
  { id: 'ember-heart', name: 'Ember Heart', icon: '🔥',
    text: 'Heal 4 extra HP after each fight.' },
  { id: 'tide-charm', name: 'Tide Charm', icon: '🐚',
    text: 'Your Burn applies 1 extra stack.' },
  { id: 'ferrymans-token', name: "Ferryman's Token", icon: '🪙',
    text: 'Shop prices are 25% lower.' },
  { id: 'deep-lungs', name: 'Deep Lungs', icon: '🫁',
    text: 'Gain 12 Max HP. Heal 12 HP now.' },
  { id: 'bell-clapper', name: 'Bell Clapper', icon: '🔔',
    text: 'Start each fight with 1 Might.' },
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

export const POTIONS = [
  { id: 'warmth', name: 'Draught of Warmth', icon: '🧪', text: 'Heal 14 HP.' },
  { id: 'lamp-oil', name: 'Phial of Lamp Oil', icon: '🫙', text: 'Gain 2 Energy.' },
  { id: 'iron-salt', name: 'Iron Salt', icon: '🧂', text: 'Gain 14 Block.' },
  { id: 'fury-ink', name: 'Fury Ink', icon: '🖋️', text: 'Gain 2 Might.' },
  { id: 'ember-bomb', name: 'Ember Bomb', icon: '💣', text: 'Apply 6 Burn to ALL enemies.' },
];
export const POTION_BY_ID = Object.fromEntries(POTIONS.map((p) => [p.id, p]));

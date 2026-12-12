// enemies.js — the drowned clocktower's inhabitants. Each enemy is a
// move pattern the combat engine walks through; the next move is always
// telegraphed as an honest intent (see combat.js intentOf), so the
// player plans around exactly what is coming.
// Move kinds: attack {dmg,hits}, block {block}, buff {might},
// debuff {curse} (slips a curse into the discard), attackBlock {dmg,block}.

export const ENEMIES = {
  diver: {
    name: 'Drowned Diver', sprite: 'diver', hp: [34, 40],
    blurb: 'A copper helmet, cracked. Cyan mist where a body should be.',
    moves: [
      { kind: 'attack', dmg: 7 },
      { kind: 'attack', dmg: 5, hits: 2 },
      { kind: 'block', block: 8 },
      { kind: 'attack', dmg: 9 },
    ],
  },
  crab: {
    name: 'Clockwork Crab', sprite: 'crab', hp: [42, 48],
    blurb: 'Its shell is a clock that only ticks when it pinches.',
    moves: [
      { kind: 'block', block: 10 },
      { kind: 'attack', dmg: 9 },
      { kind: 'attack', dmg: 6, hits: 2 },
      { kind: 'buff', might: 1 },
    ],
  },
  owl: {
    name: 'Sunken Librarian', sprite: 'owl', hp: [38, 44],
    blurb: 'She guards books no living hand may open. She checks yours.',
    moves: [
      { kind: 'debuff', curse: 'sodden-page' },
      { kind: 'attack', dmg: 8 },
      { kind: 'attackBlock', dmg: 6, block: 7 },
      { kind: 'attack', dmg: 11 },
    ],
  },
  moth: {
    name: 'Cog Moth', sprite: 'moth', hp: [22, 27],
    blurb: 'It eats lamplight and excretes rust.',
    moves: [
      { kind: 'attack', dmg: 5 },
      { kind: 'attack', dmg: 4, hits: 2 },
      { kind: 'buff', might: 1 },
    ],
  },
  hound: {
    name: 'Rust Hound', sprite: 'hound', hp: [30, 36],
    blurb: 'It was a good dog, once, in a drier century.',
    moves: [
      { kind: 'attack', dmg: 8 },
      { kind: 'attack', dmg: 8 },
      { kind: 'attack', dmg: 12 },
      { kind: 'block', block: 6 },
    ],
  },
  eel: {
    name: 'Minute Eel', sprite: 'eel', hp: [28, 34],
    blurb: 'Sixty heartbeats a minute, none of them yours.',
    moves: [
      { kind: 'attack', dmg: 4, hits: 3 },
      { kind: 'attack', dmg: 9 },
      { kind: 'debuff', curse: 'rust-in-the-lungs' },
    ],
  },
  bellringer: {
    name: 'Porcelain Bellringer', sprite: 'bellringer', hp: [36, 42],
    blurb: 'She rings the hours nobody survived to hear.',
    moves: [
      { kind: 'buff', might: 1 },
      { kind: 'attack', dmg: 10 },
      { kind: 'attackBlock', dmg: 7, block: 8 },
      { kind: 'attack', dmg: 13 },
    ],
  },
  revenant: {
    name: 'Tide Revenant', sprite: 'revenant', hp: [44, 50],
    blurb: 'The tide went out. He declined to follow.',
    moves: [
      { kind: 'attack', dmg: 10 },
      { kind: 'block', block: 12 },
      { kind: 'attack', dmg: 7, hits: 2 },
      { kind: 'attack', dmg: 14 },
    ],
  },
  golem: {
    name: 'Gear Golem', sprite: 'golem', hp: [84, 94], elite: true,
    blurb: 'Every gear in the tower, briefly agreeing on a shape.',
    moves: [
      { kind: 'attack', dmg: 12 },
      { kind: 'block', block: 14 },
      { kind: 'attack', dmg: 8, hits: 2 },
      { kind: 'buff', might: 2 },
      { kind: 'attack', dmg: 17 },
    ],
  },
  archivist: {
    name: 'The Grand Archivist', sprite: 'archivist', hp: [78, 88], elite: true,
    blurb: 'The Librarian answers to her. The drowned answer to both.',
    moves: [
      { kind: 'debuff', curse: 'sodden-page' },
      { kind: 'attack', dmg: 12 },
      { kind: 'attackBlock', dmg: 9, block: 10 },
      { kind: 'buff', might: 2 },
      { kind: 'attack', dmg: 16 },
    ],
  },
  mother: {
    name: 'Mother of the Drowned Bell', sprite: 'mother', hp: [165, 165], boss: true,
    blurb: 'She wears the great bell as a gown, and the sea as hair.',
    moves: [
      { kind: 'attack', dmg: 13 },
      { kind: 'debuff', curse: 'sodden-page' },
      { kind: 'attack', dmg: 8, hits: 2 },
      { kind: 'block', block: 16 },
      { kind: 'buff', might: 2 },
      { kind: 'attack', dmg: 19 },
    ],
  },
};

/** Encounter tables by depth: early floors are gentle, deep ones are not. */
const ENCOUNTERS = {
  early: [['diver'], ['moth', 'moth'], ['hound'], ['diver', 'moth'], ['crab']],
  mid: [['crab'], ['owl'], ['diver', 'hound'], ['eel', 'moth'], ['bellringer'], ['diver', 'diver']],
  deep: [['revenant'], ['owl', 'eel'], ['crab', 'moth'], ['bellringer', 'diver'], ['revenant', 'moth']],
  elite: [['golem'], ['archivist']],
};

/** Pick the encounter for a fight node on the given floor (1..12). */
export function encounterFor(rng, floor, kind) {
  if (kind === 'boss') return ['mother'];
  if (kind === 'elite') return [...rng.pick(ENCOUNTERS.elite)];
  const tier = floor <= 3 ? 'early' : floor <= 7 ? 'mid' : 'deep';
  return [...rng.pick(ENCOUNTERS[tier])];
}

/** Spawn a live enemy instance with rolled HP and a shuffled start offset. */
export function spawnEnemy(rng, id, floor) {
  const def = ENEMIES[id];
  const scale = def.boss ? 0 : Math.max(0, floor - 4) * 2;
  const hp = rng.int(def.hp[0], def.hp[1]) + scale;
  return {
    id, name: def.name, sprite: def.sprite, blurb: def.blurb,
    hp, maxHp: hp, block: 0, might: 0, exposed: 0, dimmed: 0, burn: 0,
    moveIndex: rng.int(0, def.moves.length - 1),
    elite: !!def.elite, boss: !!def.boss, dead: false, flash: 0,
  };
}

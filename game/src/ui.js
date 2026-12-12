// ui.js — renders every screen as HTML from the game state: title,
// branching map, combat arena (Wick vs the tower's inhabitants, with
// honest intent badges over each enemy), reward draft, the Ferryman's
// shop, rest, events, cache, deck viewer, victory and defeat.
// Buttons carry data-act/data-arg; main.js owns the one click handler.

import { CARD_BY_ID, RELIC_BY_ID, POTION_BY_ID, cardText } from './cards.js';
import { NODE_META, reachable } from './map.js';
import { intentOf, canPlay } from './combat.js';
import { spriteSvg, cardGlyph } from './art.js';
import { isMuted } from './audio.js';

export function esc(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

/** One card face. opts: {act, arg, cls, style, keyHint} */
export function cardHtml(inst, opts = {}) {
  const def = CARD_BY_ID[inst.id];
  const cost = def.cost < 0 ? '✕' : def.cost;
  return `<div class="card ${def.type} rarity-${def.rarity} ${opts.cls || ''}"
    ${opts.act ? `data-act="${opts.act}" data-arg="${opts.arg ?? ''}"` : ''}
    ${opts.style ? `style="${opts.style}"` : ''}
    title="${esc(def.name)} — ${esc(cardText(inst))}">
    <div class="cost">${cost}</div>
    <div class="cname">${esc(def.name)}${inst.up ? '+' : ''}</div>
    <div class="cart">${cardGlyph(def.type)}</div>
    <div class="ctype">${def.type} · ${def.rarity}</div>
    <div class="ctext">${esc(cardText(inst))}</div>
    ${opts.keyHint ? `<div class="key-hint">${opts.keyHint}</div>` : ''}
  </div>`;
}

function topbar(run) {
  const relics = run.relics.map((id) => {
    const r = RELIC_BY_ID[id];
    return `<div class="relic" title="${esc(r.name)} — ${esc(r.text)}">${r.icon}</div>`;
  }).join('');
  const potions = run.potions.map((id, i) => {
    const p = POTION_BY_ID[id];
    return `<button class="potion" data-act="potion" data-arg="${i}" title="${esc(p.name)} — ${esc(p.text)} (click to drink)">${p.icon}</button>`;
  }).join('');
  return `<div class="topbar">
    <span class="brand">🏮 Emberfall Descent</span>
    <span class="stat">❤️ <span class="hpbar"><div style="width:${Math.max(0, (run.hp / run.maxHp) * 100)}%"></div></span>
      <b>${run.hp}/${run.maxHp}</b></span>
    <span class="stat">🪙 <b>${run.gold}</b></span>
    <span class="stat">🗼 Floor <b>${run.floor}/12</b></span>
    <div class="relic-row">${relics}</div>
    <div class="potion-row">${potions}</div>
    <span class="spacer"></span>
    <button class="icon-btn" data-act="deck">🃏 Deck (${run.deck.length})</button>
    <button class="icon-btn" data-act="mute" title="Mute (M)">${isMuted() ? '🔇' : '🔊'}</button>
  </div>`;
}

function titleScreen(view) {
  return `<div class="screen title-screen">
    <h1 class="game-title">EMBERFALL DESCENT</h1>
    <div class="subtitle">Wick, the lantern girl, descends the drowned clocktower —
      one deck of ember-cards between her and the Mother of the Drowned Bell.</div>
    <div class="title-hero">${spriteSvg('hero')}</div>
    <div class="howto panel">
      Choose your road down <b>12 floors</b> of fights, elites, rests, shops and strange events.
      Enemies <b>telegraph their intent</b> — plan your Block, stack <b>Burn</b>, <b>Exposed</b> and
      <b>Dimmed</b>, draft new cards, buy relics, and ring the last bell yourself.
      Click a card, then click its target. Keys <b>1–9</b> play cards, <b>Space</b> ends the turn, <b>M</b> mutes.
    </div>
    <div class="seed-row">
      <label for="seed">Seed</label>
      <input id="seed" value="${esc(view.seedInput)}" maxlength="24">
      <button class="btn" data-act="begin">🏮 Begin the Descent</button>
    </div>
  </div>`;
}

function mapScreen(run) {
  const open = new Set(reachable(run.map, run.currentNodeId));
  const topOf = (node) => 5 + (1 - node.y) * 90;
  const roads = [];
  for (const node of run.map.nodes) {
    for (const targetId of node.edges) {
      const target = run.map.byId[targetId];
      const lit = node.id === run.currentNodeId || (node.done && target.done);
      roads.push(`<line x1="${node.x * 100}" y1="${topOf(node)}" x2="${target.x * 100}" y2="${topOf(target)}"
        stroke="${lit ? '#ffb347' : '#3d6b74'}" stroke-width="${lit ? 0.55 : 0.4}"
        stroke-dasharray="${lit ? '' : '1.6 1.4'}" opacity="${lit ? 0.95 : 0.65}"/>`);
    }
  }
  const nodes = run.map.nodes.map((node) => {
    const meta = NODE_META[node.type];
    const cls = [
      'map-node',
      node.type === 'boss' ? 'boss' : '',
      node.done ? 'done' : '',
      node.id === run.currentNodeId ? 'current' : '',
      open.has(node.id) && !node.done ? 'open' : '',
    ].join(' ');
    const act = open.has(node.id) && !node.done ? `data-act="node" data-arg="${node.id}"` : '';
    return `<button class="${cls}" ${act}
      style="left:${node.x * 100}%;top:${topOf(node)}%"
      title="Floor ${node.floor} — ${meta.label}">${meta.icon}<span class="floor-tag">${node.floor}</span></button>`;
  }).join('');
  return `<div class="screen map-wrap">
    <div class="map-title">🗼 The Drowned Clocktower</div>
    <div class="map-sub">Pick a glowing room. The bell waits at the top — twelve floors down.</div>
    <div class="map-board">
      <svg class="roads" viewBox="0 0 100 100" preserveAspectRatio="none">${roads.join('')}</svg>
      ${nodes}
    </div>
  </div>`;
}

function pipsHtml(items) {
  return `<div class="pips">${items.filter(Boolean).join('')}</div>`;
}
function pip(cls, text) {
  return `<span class="pip ${cls}">${text}</span>`;
}

function floatersFor(view, key) {
  return view.floaters
    .filter((f) => f.key === key)
    .map((f) => `<div class="floater ${f.cls}">${esc(f.text)}</div>`)
    .join('');
}

function combatScreen(run, view) {
  const combat = view.combat;
  const heroPips = pipsHtml([
    combat.block > 0 ? pip('block', `🛡️ Block ${combat.block}`) : '',
    combat.might > 0 ? pip('good', `💪 Might ${combat.might}`) : '',
    combat.ward > 0 ? pip('good', `🔆 Ward ${combat.ward}`) : '',
    combat.drawPerTurn > 0 ? pip('good', `🃏 +${combat.drawPerTurn} draw`) : '',
  ]);
  const hero = `<div class="fighter hero ${view.shakeHero ? 'shake' : ''}">
    ${floatersFor(view, 'hero')}
    <div class="sprite-box">${spriteSvg('hero')}</div>
    <div class="nameplate">
      <div class="fname">Wick, the Lantern Girl</div>
      <span class="hpbar"><div style="width:${Math.max(0, (run.hp / run.maxHp) * 100)}%"></div></span>
      <div class="hpnum">❤️ ${run.hp}/${run.maxHp}</div>
    </div>
    ${heroPips}
  </div>`;

  const enemies = combat.enemies.map((enemy, i) => {
    const intent = enemy.dead ? null : intentOf(enemy);
    const enemyPips = pipsHtml([
      enemy.block > 0 ? pip('block', `🛡️ ${enemy.block}`) : '',
      enemy.might > 0 ? pip('bad', `💪 Might ${enemy.might}`) : '',
      enemy.burn > 0 ? pip('burn', `🔥 Burn ${enemy.burn}`) : '',
      enemy.exposed > 0 ? pip('bad', `🎯 Exposed ${enemy.exposed}`) : '',
      enemy.dimmed > 0 ? pip('good', `🌑 Dimmed ${enemy.dimmed}`) : '',
    ]);
    const targetable = view.selected !== null && !enemy.dead &&
      CARD_BY_ID[combat.hand[view.selected].id].target === 'enemy';
    return `<div class="fighter ${enemy.boss ? 'boss' : ''} ${enemy.dead ? 'dead' : ''}
        ${targetable ? 'targetable' : ''} ${view.shakeEnemies.has(i) ? 'shake' : ''}"
      ${targetable ? `data-act="target" data-arg="${i}"` : ''} title="${esc(enemy.blurb)}">
      ${enemy.dead ? '' : `<div class="intent ${intent.kind === 'attack' ? '' : 'calm'}">${intent.label}</div>`}
      ${floatersFor(view, `e${i}`)}
      <div class="sprite-box">${spriteSvg(enemy.sprite)}</div>
      <div class="nameplate">
        <div class="fname">${esc(enemy.name)}</div>
        <span class="hpbar"><div style="width:${Math.max(0, (enemy.hp / enemy.maxHp) * 100)}%"></div></span>
        <div class="hpnum">❤️ ${enemy.hp}/${enemy.maxHp}</div>
      </div>
      ${enemyPips}
    </div>`;
  }).join('');

  const mid = (combat.hand.length - 1) / 2;
  const hand = combat.hand.map((inst, i) => {
    const angle = (i - mid) * 4.2;
    const lift = Math.abs(i - mid) * 5;
    return cardHtml(inst, {
      act: 'card', arg: i, keyHint: i < 9 ? String(i + 1) : '',
      cls: `${canPlay(combat, i) ? '' : 'unplayable'} ${view.selected === i ? 'selected' : ''}`,
      style: `transform: rotate(${angle}deg) translateY(${lift}px); z-index:${i + 1}`,
    });
  }).join('');

  return `<div class="screen combat">
    <div class="arena">${hero}<div style="display:flex;gap:26px;align-items:flex-end">${enemies}</div></div>
    <div class="combat-log">${esc(view.log || '')}</div>
    <div class="hand-row">
      <div class="energy-orb"><div class="num">${combat.energy}/${combat.maxEnergy}</div><div class="lbl">ENERGY</div></div>
      <div class="piles">
        <span>🂠 Draw <b>${combat.drawPile.length}</b></span>
        <span>♻️ Discard <b>${combat.discard.length}</b></span>
        <span>🔥 Exhaust <b>${combat.exhaustPile.length}</b></span>
      </div>
      <div class="hand">${hand || '<div class="turn-tag">No cards in hand</div>'}</div>
      <div class="end-turn">
        <button class="btn" data-act="endturn">End Turn ⏭️</button>
        <div class="turn-tag">Turn ${combat.turn} · Space</div>
      </div>
    </div>
  </div>`;
}

function rewardScreen(run, view) {
  const r = view.reward;
  const draft = r.draft.map((inst, i) => cardHtml(inst, { act: 'draft', arg: i })).join('');
  return `<div class="screen center-screen">
    <h2>✨ The way down is clear</h2>
    <div class="flavor">${esc(r.flavor)} You find <b>🪙 ${r.gold} gold</b>${r.potion ? ` and a <b>${POTION_BY_ID[r.potion].icon} ${esc(POTION_BY_ID[r.potion].name)}</b>` : ''}${r.relic ? `, and the <b>${RELIC_BY_ID[r.relic].icon} ${esc(RELIC_BY_ID[r.relic].name)}</b> (${esc(RELIC_BY_ID[r.relic].text)})` : ''}. Add one card to your deck:</div>
    <div class="draft-row">${draft}</div>
    <button class="btn secondary" data-act="skipdraft">Skip — keep the deck lean</button>
  </div>`;
}

function shopScreen(run, view) {
  const shop = view.shop;
  const cards = shop.cards.map((item, i) => item.sold
    ? `<div class="shop-item"><div class="sold">${cardHtml(item.inst)}</div><div class="price">SOLD</div></div>`
    : `<div class="shop-item">${cardHtml(item.inst, { act: 'buycard', arg: i })}
       <div class="price ${run.gold < item.price ? 'cant' : ''}">🪙 ${item.price}</div></div>`).join('');
  const ware = (item, act, icon, name, text) => item.sold
    ? `<div class="shop-item"><div class="ware sold"><div class="wicon">${icon}</div><div class="wname">${esc(name)}</div><div class="wtext">${esc(text)}</div></div><div class="price">SOLD</div></div>`
    : `<div class="shop-item"><button class="ware" data-act="${act}"><div class="wicon">${icon}</div><div class="wname">${esc(name)}</div><div class="wtext">${esc(text)}</div></button>
       <div class="price ${run.gold < item.price ? 'cant' : ''}">🪙 ${item.price}</div></div>`;
  const relic = shop.relic
    ? ware(shop.relic, 'buyrelic', RELIC_BY_ID[shop.relic.id].icon, RELIC_BY_ID[shop.relic.id].name, RELIC_BY_ID[shop.relic.id].text)
    : '';
  const potion = ware(shop.potion, 'buypotion', POTION_BY_ID[shop.potion.id].icon,
    POTION_BY_ID[shop.potion.id].name, POTION_BY_ID[shop.potion.id].text);
  return `<div class="screen center-screen">
    <h2>🛒 The Ferryman's Stall</h2>
    <div class="flavor">"Coin for the crossing, little lantern. Everything here was fished out of the flood — mostly."</div>
    <div class="shop-grid">${cards}${relic}${potion}</div>
    <div class="choice-row">
      <button class="btn secondary" data-act="removecard" ${run.gold < shop.removalPrice ? 'disabled' : ''}>
        🗑️ Remove a card — 🪙 ${shop.removalPrice}</button>
      <button class="btn" data-act="leave">Leave the stall</button>
    </div>
  </div>`;
}

function restScreen(run) {
  const heal = Math.floor(run.maxHp * 0.3);
  return `<div class="screen center-screen">
    <h2>🛏️ A Dry Landing</h2>
    <div class="flavor">For once, the floor is above the water. Wick sets the lantern down
      and listens to the tower tick. Rest, or tend the deck by lamplight?</div>
    <div class="choice-row">
      <button class="choice" data-act="restheal"><span class="ctitle">💤 Sleep</span>
        Heal ${heal} HP (30% of max). The dreams are all bells.</button>
      <button class="choice" data-act="restupgrade"><span class="ctitle">🔨 Upgrade a card</span>
        Sharpen one card in your deck — upgraded cards hit harder and guard deeper.</button>
    </div>
  </div>`;
}

function eventScreen(run, view) {
  const ev = view.event;
  const choices = ev.choices.map((choice, i) =>
    `<button class="choice" data-act="eventchoice" data-arg="${i}" ${choice.disabled ? 'disabled' : ''}>
       <span class="ctitle">${esc(choice.title)}</span>${esc(choice.text)}</button>`).join('');
  return `<div class="screen center-screen">
    <h2>${esc(ev.title)}</h2>
    <div class="flavor">${esc(ev.flavor)}</div>
    <div class="choice-row">${choices}</div>
  </div>`;
}

function cacheScreen(run, view) {
  return `<div class="screen center-screen">
    <h2>🎁 A Sunken Cache</h2>
    <div class="flavor">${esc(view.cacheFlavor)}</div>
    <button class="btn" data-act="leave">Take it and go down</button>
  </div>`;
}

function pickerScreen(run, view) {
  const upgrading = view.picker === 'upgrade';
  const cards = run.deck.map((inst, i) => {
    if (upgrading && inst.up) return '';
    return cardHtml(inst, { act: upgrading ? 'pickupgrade' : 'pickremove', arg: i });
  }).join('');
  return `<div class="screen center-screen">
    <h2>${upgrading ? '🔨 Choose a card to upgrade' : '🗑️ Choose a card to remove'}</h2>
    <div class="deck-grid">${cards || '<div class="flavor">Nothing left to upgrade.</div>'}</div>
    <button class="btn secondary" data-act="pickerback">Back</button>
  </div>`;
}

function deckScreen(run) {
  const sorted = [...run.deck].sort((a, b) =>
    CARD_BY_ID[a.id].name.localeCompare(CARD_BY_ID[b.id].name));
  return `<div class="screen center-screen">
    <h2>🃏 Wick's Deck (${run.deck.length} cards)</h2>
    <div class="deck-grid">${sorted.map((inst) => cardHtml(inst)).join('')}</div>
    <button class="btn" data-act="deckback">Back</button>
  </div>`;
}

function endScreen(run, view, won) {
  const s = run.stats;
  return `<div class="screen center-screen">
    <h2>${won ? '🔔 The Bell Rings True' : '🌊 The Lantern Goes Out'}</h2>
    <div class="end-art">${spriteSvg(won ? 'hero' : 'mother')}</div>
    <div class="flavor">${won
      ? 'The Mother of the Drowned Bell folds her bronze gown and sinks, and for the first time in a century the tower tells the right time. Wick climbs toward morning.'
      : 'The water closes over the light. Somewhere below, the bell keeps its own time, and waits for the next lantern girl.'}</div>
    <div class="stats-line">Seed <b>${esc(run.seed)}</b> · Floors descended <b>${s.floors}</b> ·
      Fights won <b>${s.fightsWon}</b> · Cards played <b>${s.cardsPlayed}</b> · Gold gathered <b>${s.goldEarned}</b></div>
    <button class="btn" data-act="again">🏮 Descend Again</button>
  </div>`;
}

/** Render the whole app for state S = {run, view}. */
export function render(app, S) {
  const { run, view } = S;
  let body = '';
  switch (view.screen) {
    case 'title': body = titleScreen(view); break;
    case 'map': body = mapScreen(run); break;
    case 'combat': body = combatScreen(run, view); break;
    case 'reward': body = rewardScreen(run, view); break;
    case 'shop': body = shopScreen(run, view); break;
    case 'rest': body = restScreen(run); break;
    case 'event': body = eventScreen(run, view); break;
    case 'cache': body = cacheScreen(run, view); break;
    case 'picker': body = pickerScreen(run, view); break;
    case 'deck': body = deckScreen(run); break;
    case 'victory': body = endScreen(run, view, true); break;
    case 'defeat': body = endScreen(run, view, false); break;
    default: body = titleScreen(view);
  }
  app.innerHTML = (view.screen === 'title' ? '' : topbar(run)) + body;
}

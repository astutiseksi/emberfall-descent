// map.js — the branching descent: 12 floors of rooms from the flooded
// gate down to the Mother of the Drowned Bell. Floors are rows; each
// room links forward to one or two rooms on the next floor, so the
// player always chooses a road (greed, safety, or the shop).

export const FLOORS = 12;
export const NODE_META = {
  fight: { icon: '⚔️', label: 'Fight' },
  elite: { icon: '💀', label: 'Elite' },
  rest: { icon: '🛏️', label: 'Rest' },
  shop: { icon: '🛒', label: 'Shop' },
  event: { icon: '❓', label: 'Event' },
  cache: { icon: '🎁', label: 'Cache' },
  boss: { icon: '🔔', label: 'The Drowned Bell' },
};

/** Room-type weights per floor band; the fixed floors override these. */
function rollType(rng, floor) {
  if (floor === 1) return 'fight';
  if (floor === FLOORS) return 'boss';
  if (floor === FLOORS - 1) return rng.weighted([['rest', 3], ['elite', 1], ['shop', 1]]);
  if (floor === 6) return rng.weighted([['shop', 2], ['rest', 1], ['event', 1]]);
  return rng.weighted([
    ['fight', 46],
    ['elite', floor >= 4 ? 12 : 0],
    ['rest', 12],
    ['shop', 10],
    ['event', 13],
    ['cache', 7],
  ]);
}

/**
 * Build the map. Node: {id, floor, col, x, y, type, edges:[ids], done}
 * x/y are 0..1 fractions for rendering (y grows downward = deeper).
 */
export function buildMap(rng) {
  const rows = [];
  const nodes = [];
  for (let floor = 1; floor <= FLOORS; floor++) {
    const count = floor === FLOORS ? 1 : floor === 1 ? 3 : rng.int(2, 4);
    const row = [];
    for (let col = 0; col < count; col++) {
      const node = {
        id: `f${floor}c${col}`,
        floor, col,
        x: count === 1 ? 0.5 : 0.14 + (0.72 * col) / (count - 1) + rng.next() * 0.04 - 0.02,
        y: (floor - 1) / (FLOORS - 1),
        type: rollType(rng, floor),
        edges: [], done: false,
      };
      row.push(node);
      nodes.push(node);
    }
    rows.push(row);
  }
  // Link each room to the nearest room(s) below; then make sure every
  // room below has at least one road leading into it.
  for (let f = 0; f < FLOORS - 1; f++) {
    const here = rows[f];
    const below = rows[f + 1];
    for (const node of here) {
      const sorted = [...below].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.edges.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.edges.push(sorted[1].id);
    }
    for (const target of below) {
      if (!here.some((n) => n.edges.includes(target.id))) {
        const nearest = [...here].sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        nearest.edges.push(target.id);
      }
    }
  }
  return { rows, nodes, byId: Object.fromEntries(nodes.map((n) => [n.id, n])) };
}

/** Rooms the player may enter next: floor 1 at the start, else edges. */
export function reachable(map, currentId) {
  if (!currentId) return map.rows[0].map((n) => n.id);
  return map.byId[currentId].edges;
}

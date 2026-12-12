// rng.js — deterministic seeded randomness for Emberfall Descent.
// Every run is reproducible from its seed string: the same seed always
// deals the same map, the same drafts and the same enemy intents.

/** Hash a seed string into a 32-bit integer (FNV-1a). */
export function hashSeed(text) {
  let h = 0x811c9dc5;
  const s = String(text);
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** A small fast PRNG (mulberry32) wrapped in friendly helpers. */
export class Rng {
  constructor(seedText) {
    this.state = hashSeed(seedText) || 1;
  }
  /** Next float in [0, 1). */
  next() {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  /** Integer in [min, max], both ends included. */
  int(min, max) {
    return min + Math.floor(this.next() * (max - min + 1));
  }
  /** True with probability p. */
  chance(p) {
    return this.next() < p;
  }
  /** One element of arr, chosen uniformly. */
  pick(arr) {
    return arr[Math.floor(this.next() * arr.length)];
  }
  /** Weighted pick: entries are [value, weight] pairs. */
  weighted(pairs) {
    let total = 0;
    for (const [, w] of pairs) total += w;
    let roll = this.next() * total;
    for (const [value, w] of pairs) {
      roll -= w;
      if (roll <= 0) return value;
    }
    return pairs[pairs.length - 1][0];
  }
  /** In-place Fisher–Yates shuffle; returns the array. */
  shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }
  /** n distinct elements sampled from arr (arr itself is untouched). */
  sample(arr, n) {
    return this.shuffle([...arr]).slice(0, n);
  }
}

// Works out which muscles sit near a click, and in which direction as the user sees it.
import { muscleById, muscles, type Side } from './muscles';
import raw from './surface-points.json';

type V3 = [number, number, number];
const points = raw as unknown as Record<string, V3[]>;
export type Direction = 'left' | 'right' | 'up' | 'down' | 'deeper' | 'shallower';

export interface Origin { muscle: string; side: Side; azimuth: number; point?: V3 }
export interface Candidate {
  key: string; id: string; side: Side; layer: number;
  distance: number;      // cm, click to nearest part of the muscle
  screenRight: number;   // cm, + = right on the user's screen
  up: number;            // cm, + = higher
  behind: number;        // cm, + = further from the viewer
  bodyLeft: number;      // cm, + = toward the body's own left
}

const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const keyOf = (id: string, side: Side) => `${id}__${side}`;
export const parseKey = (key: string) => { const [id, side] = key.split('__'); return { id, side: side as Side }; };
export const allKeys = Object.keys(points);
/** Turns a requested side into one the model actually has. */
export function resolveSide(id: string, side: string | null): Side {
  for (const s of [side, 'right', 'left', 'mid']) if (s && points[`${id}__${s}`]) return s as Side;
  return 'right';
}
export function centroid(id: string, side: Side): V3 {
  const p = points[keyOf(id, side)];
  return p.reduce<V3>((a, q) => [a[0] + q[0] / p.length, a[1] + q[1] / p.length, a[2] + q[2] / p.length], [0, 0, 0]);
}
/** The spot on a muscle closest to its middle, used when it was opened without a click. */
export function surfacePoint(id: string, side: Side): V3 {
  const c = centroid(id, side);
  return points[keyOf(id, side)].reduce((a, b) => (dist(b, c) < dist(a, c) ? b : a));
}
/** Camera angle in radians when a muscle is opened without a click. 0 = front view. */
export function defaultAzimuth(id: string, side: Side) {
  const v = muscleById.get(id)!.view;
  if (v === 'front') return 0;
  if (v === 'back') return Math.PI;
  return side === 'left' ? Math.PI / 2 : -Math.PI / 2;
}

// The model's arms hang beside the hips, but a hand is not "next to" a thigh.
const upperArm = new Set(['biceps-brachii', 'brachialis', 'coracobrachialis', 'triceps-brachii']);
const lowerArm = new Set(['anconeus', 'brachioradialis', 'wrist-flexors', 'finger-flexors', 'pronators', 'wrist-extensors', 'finger-extensors', 'thumb-extensors', 'supinator', 'thumb-base', 'hand-muscles']);
const sameLimb = (a: string, b: string) => {
  const [x, y] = [lowerArm.has(a), lowerArm.has(b)];
  return x === y || (x ? upperArm.has(b) : upperArm.has(a));
};

export function nearby(o: Origin, limit = 24, radius = 0.16): Candidate[] {
  const from = o.point ?? surfacePoint(o.muscle, o.side);
  const c = Math.cos(o.azimuth), s = Math.sin(o.azimuth);
  const mirror = o.side === 'mid' ? '' : keyOf(o.muscle, o.side === 'left' ? 'right' : 'left');
  const list: Candidate[] = [];
  for (const mu of muscles) for (const side of ['left', 'right', 'mid'] as Side[]) {
    const key = keyOf(mu.id, side);
    const pts = points[key];
    if (!pts || key === keyOf(o.muscle, o.side)) continue;
    const near = Math.min(...pts.map((p) => dist(p, from)));
    if (near > radius && key !== mirror) continue;
    if (!sameLimb(o.muscle, mu.id)) continue;
    // Direction to the part close to the click that faces the viewer: a long muscle is not judged
    // by its far end, nor one that wraps around a limb by its hidden side.
    const depthOf = (p: V3) => -(p[0] * s + p[2] * c);
    const local = pts.filter((p) => dist(p, from) <= near + 0.06).sort((a, b) => depthOf(a) - depthOf(b));
    local.length = Math.ceil(local.length / 2);
    const d = [0, 1, 2].map((i) => (local.reduce((a, p) => a + p[i], 0) / local.length - from[i]) * 100);
    const r1 = (n: number) => Math.round(n * 10) / 10;
    list.push({
      key, id: mu.id, side, layer: mu.layer, distance: r1(near * 100),
      screenRight: r1(d[0] * c - d[2] * s), up: r1(d[1]), behind: r1(-(d[0] * s + d[2] * c)), bodyLeft: r1(d[0]),
    });
  }
  list.sort((a, b) => a.distance - b.distance);
  const cut = list.slice(0, limit);
  const twin = list.find((x) => x.key === mirror);
  if (twin && !cut.includes(twin)) cut.push(twin);
  return cut;
}

const along: Record<Direction, (c: Candidate, fromLayer: number) => number> = {
  left: (c) => -c.screenRight, right: (c) => c.screenRight, up: (c) => c.up, down: (c) => -c.up,
  deeper: (c, l) => (c.layer - l) * 3 + c.behind * 0.5, shallower: (c, l) => (l - c.layer) * 3 - c.behind * 0.5,
};

/** Location-only ranking, used by the direction buttons and whenever Claude is unavailable. */
export function rankByDirection(o: Origin, dirs: Direction[], n = 3): Candidate[] {
  const layer = muscleById.get(o.muscle)!.layer;
  const depth = dirs.includes('deeper') || dirs.includes('shallower');
  return nearby(o)
    .filter((c) => c.id !== o.muscle)
    .filter((c) => !(dirs.includes('deeper') && layer < 3 && c.layer <= layer) && !(dirs.includes('shallower') && layer > 1 && c.layer >= layer))
    .map((c) => {
      const moves = dirs.map((d) => along[d](c, layer));
      const off = depth ? Math.hypot(c.screenRight, c.up) : 0;
      const side = dirs.some((d) => d === 'left' || d === 'right') ? 0 : Math.abs(c.screenRight);
      const vert = dirs.some((d) => d === 'up' || d === 'down') ? 0 : Math.abs(c.up);
      const right = moves.every((v) => v > 0.8);
      // Reward being the next thing over in that direction, not the furthest one.
      return { c, right, cost: c.distance + 0.5 * (side + vert) + 0.4 * off + (depth ? 0 : 1.2 * Math.max(0, c.layer - layer)) };
    })
    .filter((x) => x.right)
    .sort((a, b) => a.cost - b.cost).slice(0, n).map((x) => x.c);
}

const words: [Direction, RegExp][] = [
  ['left', /\bleft\b/i], ['right', /\bright\b(?! (?:muscle|spot|one|place|area))/i],
  ['up', /\b(above|higher|upper|up|over it)\b/i], ['down', /\b(below|lower|down|beneath|under(?!neath))\b/i],
  ['deeper', /\b(deep|deeper|inside|underneath|behind it)\b/i], ['shallower', /\b(shallow|shallower|surface|on top)\b/i],
];
export function directionsIn(text: string): Direction[] {
  const out = words.filter(([, re]) => re.test(text)).map(([d]) => d);
  // "left and right" or "not left, right" cannot be resolved by keywords alone.
  return out.includes('left') && out.includes('right') ? out.filter((d) => d !== 'left' && d !== 'right') : out;
}
export function describeOffset(c: Candidate, fromLayer: number) {
  const parts = [];
  if (Math.abs(c.screenRight) >= 1) parts.push(`${Math.round(Math.abs(c.screenRight))} cm to the ${c.screenRight > 0 ? 'right' : 'left'}`);
  if (Math.abs(c.up) >= 1) parts.push(`${Math.round(Math.abs(c.up))} cm ${c.up > 0 ? 'higher' : 'lower'}`);
  if (c.layer !== fromLayer) parts.push(c.layer > fromLayer ? 'deeper' : 'closer to the surface');
  return parts.length ? parts.join(', ') : 'right beside it';
}

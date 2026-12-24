// Turns a short description of a position into a place for every joint.
// Axes: +x is the body's left, +y is up, +z is forward. Angles are in degrees.
import * as THREE from 'three';
import { J, joints } from './model';

export type V3 = [number, number, number];
/** Where a wrist or ankle goes: a fixed spot, an offset from the shoulder or hip, or a spot on another joint (`off` turns with that joint, `by` does not). */
export type Target = { at: V3 } | { rel: V3 } | { on: string; off: V3 } | { on: string; by: V3 };
export interface Arm { hand: Target; elbow: V3; fingers?: V3; palm?: V3; curl?: number; /** Extra degrees the shoulder blade slides forward, or back if negative. */ slide?: number }
/** `bend` is [hip flexion, knee flexion] measured from the pelvis. */
export type Leg = ({ foot: Target; knee: V3 } | { bend: [number, number] }) & { turn?: V3; point?: number };
export interface Pose { root: V3; lean?: V3; spine?: V3; neck?: V3; /** Moves the head alone, on top of `neck`. */ nod?: V3; armL: Arm; armR: Arm; legL: Leg; legR: Leg }

const V = THREE.Vector3, Q = THREE.Quaternion;
const vec = (a: V3) => new V(...a), rad = Math.PI / 180;
const euler = (a: V3 = [0, 0, 0], f = 1) => new Q().setFromEuler(new THREE.Euler(a[0] * rad * f, a[1] * rad * f, a[2] * rad * f));
const flat = (v: THREE.Vector3, axis: THREE.Vector3) => { const a = axis.clone().normalize(); return v.clone().addScaledVector(a, -v.dot(a)).normalize(); };
/** Rotation that carries direction a0 to a1, and keeps r0 pointing as near as possible to r1. */
function aim(a0: THREE.Vector3, r0: THREE.Vector3, a1: THREE.Vector3, r1: THREE.Vector3) {
  const basis = (a: THREE.Vector3, r: THREE.Vector3) => { const x = a.clone().normalize(), y = flat(r, a); return new THREE.Matrix4().makeBasis(x, y, x.clone().cross(y)); };
  return new Q().setFromRotationMatrix(basis(a1, r1).multiply(basis(a0, r0).transpose()));
}
const between = (a: THREE.Vector3, b: THREE.Vector3, t: number) => { // swings round the joint instead of cutting through it
  const la = a.length(), lb = b.length(), turn = new Q().setFromUnitVectors(a.clone().normalize(), b.clone().normalize());
  return a.clone().normalize().applyQuaternion(new Q().slerp(turn, t)).multiplyScalar(la + (lb - la) * t);
};

interface End { target: THREE.Vector3; pole: THREE.Vector3; turn: THREE.Quaternion | null; spec: Target | null; curl: number; slide?: number; from: THREE.Vector3 }
/** One solved position. `ends` keeps enough to blend smoothly into the next one. */
export interface Solved { p: THREE.Vector3[]; q: THREE.Quaternion[]; ends: Record<string, End>; body: { root: THREE.Vector3; lean: THREE.Quaternion; spine: THREE.Quaternion[]; neck: THREE.Quaternion; head: THREE.Quaternion } }

const shares: [string, number][] = [['spine1', 0.3], ['spine2', 0.3], ['spine3', 0.25], ['chest', 0.15]];
const sides = ['L', 'R'] as const;
/** A hand or foot that rests on the other arm or leg has to be placed after it. */
const order = (left: (Target | null | undefined)[]) => (left.some((t) => t && 'on' in t && t.on.endsWith('R')) ? (['R', 'L'] as const) : sides);

class Solver {
  p: THREE.Vector3[]; q: THREE.Quaternion[]; ends: Record<string, End> = {};
  constructor(private rest: THREE.Vector3[]) { this.p = rest.map((r) => r.clone()); this.q = rest.map(() => new Q()); }
  r(n: string) { return this.rest[J.get(n)!]; }
  pos(n: string) { return this.p[J.get(n)!]; }
  rot(n: string) { return this.q[J.get(n)!]; }
  seg(a: string, b: string) { return this.r(b).clone().sub(this.r(a)); }
  follow(n: string, local = new Q()) {
    const i = J.get(n)!, up = joints[i].up;
    this.q[i] = this.q[up].clone().multiply(local);
    this.p[i] = this.rest[i].clone().sub(this.rest[up]).applyQuaternion(this.q[up]).add(this.p[up]);
  }
  /** Places the middle joint of an arm or leg so its end reaches the target. */
  limb(a: string, b: string, c: string, target: THREE.Vector3, pole: THREE.Vector3, front: 1 | -1) {
    const from = this.pos(a), l1 = this.seg(a, b).length(), l2 = this.seg(b, c).length();
    const line = target.clone().sub(from), d = Math.min((l1 + l2) * 0.9985, Math.max(Math.abs(l1 - l2) + 0.02, line.length()));
    const u = line.normalize(), side = flat(pole, u), k = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
    const mid = from.clone().addScaledVector(u, k).addScaledVector(side, Math.sqrt(Math.max(0, l1 * l1 - k * k))), end = from.clone().addScaledVector(u, d);
    const a0 = this.seg(a, b), f0 = flat(new V(0, 0, front), a0), h0 = a0.clone().cross(f0);
    const a1 = mid.clone().sub(from), f1 = flat(side.clone().negate(), a1), h1 = a1.clone().cross(f1);
    this.q[J.get(a)!] = aim(a0, f0, a1, f1);
    this.p[J.get(b)!] = mid; this.q[J.get(b)!] = aim(this.seg(b, c), h0, end.clone().sub(mid), h1);
    this.p[J.get(c)!] = end;
  }
  trunk(b: Solved['body']) {
    this.p[0] = b.root.clone(); this.q[0] = b.lean.clone();
    shares.forEach(([n], i) => this.follow(n, b.spine[i]));
    this.follow('neck', b.neck); this.follow('head', b.head);
    for (const k of sides) { this.follow(`girdle${k}`); this.follow(`arm${k}`); this.follow(`thigh${k}`); }
  }
  find(t: Target, base: string) { return 'at' in t ? vec(t.at) : 'rel' in t ? vec(t.rel).add(this.pos(base)) : 'by' in t ? vec(t.by).add(this.pos(t.on)) : vec(t.off).applyQuaternion(this.rot(t.on)).add(this.pos(t.on)); }
  leg(k: string, e: Omit<End, 'from' | 'spec'> & { spec?: Target | null }, point: number) {
    this.limb(`thigh${k}`, `shin${k}`, `foot${k}`, e.target, e.pole, -1);
    const i = J.get(`foot${k}`)!;
    this.q[i] = e.turn ? e.turn.clone() : this.rot(`shin${k}`).clone().multiply(euler([point, 0, 0]));
    this.follow(`toes${k}`);
    this.ends[`leg${k}`] = { ...e, spec: e.spec ?? null, target: this.pos(`foot${k}`).clone(), turn: this.q[i].clone(), from: this.pos(`thigh${k}`).clone() };
  }
  /** The collarbone and shoulder blade lift and slide forward as the arm rises. */
  girdle(k: string, target: THREE.Vector3, extra = 0) {
    const s = k === 'L' ? 1 : -1, d = target.clone().sub(this.pos(`arm${k}`)).normalize().applyQuaternion(this.rot('chest').clone().invert());
    const lift = Math.max(0, Math.acos(Math.min(1, Math.max(-1, -d.y))) / rad - 35) * 0.19, slide = Math.max(0, d.z) * 9 + extra;
    this.follow(`girdle${k}`, euler([0, -slide * s, lift * s])); this.follow(`arm${k}`);
  }
  arm(k: string, e: Omit<End, 'from' | 'spec'> & { spec?: Target | null }) {
    this.limb(`arm${k}`, `forearm${k}`, `hand${k}`, e.target, e.pole, 1);
    const f = this.rot(`forearm${k}`), axis = this.seg(`forearm${k}`, `hand${k}`).normalize(), hand = e.turn ? e.turn.clone() : f.clone();
    // Turning the palm happens along the whole forearm, so pass that share of the hand's rotation up to it.
    const rel = f.clone().invert().multiply(hand); if (rel.w < 0) rel.set(-rel.x, -rel.y, -rel.z, -rel.w);
    const along = new V(rel.x, rel.y, rel.z).dot(axis), twist = new Q(axis.x * along, axis.y * along, axis.z * along, rel.w).normalize();
    this.p[J.get(`twist${k}`)!] = this.pos(`forearm${k}`).clone(); this.q[J.get(`twist${k}`)!] = f.clone().multiply(twist);
    this.q[J.get(`hand${k}`)!] = hand;
    this.follow(`fingers${k}`, euler([-e.curl, 0, 0]));
    this.ends[`arm${k}`] = { ...e, spec: e.spec ?? null, target: this.pos(`hand${k}`).clone(), turn: hand.clone(), from: this.pos(`arm${k}`).clone() };
  }
}

export function solve(rest: THREE.Vector3[], pose: Pose): Solved {
  const s = new Solver(rest);
  const body = { root: vec(pose.root), lean: euler(pose.lean), spine: shares.map(([, f]) => euler(pose.spine, f)), neck: euler(pose.neck, 0.5), head: euler(pose.neck, 0.5).multiply(euler(pose.nod)) };
  s.trunk(body);
  for (const k of order(['foot' in pose.legL ? pose.legL.foot : null])) {
    const l = pose[`leg${k}`], turn = l.turn ? euler(l.turn) : null;
    if ('bend' in l) {
      const [h, n] = [l.bend[0] * rad, (l.bend[0] - l.bend[1]) * rad], a = s.seg(`thigh${k}`, `shin${k}`).length(), b = s.seg(`shin${k}`, `foot${k}`).length(), q = s.rot('pelvis');
      const target = new V(0, -Math.cos(h) * a - Math.cos(n) * b, Math.sin(h) * a + Math.sin(n) * b).applyQuaternion(q).add(s.pos(`thigh${k}`));
      s.leg(k, { target, pole: new V(0, Math.sin(h), Math.cos(h)).applyQuaternion(q), turn, curl: 0 }, l.point ?? 0);
    } else s.leg(k, { target: s.find(l.foot, `thigh${k}`), pole: vec(l.knee), turn, curl: 0, spec: l.foot }, l.point ?? 0);
  }
  for (const k of order([pose.armL.hand])) {
    const a = pose[`arm${k}`];
    s.girdle(k, s.find(a.hand, `arm${k}`), a.slide);
    const turn = a.fingers && a.palm ? aim(s.seg(`hand${k}`, `fingers${k}`), new V(0, 0, 1), vec(a.fingers), vec(a.palm)) : null;
    s.arm(k, { target: s.find(a.hand, `arm${k}`), pole: vec(a.elbow), turn, curl: a.curl ?? 12, slide: a.slide ?? 0, spec: a.hand });
  }
  return { p: s.p, q: s.q, ends: s.ends, body };
}

/** A position part of the way from one solved pose to the next. */
export function blend(rest: THREE.Vector3[], a: Solved, b: Solved, t: number, breath = 0): Solved {
  if (t <= 0 && !breath) return a;
  if (t >= 1 && !breath) return b;
  const s = new Solver(rest), sway = euler([-breath, 0, 0]);
  s.trunk({ root: a.body.root.clone().lerp(b.body.root, t), lean: a.body.lean.clone().slerp(b.body.lean, t), spine: a.body.spine.map((q, i) => { const m = q.clone().slerp(b.body.spine[i], t); return i === 2 ? m.multiply(sway) : m; }), neck: a.body.neck.clone().slerp(b.body.neck, t), head: a.body.head.clone().slerp(b.body.head, t) });
  const mix = (n: string, base: string): End => {
    const x = a.ends[n], y = b.ends[n];
    const u = x.spec, w = y.spec, mid = (p: V3, q: V3) => vec(p).lerp(vec(q), t).toArray() as V3;
    const held: Target | null = u && w && 'on' in u && 'on' in w && u.on === w.on ? ('off' in u && 'off' in w ? { on: u.on, off: mid(u.off, w.off) } : 'by' in u && 'by' in w ? { on: u.on, by: mid(u.by, w.by) } : null) : null;
    const target = held ? s.find(held, base)
      : x.target.distanceTo(y.target) < 0.03 ? x.target.clone().lerp(y.target, t)
        : between(x.target.clone().sub(x.from), y.target.clone().sub(y.from), t).add(s.pos(base));
    return { target, pole: between(x.pole, y.pole, t), turn: x.turn!.clone().slerp(y.turn!, t), curl: x.curl + (y.curl - x.curl) * t, slide: (x.slide ?? 0) + ((y.slide ?? 0) - (x.slide ?? 0)) * t, spec: null, from: s.pos(base) };
  };
  for (const k of order([a.ends.legL.spec, b.ends.legL.spec])) s.leg(k, mix(`leg${k}`, `thigh${k}`), 0);
  for (const k of order([a.ends.armL.spec, b.ends.armL.spec])) { const e = mix(`arm${k}`, `arm${k}`); s.girdle(k, e.target, e.slide); s.arm(k, mix(`arm${k}`, `arm${k}`)); }
  return { p: s.p, q: s.q, ends: s.ends, body: a.body };
}

const flipV = (v: V3): V3 => [-v[0], v[1], v[2]], flipR = (v?: V3): V3 | undefined => v && [v[0], -v[1], -v[2]];
const flipName = (n: string) => n.replace(/[LR]$/, (k) => (k === 'L' ? 'R' : 'L'));
const flipT = (t: Target): Target => ('at' in t ? { at: flipV(t.at) } : 'rel' in t ? { rel: flipV(t.rel) } : 'by' in t ? { on: flipName(t.on), by: flipV(t.by) } : { on: flipName(t.on), off: flipV(t.off) });
const flipArm = (a: Arm): Arm => ({ ...a, hand: flipT(a.hand), elbow: flipV(a.elbow), fingers: a.fingers && flipV(a.fingers), palm: a.palm && flipV(a.palm) });
const flipLeg = (l: Leg): Leg => ('bend' in l ? { ...l, turn: flipR(l.turn) } : { ...l, foot: flipT(l.foot), knee: flipV(l.knee), turn: flipR(l.turn) });
/** The same position for the other side of the body. */
export const mirror = (p: Pose): Pose => ({ root: flipV(p.root), lean: flipR(p.lean), spine: flipR(p.spine), neck: flipR(p.neck), nod: flipR(p.nod), armL: flipArm(p.armR), armR: flipArm(p.armL), legL: flipLeg(p.legR), legR: flipLeg(p.legL) });

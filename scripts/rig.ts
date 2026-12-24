// Gives every vertex of the model the joints it moves with, so the body can be posed and reshaped.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { MeshBVH } from 'three-mesh-bvh';

type Bone = { name: string; geo: THREE.BufferGeometry };
type Weights = Map<number, number>;
export interface Joint { name: string; parent: string | null; at: [number, number, number] }

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const step = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const verts = (g: THREE.BufferGeometry) => { const p = g.attributes.position, out: THREE.Vector3[] = []; for (let i = 0; i < p.count; i++) out.push(V().fromBufferAttribute(p, i)); return out; };
const mean = (v: THREE.Vector3[]) => v.reduce((a, b) => a.add(b), V()).divideScalar(v.length);

// Which part of the skeleton a bone belongs to. Hand and foot bones share names, so the order matters.
type Seg = 'axial' | 'head' | 'pelvis' | 'girdle' | 'humerus' | 'forearm' | 'hand' | 'fingers' | 'thigh' | 'shin' | 'foot' | 'toes';
function segmentOf(name: string, c: THREE.Vector3): Seg {
  if (/phalanx.*foot/i.test(name)) return 'toes';
  if (/phalanx_of_first_finger_of_hand/i.test(name)) return 'hand'; // the thumb moves with the palm
  if (/phalanx.*hand/i.test(name)) return 'fingers';
  if (/^Patellar_ligamente/.test(name)) return 'shin';
  if (/^Femur|^Patella|^Trochanteric/.test(name)) return 'thigh';
  if (/^Tibia|^Fibula/.test(name)) return 'shin';
  if (/^Humerus/.test(name)) return 'humerus';
  if (/^Radius|^Ulna/.test(name)) return 'forearm';
  if (/^Scapula|^Clavicle/.test(name)) return 'girdle';
  if (/^Hip_bone|^Ilium|^Ischium|^Pubis|^Sacrum|^Coccyx/.test(name)) return 'pelvis';
  if (/Vertebra|^Atlas|^Axis|rib|sternum|Xiphoid/i.test(name)) return 'axial';
  if (c.y < 0.12) return 'foot';
  if (Math.abs(c.x) > 0.17 && c.y < 1.2) return c.y < 0.87 ? 'hand' : c.y < 1.09 ? 'forearm' : 'humerus'; // small tendon patches on the arm
  if (c.y > 1.49) return 'head';
  if (c.y > 0.78 && c.y < 1.03) return 'pelvis';
  return 'axial';
}

const shoulder: Seg[] = ['girdle', 'humerus'], forearmHand: Seg[] = ['humerus', 'forearm', 'hand', 'fingers'], hip: Seg[] = ['pelvis', 'thigh'], calf: Seg[] = ['thigh', 'shin', 'foot', 'toes'], lower: Seg[] = ['shin', 'foot', 'toes'];
const spans: Record<string, Seg[]> = {
  'upper-trapezius': ['axial', 'girdle'], 'middle-lower-trapezius': ['axial', 'girdle'], 'levator-scapulae': ['axial', 'girdle'], rhomboids: ['axial', 'girdle'],
  'serratus-anterior': ['axial', 'girdle'], 'pectoralis-minor': ['axial', 'girdle'], subclavius: ['axial', 'girdle'],
  'pectoralis-major': ['axial', 'girdle', 'humerus'], 'latissimus-dorsi': ['axial', 'pelvis', 'humerus'],
  'deltoid-front': shoulder, 'deltoid-side': shoulder, 'deltoid-rear': shoulder, supraspinatus: shoulder, infraspinatus: shoulder, 'teres-minor': shoulder, 'teres-major': shoulder, subscapularis: shoulder, coracobrachialis: shoulder,
  'biceps-brachii': ['girdle', 'humerus', 'forearm'], 'triceps-brachii': ['girdle', 'humerus', 'forearm'], brachialis: ['humerus', 'forearm'], anconeus: ['humerus', 'forearm'], supinator: ['humerus', 'forearm'],
  brachioradialis: ['humerus', 'forearm'], 'wrist-flexors': forearmHand, 'finger-flexors': forearmHand, pronators: ['humerus', 'forearm'], 'wrist-extensors': forearmHand, 'finger-extensors': forearmHand,
  'thumb-extensors': ['forearm', 'hand'], 'thumb-base': ['forearm', 'hand'], 'hand-muscles': ['hand', 'fingers'],
  iliopsoas: ['axial', 'pelvis', 'thigh'], 'gluteus-maximus': hip, 'gluteus-medius': hip, 'gluteus-minimus': hip, piriformis: hip, 'deep-hip-rotators': hip, 'adductor-longus': hip, 'adductor-magnus': hip, pectineus: hip,
  'tensor-fasciae-latae': hip, 'iliotibial-band': ['pelvis', 'thigh', 'shin'], 'pelvic-floor': ['pelvis'],
  'rectus-femoris': ['pelvis', 'thigh', 'shin'], sartorius: ['pelvis', 'thigh', 'shin'], gracilis: ['pelvis', 'thigh', 'shin'], 'biceps-femoris': ['pelvis', 'thigh', 'shin'], semitendinosus: ['pelvis', 'thigh', 'shin'], semimembranosus: ['pelvis', 'thigh', 'shin'],
  'vastus-lateralis': ['thigh', 'shin'], 'vastus-medialis': ['thigh', 'shin'], 'vastus-intermedius': ['thigh', 'shin'], popliteus: ['thigh', 'shin'], gastrocnemius: calf, plantaris: calf,
  soleus: lower, 'achilles-tendon': lower, 'tibialis-anterior': lower, 'toe-extensors': lower, fibularis: lower, 'tibialis-posterior': lower, 'toe-flexors': lower, 'foot-top': ['foot', 'toes'], 'foot-sole': ['foot', 'toes'],
};

export function makeRig(bones: Bone[]) {
  const info = bones.map((b) => { const v = verts(b.geo), c = mean(v.map((x) => x.clone())); return { ...b, v, c, seg: segmentOf(b.name, c) }; });
  const side = (s: 1 | -1, seg: Seg, re?: RegExp) => info.filter((b) => b.seg === seg && Math.sign(b.c.x) === s && (!re || re.test(b.name))).flatMap((b) => b.v);
  const top = (v: THREE.Vector3[], depth: number, end: 1 | -1 = 1) => { const m = Math.max(...v.map((p) => p.y * end)); return v.filter((p) => p.y * end > m - depth); };
  const one = (name: string) => info.find((b) => b.name === name)!.c.clone();

  const joints: Joint[] = [];
  const at = new Map<string, THREE.Vector3>();
  const add = (name: string, parent: string | null, p: THREE.Vector3) => { at.set(name, p); joints.push({ name, parent, at: p.toArray().map((n) => +n.toFixed(4)) as Joint['at'] }); };

  const hipAt = (s: 1 | -1) => { const v = top(side(s, 'thigh', /^Femur/), 0.07); const inner = Math.min(...v.map((p) => Math.abs(p.x))); return mean(v.filter((p) => Math.abs(p.x) < inner + 0.045)); };
  // Left and right are averaged, so both sides of the body bend the same way.
  const pair = (f: (s: 1 | -1) => THREE.Vector3) => { const l = f(1), r = f(-1); const m = V((l.x - r.x) / 2, (l.y + r.y) / 2, (l.z + r.z) / 2); return (s: 1 | -1) => V(m.x * s, m.y, m.z); };
  const hipJ = pair(hipAt), knee = pair((s) => mean(top(side(s, 'thigh', /^Femur/), 0.035, -1))), ankle = pair((s) => mean(side(s, 'foot', /^Talus/)));
  const ball = pair((s) => mean(info.filter((b) => b.seg === 'toes' && /Proximal/.test(b.name) && Math.sign(b.c.x) === s).map((b) => { const z = Math.min(...b.v.map((p) => p.z)); return mean(b.v.filter((p) => p.z < z + 0.006)); })));
  const sc = pair((s) => { const v = side(s, 'girdle', /^Clavicle/), x = Math.min(...v.map((p) => Math.abs(p.x))); return mean(v.filter((p) => Math.abs(p.x) < x + 0.015)); });
  const shoulderJ = pair((s) => { const v = top(side(s, 'humerus'), 0.045); return mean(v); });
  const elbow = pair((s) => mean(top(side(s, 'humerus'), 0.02, -1)));
  const wrist = pair((s) => mean(top(side(s, 'forearm', /^Radius/), 0.012, -1)).lerp(mean(top(side(s, 'forearm', /^Ulna/), 0.012, -1)), 0.4));
  const knuckle = pair((s) => mean(info.filter((b) => b.seg === 'fingers' && /Proximal/.test(b.name) && Math.sign(b.c.x) === s).map((b) => mean(top(b.v, 0.006)))));

  const spine = [
    ['spine1', one('Vertebra_L5')], ['spine2', one('Vertebra_L2')], ['spine3', one('Vertebra_T10')], ['chest', one('Vertebra_T5')],
  ] as const;
  add('pelvis', null, V(0, hipJ(1).y, hipJ(1).z));
  let up = 'pelvis';
  for (const [n, p] of spine) { p.x = 0; add(n, up, p); up = n; }
  const c7 = one('Vertebra_C7'), c1 = one('Axis_(C2)'); c7.x = c1.x = 0; c7.z += 0.012; c1.y += 0.012;
  add('neck', 'chest', c7); add('head', 'neck', c1);
  for (const [k, s] of [['L', 1], ['R', -1]] as const) {
    add(`girdle${k}`, 'chest', sc(s)); add(`arm${k}`, `girdle${k}`, shoulderJ(s)); add(`forearm${k}`, `arm${k}`, elbow(s)); add(`twist${k}`, `forearm${k}`, elbow(s)); add(`hand${k}`, `twist${k}`, wrist(s)); add(`fingers${k}`, `hand${k}`, knuckle(s));
    add(`thigh${k}`, 'pelvis', hipJ(s)); add(`shin${k}`, `thigh${k}`, knee(s)); add(`foot${k}`, `shin${k}`, ankle(s)); add(`toes${k}`, `foot${k}`, ball(s));
  }
  const id = new Map(joints.map((j, i) => [j.name, i]));
  const J = (n: string) => id.get(n)!;

  /** Trunk, neck and head bend by height, the same for every layer, so muscles stay on their bones. */
  const levels = spine.map(([n, p]) => ({ n, y: p.y }));
  const half = [0.03, 0.05, 0.055, 0.06];
  function axial(p: THREE.Vector3): Weights {
    const base = c7.y - 0.004 - (p.z - c7.z) * 0.55, skull = c1.y - (p.z - c1.z) * 0.66;
    const chain: [string, number][] = [['pelvis', 1], ...levels.map((l, i) => [l.n, step(l.y - half[i], l.y + half[i], p.y)] as [string, number]), ['neck', step(-0.12, 0.45, (p.y - base) / (skull - base))], ['head', step(0.45, 1.02, (p.y - base) / (skull - base))]];
    const w: Weights = new Map();
    let left = 1;
    for (let i = chain.length - 1; i >= 0; i--) { const x = left * chain[i][1]; if (x > 0) w.set(J(chain[i][0]), x); left -= x; }
    return w;
  }
  function forSeg(seg: Seg, k: 'L' | 'R', p: THREE.Vector3): Weights {
    if (seg === 'axial') return axial(p);
    if (seg === 'forearm') { const e = at.get(`forearm${k}`)!, d = at.get(`hand${k}`)!.clone().sub(e); const t = step(0.05, 0.95, p.clone().sub(e).dot(d) / d.lengthSq()); return new Map([[J(`forearm${k}`), 1 - t], [J(`twist${k}`), t]]); }
    const name = { pelvis: 'pelvis', head: 'head', girdle: `girdle${k}`, humerus: `arm${k}`, hand: `hand${k}`, fingers: `fingers${k}`, thigh: `thigh${k}`, shin: `shin${k}`, foot: `foot${k}`, toes: `toes${k}` }[seg];
    return new Map([[J(name), 1]]);
  }
  const mix = (parts: [Weights, number][]) => { const w: Weights = new Map(); for (const [m, f] of parts) for (const [j, x] of m) w.set(j, (w.get(j) ?? 0) + x * f); return w; };

  const trees = new Map<string, MeshBVH>();
  const treeFor = (seg: Seg, k: 'L' | 'R') => {
    const central = seg === 'axial' || seg === 'pelvis' || seg === 'head', key = central ? seg : seg + k;
    if (!trees.has(key)) trees.set(key, new MeshBVH(mergeGeometries(info.filter((b) => b.seg === seg && (central || Math.sign(b.c.x) === (k === 'L' ? 1 : -1))).map((b) => b.geo.clone()))));
    return trees.get(key)!;
  };

  function pack(list: Weights[]) {
    const ji = new Uint8Array(list.length * 4), jw = new Float32Array(list.length * 4);
    list.forEach((w, i) => {
      const best = [...w].sort((a, b) => b[1] - a[1]).slice(0, 4), sum = best.reduce((a, b) => a + b[1], 0);
      best.forEach(([j, x], n) => { ji[i * 4 + n] = j; jw[i * 4 + n] = x / sum; });
    });
    return { joints: ji, weights: jw };
  }

  /** A muscle follows whichever of its bones is nearest, blended softly along its length. */
  function muscle(muscleId: string, sideName: string, geo: THREE.BufferGeometry, all?: Seg[]) {
    const p = verts(geo), segs = all ?? spans[muscleId];
    if (!segs) return pack(p.map(axial));
    const ks = p.map((v) => (sideName === 'left' ? 'L' : sideName === 'right' ? 'R' : v.x > 0 ? 'L' : 'R') as 'L' | 'R');
    let m = p.map((v, i) => { const w = segs.map((s) => 1 / (treeFor(s, ks[i]).closestPointToPoint(v)!.distance + 0.004) ** 3), sum = w.reduce((a, b) => a + b, 0); return w.map((x) => x / sum); });
    const near: Set<number>[] = p.map(() => new Set()), ix = geo.index!.array;
    for (let i = 0; i < ix.length; i += 3) for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) if (a !== b) near[ix[i + a]].add(ix[i + b]);
    for (let n = 0; n < 14; n++) m = m.map((w, i) => { const s = near[i].size; return s ? w.map((x, c) => { let t = 0; for (const j of near[i]) t += m[j][c]; return x * 0.5 + (t / s) * 0.5; }) : w; });
    return pack(p.map((v, i) => mix(segs.map((s, c) => [forSeg(s, ks[i], v), m[i][c]]))));
  }

  const boneOf = new Map<string, number>();
  const keyOf = (x: number, y: number, z: number) => `${Math.fround(x)},${Math.fround(y)},${Math.fround(z)}`;
  info.forEach((b, i) => { for (const v of b.v) { const k = keyOf(v.x, v.y, v.z); if (!boneOf.has(k)) boneOf.set(k, i); } });
  function skeleton(geo: THREE.BufferGeometry) {
    let lost = 0;
    const out = pack(verts(geo).map((v) => {
      const b = info[boneOf.get(keyOf(v.x, v.y, v.z)) ?? (lost++, 0)], k = b.c.x > 0 ? 'L' : 'R';
      // Ribs and breastbone bend with the muscles that cover them. Every other bone stays rigid.
      return forSeg(b.seg, k, b.seg !== 'axial' ? v : /Vertebra|Atlas|Axis/.test(b.name) ? b.c : v);
    }));
    if (lost) throw new Error(`${lost} skeleton vertices have no bone`);
    return out;
  }
  const report = () => { const n: Record<string, string[]> = {}; for (const b of info) (n[b.seg] ??= []).push(b.name); return n; };
  return { joints, muscle, skeleton, report, tissue: (geo: THREE.BufferGeometry) => pack(verts(geo).map((v) => (v.y > 0.6 ? axial(v) : null)).map((w, i) => w ?? new Map([[J(geo.attributes.position.getX(i) > 0 ? 'shinL' : 'shinR'), 0.5], [J(geo.attributes.position.getX(i) > 0 ? 'thighL' : 'thighR'), 0.5]]))) };
}

/** Breast tissue for the female body: a shallow mound resting on the chest muscles, from the second to the sixth rib. */
export function breast(s: 1 | -1, chest: THREE.BufferGeometry[]) {
  const tree = new MeshBVH(mergeGeometries(chest.map((g) => g.clone())));
  const hit = (x: number, y: number) => { const h = tree.raycastFirst(new THREE.Ray(V(x * s, y, 0.4), V(0, 0, -1)), THREE.DoubleSide); return h ? 0.4 - h.distance : -1; };
  // Where the ribs curve away at the side, or at the gap over the breastbone, use the nearest spot that faces forward.
  const wall = (x: number, y: number) => { const way = x > 0.05 ? -0.004 : 0.004; let z = hit(x, y); for (let n = 0; z < 0.022 && n < 20; n++) z = hit((x += way), y); return z; };
  const RINGS = 22, SPOKES = 56, cx = 0.09, cy = 1.283;
  const p: number[] = [], ix: number[] = [];
  const point = (r: number, a: number) => {
    const c = Math.cos(a), t = Math.sin(a);
    const x = cx + c * r * (c > 0 ? 0.066 : 0.074), y = cy + t * r * (t > 0 ? 0.102 : 0.064);
    let sum = 0, n = 0;
    for (const dx of [-0.012, 0, 0.012]) for (const dy of [-0.012, 0, 0.012]) { sum += wall(x + dx, y + dy); n++; }
    const lift = (1 - r * r) ** 1.35 * (t > 0 ? 1 - 0.3 * t * r : 1 + 0.35 * -t * r); // fuller below, sloping above
    const h = 0.052 * lift - 0.0025;
    return V((x + h * 0.2) * s, y - h * 0.3, sum / n + h);
  };
  p.push(...point(0, 0).toArray());
  for (let r = 1; r <= RINGS; r++) for (let a = 0; a < SPOKES; a++) p.push(...point(r / RINGS, (a / SPOKES) * Math.PI * 2).toArray());
  const at = (r: number, a: number) => (r === 0 ? 0 : 1 + (r - 1) * SPOKES + (a % SPOKES));
  const tri = (a: number, b: number, c: number) => (s > 0 ? ix.push(a, b, c) : ix.push(a, c, b));
  for (let a = 0; a < SPOKES; a++) { tri(0, at(1, a), at(1, a + 1)); for (let r = 1; r < RINGS; r++) { tri(at(r, a), at(r + 1, a), at(r + 1, a + 1)); tri(at(r, a), at(r + 1, a + 1), at(r, a + 1)); } }
  const g = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3));
  g.setIndex(ix); g.computeVertexNormals();
  return g;
}

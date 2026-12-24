// Unpacks body.glb into plain parts, and reshapes them for the female body.
import * as THREE from 'three';
import rig from '../../shared/rig.json';
import { muscleById } from '../../shared/muscles';
import type { Sex } from '../sex';

export const joints = rig.map((j) => ({ ...j, at: new THREE.Vector3(...(j.at as [number, number, number])), up: rig.findIndex((p) => p.name === j.parent) }));
export const J = new Map(joints.map((j, i) => [j.name, i]));
/** `id` is the muscle, or 'skeleton', 'tissue' or 'breast'. Layer 0 is not a muscle. */
export interface BodyPart { name: string; id: string; layer: number; geometry: THREE.BufferGeometry }
export interface BodyModel { parts: BodyPart[]; joints: THREE.Vector3[] }

const V = THREE.Vector3;
/** Straight lines between [height, value] pairs, eased so no edge shows in the surface. */
const curve = (pairs: [number, number][]) => (y: number) => {
  if (y <= pairs[0][0]) return pairs[0][1];
  for (let i = 1; i < pairs.length; i++) if (y <= pairs[i][0]) {
    const [y0, a] = pairs[i - 1], [y1, b] = pairs[i], t = (y - y0) / (y1 - y0);
    return a + (b - a) * t * t * (3 - 2 * t);
  }
  return pairs[pairs.length - 1][1];
};
// Same height as the male model, so the camera never has to move: narrower shoulders, ribs and waist, wider hips.
const wide = curve([[0.8, 1.1], [0.9, 1.09], [0.98, 1.01], [1.08, 0.87], [1.2, 0.87], [1.34, 0.89], [1.42, 0.88], [1.47, 0.86], [1.52, 0.91], [1.6, 0.955]]);
const deep = curve([[0.8, 1.02], [0.9, 1.04], [1.08, 0.91], [1.3, 0.9], [1.42, 0.92], [1.48, 0.9], [1.6, 0.965]]);
const middle = curve([[0.8, -0.03], [1.1, -0.015], [1.3, 0.0], [1.45, -0.02], [1.6, 0.0]]);
const trunk = (p: THREE.Vector3) => { const z = middle(p.y); return new V(p.x * wide(p.y), p.y, z + (p.z - z) * deep(p.y)); };

interface Limb { from: THREE.Vector3; dir: THREE.Vector3; to: THREE.Vector3; dir2: THREE.Vector3; thin: number }
function femaleShape() {
  const moved = joints.map((j) => trunk(j.at));
  const limbs = new Map<number, Limb>();
  for (const k of ['L', 'R']) {
    const s = k === 'L' ? 1 : -1, id = (n: string) => J.get(n + k)!;
    const at = (n: string) => joints[id(n)].at, set = (n: string, v: THREE.Vector3) => { moved[id(n)] = v; return v; };
    const shift = (from: string, to: string, scale: number, dx = 0) => set(to, moved[id(from)].clone().add(at(to).clone().sub(at(from)).multiplyScalar(scale)).add(new V(dx * s, 0, 0)));
    shift('arm', 'forearm', 0.97); moved[id('twist')] = moved[id('forearm')].clone(); shift('forearm', 'hand', 0.96, 0.006); shift('hand', 'fingers', 0.93);
    set('shin', new V(at('shin').x * 0.94, at('shin').y, at('shin').z)); set('foot', new V(at('foot').x * 0.95, at('foot').y, at('foot').z)); shift('foot', 'toes', 0.93); moved[id('toes')].y = at('toes').y;
    const limb = (n: string, end: string, thin: number) => limbs.set(id(n), { from: at(n), dir: at(end).clone().sub(at(n)), to: moved[id(n)], dir2: moved[id(end)].clone().sub(moved[id(n)]), thin });
    limb('arm', 'forearm', 0.84); limb('forearm', 'hand', 0.86); limb('twist', 'hand', 0.86); limb('hand', 'fingers', 0.9); limb('thigh', 'shin', 0.95); limb('shin', 'foot', 0.91);
    limbs.set(id('fingers'), { ...limbs.get(id('hand'))!, from: at('fingers'), to: moved[id('fingers')] });
  }
  const move = (p: THREE.Vector3, joint: number): THREE.Vector3 => {
    const name = joints[joint].name;
    if (/^(foot|toes)/.test(name)) { const i = J.get(`foot${name.slice(-1)}`)!, a = joints[i].at, b = moved[i]; return new V(b.x + (p.x - a.x) * 0.9, p.y, b.z + (p.z - a.z) * 0.93); }
    const l = limbs.get(joint);
    if (!l) return trunk(p);
    const rel = p.clone().sub(l.from), t = rel.dot(l.dir) / l.dir.lengthSq();
    return l.to.clone().addScaledVector(l.dir2, t).add(rel.addScaledVector(l.dir, -t).multiplyScalar(l.thin));
  };
  return { moved, move };
}

function unpack(scene: THREE.Object3D): BodyPart[] {
  scene.updateMatrixWorld(true);
  const parts: BodyPart[] = [];
  scene.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const src = o.geometry as THREE.BufferGeometry, n = src.attributes.position.count;
    const g = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), normal = new Float32Array(n * 3), index = new Uint16Array(n * 4), weight = new Float32Array(n * 4);
    const v = new V(), turn = new THREE.Matrix3().getNormalMatrix(o.matrixWorld);
    for (let i = 0; i < n; i++) {
      v.fromBufferAttribute(src.attributes.position, i).applyMatrix4(o.matrixWorld).toArray(pos, i * 3);
      v.fromBufferAttribute(src.attributes.normal, i).applyNormalMatrix(turn).toArray(normal, i * 3);
      let sum = 0;
      for (let c = 0; c < 4; c++) { index[i * 4 + c] = src.attributes.skinIndex.getComponent(i, c); sum += weight[i * 4 + c] = src.attributes.skinWeight.getComponent(i, c); }
      for (let c = 0; c < 4; c++) weight[i * 4 + c] /= sum || 1;
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(normal, 3));
    g.setAttribute('skinIndex', new THREE.BufferAttribute(index, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(weight, 4));
    g.setIndex(src.index);
    const id = o.name.split('__')[0];
    parts.push({ name: o.name, id, layer: muscleById.get(id)?.layer ?? 0, geometry: g });
  });
  return parts;
}

const cache = new WeakMap<THREE.Object3D, Partial<Record<Sex, BodyModel>>>();
export function bodyModel(scene: THREE.Object3D, sex: Sex): BodyModel {
  const have = cache.get(scene) ?? {};
  cache.set(scene, have);
  have.male ??= { parts: unpack(scene), joints: joints.map((j) => j.at) };
  if (sex === 'male') return have.male;
  if (!have.female) {
    const { moved, move } = femaleShape();
    have.female = {
      joints: moved,
      parts: have.male.parts.map((part) => {
        const g = part.geometry.clone(), pos = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, p = new V(), sum = new V();
        for (let i = 0; i < pos.count; i++) {
          p.fromBufferAttribute(pos, i); sum.set(0, 0, 0);
          for (let c = 0; c < 4; c++) { const w = sw.getComponent(i, c); if (w > 0) sum.addScaledVector(move(p, si.getComponent(i, c)), w); }
          pos.setXYZ(i, sum.x, sum.y, sum.z);
        }
        g.computeVertexNormals();
        g.userData.base = part.geometry.attributes.position; // for turning a click back into a spot on the reference body
        return { ...part, geometry: g };
      }),
    };
  }
  return have.female;
}

/** The same spot on the reference (male) body, which is what the muscle positions were measured on. */
export function referencePoint(e: { point: THREE.Vector3; face?: { a: number; b: number; c: number } | null; object: THREE.Object3D }): [number, number, number] {
  const g = (e.object as THREE.Mesh).geometry, base = g.userData.base as THREE.BufferAttribute | undefined;
  if (!base || !e.face) return e.point.toArray();
  const { a, b, c } = e.face, at = (attr: THREE.BufferAttribute, i: number) => new V().fromBufferAttribute(attr, i);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const w = THREE.Triangle.getBarycoord(e.point, at(pos, a), at(pos, b), at(pos, c), new V());
  if (!w) return e.point.toArray();
  return at(base, a).multiplyScalar(w.x).addScaledVector(at(base, b), w.y).addScaledVector(at(base, c), w.z).toArray();
}

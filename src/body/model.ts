// Unpacks body.glb into plain parts.
import * as THREE from 'three';
import rig from '../../shared/rig.json';
import { muscleById } from '../../shared/muscles';

export const joints = rig.map((j) => ({ ...j, at: new THREE.Vector3(...(j.at as [number, number, number])), up: rig.findIndex((p) => p.name === j.parent) }));
export const J = new Map(joints.map((j, i) => [j.name, i]));
/** `id` is the muscle, or 'skeleton' or 'tissue'. Layer 0 is not a muscle. */
export interface BodyPart { name: string; id: string; layer: number; geometry: THREE.BufferGeometry }
export interface BodyModel { parts: BodyPart[]; joints: THREE.Vector3[] }

const V = THREE.Vector3;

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

const cache = new WeakMap<THREE.Object3D, BodyModel>();
export function bodyModel(scene: THREE.Object3D): BodyModel {
  let model = cache.get(scene);
  if (!model) cache.set(scene, model = { parts: unpack(scene), joints: joints.map((j) => j.at) });
  return model;
}

// Converts the Z-Anatomy FBX files into a small GLB plus sampled surface points.
// Run: npm run model   (needs assets-src/z-anatomy/*.fbx)
import fs from 'node:fs';
import * as THREE from 'three';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { MeshSurfaceSampler } from 'three/examples/jsm/math/MeshSurfaceSampler.js';
import { Document, NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { meshopt } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
import { muscles } from '../shared/muscles';
import { breast, makeRig } from './rig';

const g = globalThis as any;
g.window ??= g;
g.document ??= { createElementNS: () => ({ addEventListener() {}, removeEventListener() {} }) };

const SRC = 'assets-src/z-anatomy';
function load(file: string) {
  const b = fs.readFileSync(`${SRC}/${file}`);
  const root = new FBXLoader().parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer, '');
  root.updateMatrixWorld(true);
  const out: { name: string; geo: THREE.BufferGeometry }[] = [];
  root.traverse((o: any) => {
    if (!o.isMesh || !o.geometry.attributes.position?.count) return;
    const geo = new THREE.BufferGeometry();
    const src = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry;
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(src.attributes.position.array), 3));
    geo.applyMatrix4(o.matrixWorld);
    if (o.matrixWorld.determinant() < 0) {
      const p = geo.attributes.position.array; // mirrored mesh: restore winding
      for (let i = 0; i < p.length; i += 9) for (let k = 0; k < 3; k++) [p[i + 3 + k], p[i + 6 + k]] = [p[i + 6 + k], p[i + 3 + k]];
    }
    geo.scale(0.01, 0.01, 0.01); // cm to m
    out.push({ name: o.name, geo });
  });
  return out;
}

function simplify(geos: THREE.BufferGeometry[], ratio: number, minTris: number, error: number) {
  const geo = mergeVertices(mergeGeometries(geos), 1e-5);
  const pos = geo.attributes.position.array as Float32Array;
  const idx = new Uint32Array(geo.index!.array);
  const target = Math.min(idx.length, Math.max(minTris, Math.floor((idx.length / 3) * ratio)) * 3);
  const [simple] = MeshoptSimplifier.simplify(idx, pos, 3, target, error, []);
  const slim = new THREE.BufferGeometry();
  slim.setAttribute('position', geo.attributes.position);
  slim.setIndex(new THREE.BufferAttribute(simple, 1));
  const compact = mergeVertices(slim.toNonIndexed(), 1e-6);
  compact.computeVertexNormals();
  return compact;
}

await Promise.all([MeshoptSimplifier.ready, MeshoptEncoder.ready]);
const doc = new Document();
const buffer = doc.createBuffer();
const scene = doc.createScene('body');
let tris = 0;
function add(name: string, geo: THREE.BufferGeometry, skin: { joints: Uint8Array; weights: Float32Array }) {
  tris += geo.index!.count / 3;
  const acc = (type: 'VEC3' | 'VEC4' | 'SCALAR', array: any) => doc.createAccessor().setType(type).setArray(array).setBuffer(buffer);
  const prim = doc.createPrimitive()
    .setAttribute('POSITION', acc('VEC3', new Float32Array(geo.attributes.position.array)))
    .setAttribute('NORMAL', acc('VEC3', new Float32Array(geo.attributes.normal.array)))
    .setAttribute('JOINTS_0', acc('VEC4', skin.joints))
    .setAttribute('WEIGHTS_0', acc('VEC4', skin.weights))
    .setIndices(acc('SCALAR', new Uint32Array(geo.index!.array)));
  scene.addChild(doc.createNode(name).setMesh(doc.createMesh(name).addPrimitive(prim)));
}

const owner = new Map<string, string>();
for (const mu of muscles) for (const n of mu.meshes) {
  if (owner.has(n)) throw new Error(`${n} is claimed twice`);
  owner.set(n, mu.id);
}
const groups = new Map<string, THREE.BufferGeometry[]>();
const used = new Set<string>();
const skipped: string[] = [];
const tissue: THREE.BufferGeometry[] = [];
const bases = new Set<string>();
for (const { name, geo } of load('MuscularSystem100.fbx')) {
  let base = name, side = 'mid';
  if (!owner.has(name) && /[lr]$/.test(name)) { base = name.slice(0, -1); side = name.endsWith('l') ? 'left' : 'right'; }
  bases.add(base.replace(/[()]/g, ''));
  if (/^(Epicranial_aponeurosis|Linea_alba|Inguinal_ligament|Medial_patellar_retinaculum|Lateral_patellar_retinaculum)$/.test(base)) { tissue.push(geo); continue; }
  const id = owner.get(base);
  if (!id) { skipped.push(base); continue; }
  if (side === 'mid' && base !== 'Diaphragm' && base !== 'Transverse_arytenoid_muscle') {
    geo.computeBoundingBox(); // one mesh lost its suffix in the source file
    side = geo.boundingBox!.getCenter(new THREE.Vector3()).x > 0 ? 'left' : 'right';
  }
  if (base === 'Transverse_arytenoid_muscle') side = 'left';
  used.add(base);
  const key = `${id}__${side}`;
  groups.set(key, [...(groups.get(key) ?? []), geo]);
}
const missing = [...owner.keys()].filter((n) => !used.has(n));
if (missing.length) throw new Error(`Not in the FBX: ${missing.join(', ')}`);

// The side abdominal muscles continue across the belly as a thin tendon sheet in front of the
// rectus abdominis. Left in, it hides the abs and takes their clicks, so cut it along a smooth line
// just inside the outer edge of the abs. Parts of the sheet that run behind the abs stay.
const ROW = 0.005, INSET = 0.004;
const absGeos = ['left', 'right'].flatMap((side) => groups.get(`rectus-abdominis__${side}`)!);
const edge: number[] = []; // outermost |x| of the abs, per 5 mm of height
const zs = new Map<string, [number, number]>(); // back and front z of the abs, per 1 cm square
const square = (x: number, y: number) => `${Math.round(Math.abs(x) * 100)},${Math.round(y * 100)}`;
for (const geo of absGeos) {
  const p = geo.attributes.position.array;
  for (let i = 0; i < p.length; i += 3) {
    const r = Math.round(p[i + 1] / ROW);
    edge[r] = Math.max(edge[r] ?? 0, Math.abs(p[i]));
    const k = square(p[i], p[i + 1]), z = zs.get(k) ?? [Infinity, -Infinity];
    zs.set(k, [Math.min(z[0], p[i + 2]), Math.max(z[1], p[i + 2])]);
  }
}
const smooth = edge.map((_, r) => {
  const near = edge.slice(Math.max(0, r - 5), r + 6).filter((v) => v !== undefined);
  return near.reduce((sum, v) => sum + v, 0) / near.length;
});
const outside = (x: number, y: number) => { // > 0 is beyond the cut line, so it is kept
  const r = y / ROW, lo = Math.floor(r);
  const e0 = smooth[lo], e1 = smooth[lo + 1];
  return e0 === undefined || e1 === undefined ? 1 : Math.abs(x) - (e0 + (e1 - e0) * (r - lo) - INSET);
};
for (const id of ['external-oblique', 'internal-oblique', 'transversus-abdominis']) for (const side of ['left', 'right']) {
  const key = `${id}__${side}`;
  groups.set(key, groups.get(key)!.map((geo) => {
    const p = geo.attributes.position.array, keep: number[] = [];
    for (let i = 0; i < p.length; i += 9) {
      const tri = [0, 3, 6].map((o) => [p[i + o], p[i + o + 1], p[i + o + 2]]);
      const mid = [0, 1, 2].map((k) => (tri[0][k] + tri[1][k] + tri[2][k]) / 3);
      const z = zs.get(square(mid[0], mid[1]));
      const f = tri.map((v) => outside(v[0], v[1]));
      if ((z && mid[2] < (z[0] + z[1]) / 2) || f.every((v) => v >= 0)) { keep.push(...tri.flat()); continue; }
      // Clip the triangle at the line, so the edge is smooth instead of following the mesh.
      const poly: number[][] = [];
      for (let k = 0; k < 3; k++) {
        const n = (k + 1) % 3;
        if (f[k] >= 0) poly.push(tri[k]);
        if (f[k] >= 0 !== f[n] >= 0) { const t = f[k] / (f[k] - f[n]); poly.push(tri[k].map((v, c) => v + (tri[n][c] - v) * t)); }
      }
      for (let k = 1; k + 1 < poly.length; k++) keep.push(...poly[0], ...poly[k], ...poly[k + 1]);
    }
    return new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(keep), 3));
  }));
}

// Skeleton: drop text-label anchors (…j / …i), and muscle attachment patches.
const bones = load('SkeletalSystem100.fbx').filter(({ name, geo }) => {
  if (/[ji]$/.test(name) || geo.attributes.position.count / 3 < 60) return false;
  const attach = name.match(/^(.*?)[eo]\d*[lr]?$/);
  if (attach && [...bases].some((b) => b === attach[1] || b.replace(/_muscles?$/, '') === attach[1])) return false;
  return !/muscle|Incus|Malleus|Stapes/.test(name);
});
const rig = makeRig(bones);

const points: Record<string, number[][]> = {};
let seed = 1;
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646; // repeatable builds
for (const [key, geos] of [...groups].sort(([a], [b]) => a.localeCompare(b))) {
  const geo = simplify(geos, 0.22, 700, 0.004);
  const [id, side] = key.split('__');
  add(key, geo, rig.muscle(id, side, geo));
  const sampler = (new MeshSurfaceSampler(new THREE.Mesh(geo)) as any).setRandomGenerator(rand).build();
  const v = new THREE.Vector3();
  points[key] = Array.from({ length: 140 }, () => { sampler.sample(v); return v.toArray().map((n) => +n.toFixed(3)); });
}
const bands = simplify(tissue, 0.2, 1500, 0.004);
add('tissue', bands, rig.tissue(bands));
const chest = ['pectoralis-major', 'serratus-anterior', 'external-oblique', 'rectus-abdominis', 'intercostals'].flatMap((id) => [`${id}__left`, `${id}__right`]).flatMap((k) => groups.get(k)!);
for (const [side, s] of [['left', 1], ['right', -1]] as const) { const geo = breast(s, chest); add(`breast__${side}`, geo, rig.muscle('breast', side, geo)); }

const frame = simplify(bones.map((b) => b.geo), 0.14, 20000, 0.002);
add('skeleton', frame, rig.skeleton(frame));

await doc.transform(meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
fs.mkdirSync('public/models', { recursive: true });
await io.write('public/models/body.glb', doc);
fs.writeFileSync('shared/surface-points.json', JSON.stringify(points));
fs.writeFileSync('shared/rig.json', `${JSON.stringify(rig.joints)}\n`);
console.log(`${groups.size} muscle meshes, ${bones.length} bones, ${Math.round(tris)} triangles, ${(fs.statSync('public/models/body.glb').size / 1e6).toFixed(1)} MB`);
console.log('Left out:', [...new Set(skipped)].filter((s) => !/bursa|sheath|fascia|retinac|septum|Cross_Section|aponeurosis|ligament/i.test(s)).join(', '));
if (process.argv.includes('--bones')) for (const [k, v] of Object.entries(rig.report())) console.log(k, v.length, v.join(' '));

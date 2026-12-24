// Plays an animated stretch on the same body model.
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { bodyModel, joints, type BodyPart } from '../body/model';
import { paced, type Move } from '../body/moves';
import { blend, mirror, solve, type Solved } from '../body/pose';
import { scenery } from '../body/props';
import type { Sex } from '../sex';

type Turn = 'left' | 'right' | 'both';
export interface Playing { move: Move; on: boolean; onStep: (step: number, side: Turn) => void }
interface Beat { from: Solved; to: Solved; start: number; move: number; stay: number; step: number; side: Turn }
const SWING = 1.6; // seconds the camera takes to cross over when the sides change
const ease = (t: number) => t * t * t * (t * (6 * t - 15) + 10);

export default function Mover({ scene, sex, movement: { move, on, onStep }, paint }: { scene: THREE.Object3D; sex: Sex; movement: Playing; paint: (part: BodyPart, side?: string) => THREE.Material | null }) {
  const invalidate = useThree((s) => s.invalidate);
  const model = useMemo(() => bodyModel(scene, sex), [scene, sex]);
  const { beats, length } = useMemo(() => {
    const list: Beat[] = [];
    const rest = model.joints, frames = paced(move.frames), right = frames.map((f) => solve(rest, f.pose)), left = frames.map((f) => solve(rest, mirror(f.pose)));
    let t = 0;
    const turns: [Turn, Solved[], Solved[]][] = move.both ? [['both', right, right]] : [['right', right, left], ['left', left, right]];
    for (const [side, poses, before] of turns) frames.forEach((f, i) => {
      list.push({ from: i ? poses[i - 1] : before[before.length - 1], to: poses[i], start: t, move: f.move, stay: f.stay, step: f.step, side });
      t += f.move + f.stay;
    });
    return { beats: list, length: t };
  }, [model, move]);

  const { group, bones, skeleton, meshes } = useMemo(() => {
    const g = new THREE.Group(), b = joints.map(() => new THREE.Bone());
    g.add(...b);
    const s = new THREE.Skeleton(b, model.joints.map((p) => new THREE.Matrix4().makeTranslation(-p.x, -p.y, -p.z)));
    const m = model.parts.map((part) => {
      const mesh = new THREE.SkinnedMesh(part.geometry);
      mesh.name = part.name; mesh.frustumCulled = false; mesh.raycast = () => {}; mesh.bind(s, new THREE.Matrix4());
      g.add(mesh);
      return { mesh, part };
    });
    return { group: g, bones: b, skeleton: s, meshes: m };
  }, [model]);
  useEffect(() => () => skeleton.dispose(), [skeleton]);

  const around = useMemo(() => scenery(move.things), [move]);
  useEffect(() => () => around.dispose(), [around]);

  const time = useRef(0);
  const last = useRef('');
  const camera = useThree((s) => s.camera), controls = useThree((s) => s.controls) as unknown as { target: THREE.Vector3; update: () => void } | null;
  const swing = useRef({ side: '', angle: 0, t: SWING });
  /** Takes the camera to the mirrored spot, so the other side is seen as well as the first one was. */
  const follow = (side: Turn, dt: number) => {
    const s = swing.current;
    if (s.side && s.side !== side && controls) {
      const a = Math.atan2(camera.position.x - controls.target.x, camera.position.z - controls.target.z);
      s.angle = Math.abs(a) <= Math.PI / 2 ? -2 * a : 2 * (Math.sign(a) * Math.PI - a); s.t = 0;
    }
    s.side = side;
    if (s.t >= SWING || !controls) return;
    const before = ease(s.t / SWING); s.t = Math.min(SWING, s.t + dt);
    camera.position.sub(controls.target).applyAxisAngle(THREE.Object3D.DEFAULT_UP, s.angle * (ease(s.t / SWING) - before)).add(controls.target);
    controls.update();
  };
  const show = (dt = 0) => {
    const t = time.current % length, b = beats.findLast((x) => x.start <= t)!, into = t - b.start;
    const held = into - b.move, breath = b.stay > 3 && held > 0 ? Math.sin((held / b.stay) * Math.PI * 4) * 0.7 : 0;
    const s = blend(model.joints, b.from, b.to, b.move ? ease(Math.min(1, into / b.move)) : 1, breath);
    bones.forEach((bone, i) => { bone.position.copy(s.p[i]); bone.quaternion.copy(s.q[i]); });
    for (const { mesh, part } of meshes) { const m = paint(part, b.side === 'both' ? undefined : b.side); mesh.visible = Boolean(m); if (m) mesh.material = m; }
    around.face(b.side); follow(b.side, dt);
    const key = `${b.step}${b.side}`;
    if (key !== last.current) { last.current = key; onStep(b.step, b.side); }
  };
  useFrame((_, dt) => { if (on) time.current += Math.min(dt, 0.05); show(on ? Math.min(dt, 0.05) : 0); if (on) invalidate(); });
  useEffect(() => invalidate(), [on, paint, meshes, invalidate]);

  return (
    <>
      <primitive object={group} />
      <primitive object={around.group} />
    </>
  );
}

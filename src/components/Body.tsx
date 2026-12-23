import { Bvh, OrbitControls, useGLTF } from '@react-three/drei';
import { Canvas, useThree, type ThreeEvent } from '@react-three/fiber';
import { memo, Suspense, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import * as THREE from 'three';
import { muscleById, type Side } from '../../shared/muscles';
import { parseKey, type Origin } from '../../shared/spatial';

const MODEL = `${import.meta.env.BASE_URL}models/body.glb`;
useGLTF.preload(MODEL, false);

const std = (color: string, roughness = 0.62) => new THREE.MeshStandardMaterial({ color, roughness });
const mats = {
  1: std('#bf7565'), 2: std('#ab5f54'), 3: std('#944d47'),
  bone: std('#ebe5d6', 0.8), tissue: std('#dcd3c4', 0.7), quiet: std('#c9c3bb', 0.85),
};
const glow = new Map<string, THREE.Material>();
const glowMat = (c: string) => {
  if (!glow.has(c)) glow.set(c, new THREE.MeshStandardMaterial({ color: c, roughness: 0.5, emissive: c, emissiveIntensity: 0.28 }));
  return glow.get(c)!;
};

const Part = memo(function Part({ geometry, matrix, material, name }: { geometry: THREE.BufferGeometry; matrix: THREE.Matrix4; material: THREE.Material; name: string }) {
  return <mesh name={name} geometry={geometry} material={material} matrix={matrix} matrixAutoUpdate={false} />;
});

export interface Hit { key: string; origin: Origin; touch: boolean }
interface ModelProps {
  depth: number;                       // hide muscles above this layer
  colors: Record<string, string>;      // highlighted muscles
  quiet?: boolean;                     // fade everything that is not highlighted
  onHover?: (key: string | null) => void;
  onPick?: (hit: Hit) => void;
}

function Model({ depth, colors, quiet, onHover, onPick }: ModelProps) {
  const { scene } = useGLTF(MODEL, false);
  const camera = useThree((s) => s.camera);
  const invalidate = useThree((s) => s.invalidate);
  const down = useRef(false);
  const touch = useRef(false); // from the press, because not every browser says what kind of pointer made a click
  const parts = useMemo(() => {
    scene.updateMatrixWorld(true);
    const out: { name: string; geometry: THREE.BufferGeometry; matrix: THREE.Matrix4; layer: number }[] = [];
    scene.traverse((o) => {
      if (o instanceof THREE.Mesh) out.push({ name: o.name, geometry: o.geometry, matrix: o.matrixWorld.clone(), layer: muscleById.get(parseKey(o.name).id)?.layer ?? 0 });
    });
    return out;
  }, [scene]);
  useEffect(() => invalidate(), [colors, depth, invalidate]);
  useEffect(() => {
    const up = () => { down.current = false; };
    window.addEventListener('pointerup', up);
    return () => window.removeEventListener('pointerup', up);
  }, []);

  const hoverKey = (e: ThreeEvent<PointerEvent | MouseEvent>) => (e.object.name.includes('__') ? e.object.name : null);
  const interactive = onPick && {
    onPointerDown: (e: ThreeEvent<PointerEvent>) => { down.current = true; touch.current = e.pointerType === 'touch'; },
    onPointerMove: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      if (!down.current && e.pointerType !== 'touch') onHover?.(hoverKey(e));
    },
    onPointerOut: () => { if (!down.current) onHover?.(null); },
    onClick: (e: ThreeEvent<MouseEvent>) => {
      e.stopPropagation();
      const key = hoverKey(e);
      if (!key || e.delta > 5) return; // a drag is a rotation, not a choice
      const { id, side } = parseKey(key);
      onPick({ key, touch: touch.current, origin: { muscle: id, side: side as Side, azimuth: Math.atan2(camera.position.x - e.point.x, camera.position.z - e.point.z), point: e.point.toArray() as [number, number, number] } });
    },
  };

  return (
    <Bvh firstHitOnly>
      <group {...interactive}>
        {parts.map((p) => {
          const color = colors[p.name];
          if (!color && p.layer && p.layer < depth) return null;
          if (p.name === 'tissue' && depth > 1) return null;
          const base = p.name === 'skeleton' ? mats.bone : p.name === 'tissue' ? mats.tissue : quiet ? mats.quiet : mats[p.layer as 1 | 2 | 3];
          return <Part key={p.name} name={p.name} geometry={p.geometry} matrix={p.matrix} material={color ? glowMat(color) : base} />;
        })}
      </group>
    </Bvh>
  );
}

export interface Pose { target: [number, number, number]; azimuth: number; distance: number }
function Rig({ pose, wide }: { pose: Pose; wide: boolean }) {
  const controls = useRef<any>(null);
  const camera = useThree((s) => s.camera);
  const invalidate = useThree((s) => s.invalidate);
  const [x, y, z] = pose.target;
  useEffect(() => {
    camera.position.set(x + Math.sin(pose.azimuth) * pose.distance, y + 0.04 * pose.distance, z + Math.cos(pose.azimuth) * pose.distance);
    controls.current?.target.set(x, y, z);
    controls.current?.update();
    invalidate();
  }, [camera, invalidate, x, y, z, pose]);
  return <OrbitControls ref={controls} makeDefault enableDamping dampingFactor={0.12} minDistance={0.25} maxDistance={wide ? 5 : 3} zoomToCursor={wide} enablePan={wide} rotateSpeed={0.8} />;
}

function HeadLamp() {
  const camera = useThree((s) => s.camera);
  const scene = useThree((s) => s.scene);
  useEffect(() => {
    const lamp = new THREE.DirectionalLight('#fff6ea', 2.1);
    lamp.position.set(-0.7, 1.1, 0.6);
    lamp.target.position.set(0, 0, -2);
    camera.add(lamp, lamp.target);
    scene.add(camera);
    return () => { camera.remove(lamp, lamp.target); lamp.dispose(); };
  }, [camera, scene]);
  return <hemisphereLight args={['#ffffff', '#8d9a9c', 1.5]} />;
}

function webgl() {
  try { return Boolean(document.createElement('canvas').getContext('webgl2')); } catch { return false; }
}
function Ready({ onReady }: { onReady: () => void }) { useEffect(onReady, [onReady]); return null; }

export default function Body({ pose, wide = false, label, fallback, ...model }: ModelProps & { pose: Pose; wide?: boolean; label: string; fallback?: ReactNode }) {
  const [ok] = useState(webgl);
  const [ready, setReady] = useState(false);
  const done = useCallback(() => setReady(true), []);
  if (!ok) return <p className="stage-note">{fallback ?? 'This browser cannot show 3D graphics. Use the search box to find a muscle.'}</p>;
  return (
    <div className="stage" role="img" aria-label={label} style={{ cursor: model.onPick && Object.keys(model.colors).length ? 'pointer' : 'grab' }}>
      <Canvas frameloop="demand" dpr={[1, 2]} camera={{ fov: 32, near: 0.05, far: 20 }} onPointerMissed={() => model.onHover?.(null)}>
        <HeadLamp />
        <Suspense fallback={null}><Model {...model} /><Ready onReady={done} /></Suspense>
        <Rig pose={pose} wide={wide} />
      </Canvas>
      {!ready && <p className="stage-note" role="status">Loading the body…</p>}
    </div>
  );
}

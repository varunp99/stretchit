// The things a stretch is done with: floor, mat, wall, chair, door frame.
import * as THREE from 'three';
import type { V3 } from './pose';

export interface Box { at: V3; size: V3; look: 'wall' | 'wood' | 'mat' }
const looks = {
  floor: new THREE.MeshStandardMaterial({ color: '#c6d1cf', roughness: 1 }),
  wall: new THREE.MeshStandardMaterial({ color: '#eef2f1', roughness: 1, transparent: true, opacity: 0.6 }),
  wood: new THREE.MeshStandardMaterial({ color: '#d9c7a8', roughness: 0.9, transparent: true, opacity: 0.8 }),
  mat: new THREE.MeshStandardMaterial({ color: '#9fb3b0', roughness: 1 }),
};

export const mat: Box[] = [{ at: [0, 0.002, -0.05], size: [0.66, 0.012, 1.86], look: 'mat' }];
/** `at` is the surface the hand rests on. */
export const sideWall = (at: number, z = 0.1): Box[] => [{ at: [at + 0.02 * Math.sign(at), 0.85, z], size: [0.03, 1.7, 0.5], look: 'wall' }];
export const frontWall = (at: number): Box[] => [{ at: [0, 0.85, at + 0.02], size: [1.0, 1.7, 0.03], look: 'wall' }];
/** An open doorway in front of the body, `half` from the middle to each post. */
export const doorway = (half: number, z: number): Box[] => [
  { at: [half + 0.05, 0.97, z], size: [0.1, 1.94, 0.12], look: 'wall' }, { at: [-half - 0.05, 0.97, z], size: [0.1, 1.94, 0.12], look: 'wall' },
  { at: [0, 1.99, z], size: [half * 2 + 0.2, 0.1, 0.12], look: 'wall' },
];
export const SEAT = 0.375;
/** The back of the chair is behind the person, or beside them on the side being stretched. */
export function chair(back: 'behind' | 'beside'): Box[] {
  const z = -0.1, half = 0.2, legs = [-1, 1].flatMap((x) => [-1, 1].map((d): Box => ({ at: [x * (half - 0.02), SEAT / 2 - 0.02, z + d * (half - 0.02)], size: [0.032, SEAT - 0.03, 0.032], look: 'wood' })));
  const rail = (y: number, h: number): Box => (back === 'behind' ? { at: [0, y, z - half], size: [half * 2, h, 0.025], look: 'wood' } : { at: [-half - 0.01, y, z], size: [0.025, h, half * 2], look: 'wood' });
  const post = (d: number): Box => (back === 'behind' ? { at: [d * (half - 0.015), 0.6, z - half], size: [0.03, 0.46, 0.03], look: 'wood' } : { at: [-half - 0.01, 0.6, z + d * (half - 0.015)], size: [0.03, 0.46, 0.03], look: 'wood' });
  return [{ at: [0, SEAT - 0.015, z], size: [half * 2, 0.03, half * 2], look: 'wood' }, ...legs, post(-1), post(1), rail(0.78, 0.1), rail(0.6, 0.05)];
}

/** Everything around the person. `face` moves one-sided things over when the sides change. */
export function scenery(boxes: Box[] = []) {
  const group = new THREE.Group(), floor = new THREE.Mesh(new THREE.CircleGeometry(0.95, 64), looks.floor);
  floor.rotation.x = -Math.PI / 2; floor.position.y = -0.002; group.add(floor);
  const made = boxes.map((b) => { const m = new THREE.Mesh(new THREE.BoxGeometry(...b.size), looks[b.look]); m.position.set(...b.at); group.add(m); return { m, x: b.at[0] }; });
  return {
    group,
    face: (side: string) => made.forEach(({ m, x }) => m.position.setX(side === 'left' ? -x : x)),
    dispose: () => group.traverse((o) => (o as THREE.Mesh).geometry?.dispose()),
  };
}

import type { Side } from '../shared/muscles';
import { defaultAzimuth, resolveSide, surfacePoint, type Origin } from '../shared/spatial';

export function muscleUrl(o: Origin) {
  const q = new URLSearchParams({ side: o.side, view: o.azimuth.toFixed(2) });
  if (o.point) q.set('at', o.point.map((n) => n.toFixed(3)).join(','));
  return `${import.meta.env.BASE_URL}muscle/${o.muscle}?${q}`;
}
export function readOrigin(id: string, q: URLSearchParams): Origin {
  const side = resolveSide(id, q.get('side'));
  const view = Number(q.get('view') ?? NaN);
  const at = q.get('at')?.split(',').map(Number);
  return {
    muscle: id, side,
    azimuth: Number.isFinite(view) && Math.abs(view) <= 7 ? view : defaultAzimuth(id, side),
    point: at?.length === 3 && at.every((n) => Number.isFinite(n) && Math.abs(n) < 2) ? (at as [number, number, number]) : undefined,
  };
}
/** Link to a muscle that was not clicked, seen from its most useful angle. */
export const plainUrl = (id: string, side: Side) => muscleUrl({ muscle: id, side, azimuth: defaultAzimuth(id, side), point: surfacePoint(id, side) });

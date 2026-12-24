import { defaultAzimuth, resolveSide, type Origin } from '../shared/spatial';

/** One address per pair of muscles. */
export const musclePath = (id: string) => `/muscle/${id}`;
/** The same address for a plain link that opens in a new tab. */
export const muscleHref = (id: string) => `${import.meta.env.BASE_URL}muscle/${id}`;

/** The spot that was clicked travels in the browser's history, so the address stays clean and Back still works. */
export function readOrigin(id: string, state: unknown): Origin {
  const s = (state ?? {}) as Partial<Origin>;
  const side = resolveSide(id, s.muscle === id ? s.side ?? null : null);
  const at = s.muscle === id ? s.point : undefined;
  return {
    muscle: id, side,
    azimuth: s.muscle === id && Number.isFinite(s.azimuth) ? s.azimuth! : defaultAzimuth(id, side),
    point: at?.length === 3 && at.every((n) => Number.isFinite(n) && Math.abs(n) < 2) ? at : undefined,
  };
}

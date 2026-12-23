// Matching by position only. Runs on the local server and, on the published site, in the browser.
import type { Match, RefineResult } from './api';
import { muscleById } from './muscles';
import { describeOffset, directionsIn, rankByDirection, type Direction, type Origin } from './spatial';

export const RED_FLAGS = /\b(numb\w*|tingl\w*|pins and needles|weakness|swollen|swelling|chest pain|severe|sudden\w*|popped|tore|torn|injur\w*|can'?t move)\b/i;

export function byLocation(o: Origin, dirs: Direction[], notice: string | null, text = ''): RefineResult {
  const layer = muscleById.get(o.muscle)!.layer;
  const matches: Match[] = rankByDirection(o, dirs).map((c) => {
    const where = describeOffset(c, layer);
    return { id: c.id, side: c.side, confidence: 'medium', reason: `${where[0].toUpperCase()}${where.slice(1)} from where you clicked.` };
  });
  return { by: 'location', matches, question: null, safety: RED_FLAGS.test(text), notice };
}

/** Answers without a server: the direction buttons, and descriptions that contain direction words. */
export function locate(o: Origin, { description = '', direction }: { description?: string; direction?: Direction }): RefineResult {
  const dirs = direction ? [direction] : directionsIn(description);
  if (!dirs.length) return { by: 'location', matches: [], question: null, safety: RED_FLAGS.test(description), notice: 'Use direction words such as left, right, higher, lower, deeper or shallower, or pick a direction above.' };
  const r = byLocation(o, dirs, null, description);
  if (!r.matches.length) r.notice = 'No nearby muscle fits that direction. Try another one, or search by name on the body map.';
  return r;
}

import { describe, expect, it } from 'vitest';
import { keepKnown, refine } from '../server/refine';
import { buildMessage, viewName } from '../server/prompt';
import { locate } from '../shared/locate';
import { muscleById, muscles } from '../shared/muscles';
import { allKeys, defaultAzimuth, directionsIn, nearby, parseKey, rankByDirection, surfacePoint } from '../shared/spatial';
import points from '../shared/surface-points.json';
import { stretchById, stretches } from '../shared/stretches';

describe('catalogue', () => {
  it('has unique ids and every muscle on the model', () => {
    expect(new Set(muscles.map((m) => m.id)).size).toBe(muscles.length);
    for (const m of muscles) expect(allKeys.some((k) => parseKey(k).id === m.id), m.id).toBe(true);
    for (const k of allKeys) expect(muscleById.has(parseKey(k).id), k).toBe(true);
  });
  it('only points at stretches and neighbours that exist', () => {
    for (const { id, status: s } of muscles) {
      if (s.kind === 'ready') expect(stretchById.has(s.stretch), id).toBe(true);
      else if (s.near) { expect(muscleById.has(s.near), id).toBe(true); expect(s.near).not.toBe(id); }
    }
    for (const s of stretches) expect(muscles.some((m) => m.status.kind === 'ready' && m.status.stretch === s.id), s.id).toBe(true);
  });
  it('leaves nothing from the obliques in front of the abs', () => {
    const near = (x: number, y: number, id: string) => (points as unknown as Record<string, number[][]>)[`${id}__right`].filter((p) => Math.hypot(p[0] - x, p[1] - y) < 0.02);
    for (const y of [1.0, 1.05, 1.1]) {
      const abs = Math.max(...near(-0.035, y, 'rectus-abdominis').map((p) => p[2]));
      for (const id of ['external-oblique', 'internal-oblique', 'transversus-abdominis']) for (const p of near(-0.035, y, id)) expect(p[2], `${id} at ${y}`).toBeLessThan(abs);
    }
  });
  it('puts the body\'s left at positive x', () => {
    for (const k of allKeys) { const { id, side } = parseKey(k); if (side !== 'mid') expect(Math.sign(surfacePoint(id, side)[0]), k).toBe(side === 'left' ? 1 : -1); }
  });
});

describe('left and right follow the screen', () => {
  const at = (azimuth: number) => nearby({ muscle: 'rectus-femoris', side: 'right', azimuth }).find((c) => c.key === 'vastus-lateralis__right')!;
  it('flips between front and back views', () => {
    expect(at(0).screenRight).toBeLessThan(0); // body's right is on the viewer's left from the front
    expect(at(Math.PI).screenRight).toBeGreaterThan(0);
    expect(at(0).bodyLeft).toBeLessThan(0); expect(at(Math.PI).bodyLeft).toBeLessThan(0); // body side never flips
  });
  it('names the view', () => { expect(viewName(0)).toBe('front'); expect(viewName(Math.PI)).toBe('back'); expect(viewName(Math.PI / 2)).toBe("body's left side"); });
});

describe('direction buttons', () => {
  const ids = (muscle: string, side: 'left' | 'right', dir: Parameters<typeof rankByDirection>[1]) => rankByDirection({ muscle, side, azimuth: defaultAzimuth(muscle, side) }, dir).map((c) => c.id);
  it('finds the next muscle over', () => {
    expect(ids('gastrocnemius', 'right', ['deeper'])).toContain('soleus');
    expect(ids('pectoralis-major', 'left', ['deeper'])).toContain('pectoralis-minor');
    expect(ids('rectus-femoris', 'right', ['left'])).toContain('vastus-lateralis');
    expect(ids('soleus', 'right', ['shallower'])).toContain('gastrocnemius');
  });
  it('never calls a surface muscle deeper', () => {
    for (const m of muscles.filter((x) => x.layer === 1)) for (const id of ids(m.id, 'right', ['deeper'])) expect(muscleById.get(id)!.layer, `${m.id} -> ${id}`).toBeGreaterThan(1);
  });
  it('reads directions from text', () => {
    expect(directionsIn("it's to the left and feels deeper")).toEqual(['left', 'deeper']);
    expect(directionsIn('not the right muscle, further up')).toEqual(['up']);
    expect(directionsIn('it aches')).toEqual([]);
  });
});

describe('refine', () => {
  const origin = { muscle: 'gastrocnemius', side: 'right' as const, azimuth: Math.PI };
  it('drops invented, repeated and extra muscles', () => {
    const x = (key: string) => ({ key, reason: '', confidence: 'high' as const });
    expect(keepKnown([x('soleus__right'), x('soleus__right'), x('made-up__left')], new Set(['soleus__right'])).map((m) => m.id)).toEqual(['soleus']);
  });
  it('still answers without a key, and flags warning signs', async () => {
    const old = process.env.ANTHROPIC_API_KEY; delete process.env.ANTHROPIC_API_KEY;
    const r = await refine(origin, 'deeper, and my foot is numb', []);
    if (old) process.env.ANTHROPIC_API_KEY = old;
    expect(r.by).toBe('location'); expect(r.safety).toBe(true); expect(r.matches.length).toBeGreaterThan(0);
  });
  it('answers in the browser on the published site', () => {
    const r = locate(origin, { description: 'deeper, and my foot is numb' });
    expect(r.matches.map((m) => m.id)).toContain('soleus'); expect(r.safety).toBe(true);
    expect(locate(origin, { direction: 'deeper' }).matches).toEqual(r.matches);
    const vague = locate(origin, { description: 'it aches' });
    expect(vague.matches).toEqual([]); expect(vague.notice).toContain('direction words');
  });
  it('sends Claude the description and nearby muscles only', () => {
    const { text, candidates } = buildMessage(origin, 'a bit lower', []);
    expect(text).toContain('a bit lower'); expect(text).toContain('soleus__right');
    expect(candidates.length).toBeLessThanOrEqual(25); expect(text).not.toContain('masseter__');
  });
});

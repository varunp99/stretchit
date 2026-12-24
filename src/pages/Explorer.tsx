import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { muscleById, muscles } from '../../shared/muscles';
import { stretchById } from '../../shared/stretches';
import Body, { type Hit, type Pose } from '../components/Body';
import SexToggle from '../components/SexToggle';
import { musclePath } from '../links';
import { useSex } from '../sex';

const views = { Front: 0, Back: Math.PI, 'Left side': Math.PI / 2, 'Right side': -Math.PI / 2 } as const;
const depths = [['Surface', 1], ['Middle', 2], ['Deep', 3]] as const;
const touchScreen = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
const HOVER = '#1d49c9';
const pose = (azimuth: number): Pose => ({ target: [0, 0.86, 0], azimuth, distance: window.innerWidth < 720 ? 4.3 : 3.6 });
// Muscles open in the same tab, so coming back should look the way it was left.
const left = { depth: 1, azimuth: 0 };
const breast = { name: 'Breast tissue', about: 'Gland, fat and connective tissue resting on the chest muscle. There is no muscle in it to stretch.', state: 'Opens the chest muscle underneath' };

function Search() {
  const [text, setText] = useState('');
  const found = useMemo(() => {
    const q = text.toLowerCase().replace(/\b(left|right|my|both)\b/g, ' ').replace(/\s+/g, ' ').trim(); // left and right share a page
    if (!q) return [];
    const score = (hay: string) => (hay.startsWith(q) ? 0 : hay.includes(` ${q}`) ? 1 : hay.includes(q) ? 2 : 9);
    return muscles
      .map((m) => ({ m, s: Math.min(score(m.name.toLowerCase()), ...m.aka.map((a) => score(a.toLowerCase()) + 0.5)) }))
      .filter((x) => x.s < 9).sort((a, b) => a.s - b.s).slice(0, 7).map((x) => x.m);
  }, [text]);
  const named = /[a-z]/i.test(text.replace(/\b(left|right|my|both)\b/gi, ''));
  return (
    <div className="search">
      <label htmlFor="q">Search by name or body part</label>
      <input id="q" type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="left inner thigh" autoComplete="off" />
      {named && (
        <ul>
          {found.map((m) => <li key={m.id}><Link to={musclePath(m.id)}>{m.name}{m.status.kind === 'ready' && <small>Stretch ready</small>}</Link></li>)}
          {!found.length && <li className="empty">Nothing matches "{text.trim()}". Try a body part, such as shin or groin.</li>}
        </ul>
      )}
    </div>
  );
}

export default function Explorer() {
  const [hover, setHover] = useState<string | null>(null);
  const [tapped, setTapped] = useState<Hit | null>(null);
  const [depth, setDepth] = useState(left.depth);
  const [cam, setCam] = useState(() => pose(left.azimuth));
  const sex = useSex();
  const go = useNavigate();
  useEffect(() => { document.title = 'stretch it: find a stretch for any muscle'; }, []);

  useEffect(() => { left.depth = depth; left.azimuth = cam.azimuth; }, [depth, cam]);
  useEffect(() => { setHover(null); setTapped(null); }, [sex]);

  const id = hover ?? tapped?.id ?? null;
  const colors = useMemo(() => (id ? { [id]: HOVER } : ({} as Record<string, string>)), [id]);
  const muscle = id ? muscleById.get(id) : undefined;
  const st = muscle?.status;
  const shown = id === 'breast' ? breast : muscle && st && {
    name: muscle.name, about: muscle.about,
    state: st.kind === 'ready' ? stretchById.get(st.stretch)!.name : st.kind === 'planned' ? 'Stretch not written yet' : 'No direct stretch',
  };

  const open = (hit: Hit) => {
    left.azimuth = hit.origin.azimuth;
    if (hit.id === 'breast') void go(musclePath('pectoralis-major'), { state: { ...hit.origin, muscle: 'pectoralis-major' } });
    else void go(musclePath(hit.id), { state: hit.origin });
  };
  const pick = (hit: Hit) => {
    // A finger cannot hover, so the first tap highlights the muscle and a second tap on it opens it.
    if (hit.touch && hit.id !== tapped?.id) { setTapped(hit); return; }
    open(hit);
  };

  return (
    <main className="explorer">
      <Body wide sex={sex} pose={cam} depth={depth} colors={colors} onHover={setHover} onPick={pick} label="Rotatable 3D model of the muscles of the human body" />
      <div className="panel left">
      <section className="readout" aria-live="polite">
        {shown ? (
          <>
            <h2>{shown.name}</h2>
            <p>{shown.about}</p>
            <p className="state">{shown.state}</p>
            {tapped && !hover && <button className="button" type="button" onClick={() => open(tapped)}>Open this muscle</button>}
          </>
        ) : (
          <><h2 className="idle">No muscle selected</h2><p>{touchScreen ? 'Drag to rotate and pinch to zoom. Tap a muscle to highlight it, then tap it again to open its stretch.' : 'Drag to rotate, scroll or pinch to zoom, and choose a muscle to open its stretch.'}</p></>
        )}
      </section>
      <Search />
      </div>
      <div className="panel right">
      <div className="controls">
        <fieldset>
          <legend>Turn to</legend>
          {Object.entries(views).map(([n, a]) => <button key={n} type="button" onClick={() => setCam(pose(a))}>{n}</button>)}
        </fieldset>
        <fieldset>
          <legend>Muscle depth</legend>
          {depths.map(([n, d]) => <button key={n} type="button" aria-pressed={depth === d} onClick={() => { setDepth(d); setHover(null); setTapped(null); }}>{n}</button>)}
        </fieldset>
        <SexToggle />
      </div>
      <header className="mast"><Link to="/about">about</Link><h1>stretch it.</h1></header>
      </div>
    </main>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { muscleById, muscles, sideLabel, type Side } from '../../shared/muscles';
import { stretchById } from '../../shared/stretches';
import { parseKey, resolveSide } from '../../shared/spatial';
import Body, { type Hit, type Pose } from '../components/Body';
import { muscleUrl, plainUrl } from '../links';

const views = { Front: 0, Back: Math.PI, 'Left side': Math.PI / 2, 'Right side': -Math.PI / 2 } as const;
const depths = [['Surface', 1], ['Middle', 2], ['Deep', 3]] as const;
const touchScreen = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
const HOVER = '#1d49c9';
const pose = (azimuth: number): Pose => ({ target: [0, 0.86, 0], azimuth, distance: window.innerWidth < 720 ? 4.3 : 3.6 });

function Search() {
  const [text, setText] = useState('');
  const found = useMemo(() => {
    const q = text.trim().toLowerCase();
    if (!q) return [];
    const score = (hay: string) => (hay.startsWith(q) ? 0 : hay.includes(` ${q}`) ? 1 : hay.includes(q) ? 2 : 9);
    return muscles
      .map((m) => ({ m, s: Math.min(score(m.name.toLowerCase()), ...m.aka.map((a) => score(a.toLowerCase()) + 0.5)) }))
      .filter((x) => x.s < 9).sort((a, b) => a.s - b.s).slice(0, 7).map((x) => x.m);
  }, [text]);
  return (
    <div className="search">
      <label htmlFor="q">Search by name or body part</label>
      <input id="q" type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Lower back..." autoComplete="off" />
      {text.trim() && (
        <ul>
          {found.map((m) => <li key={m.id}><a href={plainUrl(m.id, resolveSide(m.id, 'right'))} target="_blank" rel="noopener">{m.name}{m.status.kind === 'ready' && <small>Stretch ready</small>}</a></li>)}
          {!found.length && <li className="empty">Nothing matches "{text.trim()}". Try a body part, such as shin or groin.</li>}
        </ul>
      )}
    </div>
  );
}

export default function Explorer() {
  const [hover, setHover] = useState<string | null>(null);
  const [tapped, setTapped] = useState<Hit | null>(null);
  const [depth, setDepth] = useState(1);
  const [cam, setCam] = useState(() => pose(0));
  useEffect(() => { document.title = 'stretch it: find a stretch for any muscle'; }, []);

  const key = hover ?? tapped?.key ?? null;
  const colors = useMemo(() => (key ? { [key]: HOVER } : ({} as Record<string, string>)), [key]);
  const shown = key ? parseKey(key) : null;
  const muscle = shown && muscleById.get(shown.id);
  const st = muscle?.status;

  const pick = (hit: Hit) => {
    // A finger cannot hover, so the first tap highlights the muscle and a second tap on it opens it.
    if (hit.touch && hit.key !== tapped?.key) { setTapped(hit); return; }
    window.open(muscleUrl(hit.origin), '_blank', 'noopener');
  };

  return (
    <main className="explorer">
      <Body wide pose={cam} depth={depth} colors={colors} onHover={setHover} onPick={pick} label="Rotatable 3D model of the muscles of the human body" />
      <div className="panel left">
      <section className="readout" aria-live="polite">
        {muscle && st ? (
          <>
            <p className="side">{sideLabel[shown.side as Side] || 'Centre'}</p>
            <h2>{muscle.name}</h2>
            <p>{muscle.about}</p>
            <p className="state">{st.kind === 'ready' ? stretchById.get(st.stretch)!.name : st.kind === 'planned' ? 'Stretch not written yet' : 'No direct stretch'}</p>
            {tapped && !hover && <a className="button" href={muscleUrl(tapped.origin)} target="_blank" rel="noopener">Open this muscle</a>}
          </>
        ) : (
          <><h2 className="idle">No muscle selected</h2><p>{touchScreen ? 'Drag to rotate and pinch to zoom. Tap a muscle to highlight it, then tap it again to open its stretch in a new tab.' : 'Drag to rotate, scroll or pinch to zoom, and choose a muscle to open its stretch in a new tab.'}</p></>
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
      </div>
      <header className="mast"><Link to="/about">about</Link><h1>stretch it.</h1></header>
      </div>
    </main>
  );
}

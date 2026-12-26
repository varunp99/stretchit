import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { femaleNote, type Note } from '../../shared/female';
import { muscleById, type Muscle } from '../../shared/muscles';
import { centroid } from '../../shared/spatial';
import { repeats, stretchById, type Source, type Stretch } from '../../shared/stretches';
import { moves } from '../body/moves';
import Body, { type Pose } from '../components/Body';
import Refine, { matchColors } from '../components/Refine';
import { musclePath, readOrigin } from '../links';

const BEFORE = '#5b6b6e'; // the first muscle, once other suggestions are lit up

export default function MusclePage() {
  const { id = '' } = useParams();
  const muscle = muscleById.get(id);
  if (!muscle) return <main className="lost"><h1>That muscle is not in the list</h1><Link to="/">Go to the body map</Link></main>;
  return <Page key={id} muscle={muscle} />;
}

function Page({ muscle }: { muscle: Muscle }) {
  const { state } = useLocation();
  const origin = useMemo(() => readOrigin(muscle.id, state), [muscle.id, state]);
  const [found, setFound] = useState<string[]>([]);
  const [asking, setAsking] = useState(false); // "Not the right muscle?" is open
  const [playing, setPlaying] = useState(true);
  const [at, setAt] = useState<{ step: number; side: string } | null>(null);
  useEffect(() => { window.scrollTo(0, 0); document.title = `${muscle.name} stretch | stretch it`; }, [muscle.name]);

  const st = muscle.status;
  const stretch = st.kind === 'ready' ? stretchById.get(st.stretch)! : undefined;
  const move = stretch && moves[stretch.id];
  const times = stretch && repeats(stretch);
  // Suggestions light up on the body while the box is open. The stretch itself carries on, or stays paused.
  const matches = useMemo(() => (asking ? found : []), [asking, found]);
  const near = st.kind === 'ready' ? undefined : muscleById.get(st.near ?? '');
  const note = femaleNote(muscle.id, stretch?.id);

  const pose = useMemo<Pose>(() => {
    if (move) return { ...move.view, azimuth: move.from?.[muscle.id] ?? move.view.azimuth };
    // Centred on the body, and far enough back to show the left and the right one.
    const c = centroid(muscle.id, origin.side), p = origin.point ?? c;
    const apart = (Math.abs(c[0]) + 0.08) * Math.abs(Math.cos(origin.azimuth));
    return { target: [0, (c[1] + p[1]) / 2, (c[2] + p[2]) / 2], azimuth: origin.azimuth, distance: Math.max(1.25, apart / 0.2) };
  }, [muscle.id, origin, move]);
  const colors = useMemo<Record<string, string>>(() => (matches.length
    ? { [muscle.id]: BEFORE, ...Object.fromEntries(matches.map((id, i) => [id, matchColors[i]])) }
    : { [muscle.id]: matchColors[0] }), [muscle.id, matches]);
  const depth = Math.max(muscle.layer, ...matches.map((id) => muscleById.get(id)!.layer));
  const onStep = useCallback((step: number, side: string) => setAt({ step, side }), []);
  const movement = useMemo(() => (move ? { move, on: playing, onStep } : undefined), [move, playing, onStep]);

  return (
    <div className="page">
      <header className="bar"><Link to="/">stretch it.</Link><Link className="back" to="/">back</Link></header>
      <Refine origin={origin} onMatches={setFound} onToggle={setAsking} />
      <div className="cols">
        <aside>
          <Body quiet pose={pose} depth={depth} colors={colors} movement={movement} label={move ? `Animated body doing the ${stretch!.name.toLowerCase()}` : `${muscle.name} highlighted on the body`} fallback="3D view is not available in this browser." />
          {move && (
            <div className="caption">
              <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? 'Pause the animation' : 'Play the animation'}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d={playing ? 'M6 4.5h4v15H6zM14 4.5h4v15h-4z' : 'M7 4.5v15l12-7.5z'} /></svg>
              </button>
              {at && <p><strong>Step {at.step + 1}{at.side === 'both' ? '.' : `, ${at.side} side.`}</strong> {stretch!.steps[at.step]}</p>}
            </div>
          )}
          {matches.length > 0 && <p className="key"><i style={{ background: BEFORE }} />The muscle you chose{matches.map((id, i) => <span key={id}><i style={{ background: matchColors[i] }} />{muscleById.get(id)!.name}</span>)}</p>}
          {stretch && (
            <>
              <p className="dose">{times ? `Repeat ${times} times for ${stretch.seconds} seconds each.` : `Hold for ${stretch.seconds} seconds. Repeat as needed.`}</p>
              <p className="more"><em>Scroll for instructions, tips{note && ' (including for women)'}, YouTube video, and sources.</em></p>
            </>
          )}
        </aside>
        <main>
          <h1>{muscle.name}</h1>
          <p className="lede">{muscle.about}</p>
          {stretch ? <StretchView s={stretch} note={st.kind === 'ready' ? st.note : undefined} women={note} animated={Boolean(move)} /> : (
            <>
              <section className="nostretch">
                <h2>{st.kind === 'planned' ? 'This stretch is not written yet' : 'No direct stretch'}</h2>
                <p>{st.kind === 'none' ? st.why : 'The muscle is on the map, but its instructions and sources still need to be added.'}</p>
                {near && <p>Nearest muscle to look at: <Link to={musclePath(near.id)}>{near.name}</Link>{near.status.kind === 'ready' ? ', which has a stretch.' : '.'}</p>}
              </section>
              {note && <Women note={note} />}
              {note && note.sources.length > 0 && <section><h2>Sources</h2><Sources list={note.sources} /></section>}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

const Sources = ({ list }: { list: Source[] }) => <ul className="sources">{list.map((x) => <li key={x.url}><a href={x.url}>{x.title}</a><span>{x.publisher}</span></li>)}</ul>;

function Women({ note }: { note: Note }) {
  return (
    <section>
      <h2>For women</h2>
      <ul className="tips">{note.points.map((x) => <li key={x}>{x}</li>)}</ul>
    </section>
  );
}

function StretchView({ s, note, women, animated }: { s: Stretch; note?: string; women: Note | null; animated: boolean }) {
  const sources = [...new Map([...s.sources, ...(women?.sources ?? [])].map((x) => [x.url, x])).values()];
  return (
    <>
      <section>
        <h2>{s.name}</h2>
        {note && <p className="note">{note}</p>}
        {/* The animation shows the steps, so they start folded away. Without one they start open. */}
        <details className="how" open={!animated}>
          <summary>Instructions</summary>
          <ol className="steps">{s.steps.map((x) => <li key={x}>{x}</li>)}</ol>
          <p><strong>Where you should feel it:</strong> {s.feel}</p>
        </details>
      </section>
      <section>
        <h2>Tips and tricks</h2>
        <ul className="tips">{s.tips.map((x) => <li key={x}>{x}</li>)}</ul>
        <p className="avoid"><strong>Take care:</strong> {s.avoid}</p>
      </section>
      {women && <Women note={women} />}
      <section>
        <h2>Sources</h2>
        <Video v={s.video} />
        <Sources list={sources} />
        <p className="fine">General information, not medical advice. Stretch to mild tension, never pain.</p>
      </section>
    </>
  );
}
function Video({ v }: { v: Stretch['video'] }) {
  const [on, setOn] = useState(false);
  return (
    <figure className="video">
      {on ? (
        <iframe src={`https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1${v.start ? `&start=${v.start}` : ''}`} title={v.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" />
      ) : <button type="button" onClick={() => setOn(true)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12-7.5z" /></svg>Play video</button>}
      <figcaption><a href={`https://www.youtube.com/watch?v=${v.id}${v.start ? `&t=${v.start}s` : ''}`}>{v.title}</a><span>{v.by}, YouTube</span></figcaption>
    </figure>
  );
}

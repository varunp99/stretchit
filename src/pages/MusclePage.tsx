import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { muscleById, sideLabel, type Muscle } from '../../shared/muscles';
import { centroid, keyOf, parseKey, resolveSide } from '../../shared/spatial';
import { stretchById, type Stretch } from '../../shared/stretches';
import Body, { type Pose } from '../components/Body';
import Refine, { matchColors } from '../components/Refine';
import { plainUrl, readOrigin } from '../links';

export default function MusclePage() {
  const { id = '' } = useParams();
  const muscle = muscleById.get(id);
  if (!muscle) return <main className="lost"><h1>That muscle is not in the list</h1><Link to="/">Go to the body map</Link></main>;
  return <Page key={id} muscle={muscle} />;
}

function Page({ muscle }: { muscle: Muscle }) {
  const [q] = useSearchParams();
  const origin = useMemo(() => readOrigin(muscle.id, q), [muscle.id, q]);
  const [matches, setMatches] = useState<string[]>([]);
  useEffect(() => { document.title = `${muscle.name} stretch | stretch it`; }, [muscle.name]);

  const self = keyOf(muscle.id, origin.side);
  const pose = useMemo<Pose>(() => {
    const c = centroid(muscle.id, origin.side);
    return { target: origin.point ? [(c[0] + origin.point[0]) / 2, (c[1] + origin.point[1]) / 2, (c[2] + origin.point[2]) / 2] : c, azimuth: origin.azimuth, distance: 1.25 };
  }, [muscle.id, origin]);
  const colors = useMemo<Record<string, string>>(() => (matches.length
    ? { [self]: '#5b6b6e', ...Object.fromEntries(matches.map((k, i) => [k, matchColors[i]])) }
    : { [self]: matchColors[0] }), [self, matches]);
  const depth = Math.max(muscle.layer, ...matches.map((k) => muscleById.get(parseKey(k).id)!.layer));
  const st = muscle.status;
  const near = st.kind === 'ready' ? undefined : muscleById.get(st.near ?? '');

  return (
    <div className="page">
      <Refine origin={origin} onMatches={setMatches} />
      <div className="cols">
        <aside>
          <Body quiet pose={pose} depth={depth} colors={colors} label={`${muscle.name} highlighted on the body`} fallback="3D view is not available in this browser." />
          {matches.length > 0 && <p className="key"><i style={{ background: '#5b6b6e' }} />The muscle you clicked{matches.map((k, i) => <span key={k}><i style={{ background: matchColors[i] }} />{muscleById.get(parseKey(k).id)!.name}</span>)}</p>}
          <Link to="/">Back to the body map</Link>
        </aside>
        <main>
          <p className="side">{sideLabel[origin.side]}</p>
          <h1>{muscle.name}</h1>
          <p className="lede">{muscle.about}</p>
          {st.kind === 'ready' ? <StretchView s={stretchById.get(st.stretch)!} note={st.note} /> : (
            <section className="nostretch">
              <h2>{st.kind === 'planned' ? 'This stretch is not written yet' : 'No direct stretch'}</h2>
              <p>{st.kind === 'none' ? st.why : 'The muscle is on the map, but its instructions and sources still need to be added.'}</p>
              {near && <p>Nearest muscle to look at: <a href={plainUrl(near.id, resolveSide(near.id, origin.side))} target="_blank" rel="noopener">{near.name}</a>{near.status.kind === 'ready' ? ', which has a stretch.' : '.'}</p>}
            </section>
          )}
        </main>
      </div>
    </div>
  );
}

function StretchView({ s, note }: { s: Stretch; note?: string }) {
  return (
    <>
      <section>
        <h2>{s.name}</h2>
        <p>{s.summary}</p>
        {note && <p className="note">{note}</p>}
        <dl className="dose"><div><dt>Hold</dt><dd>{s.hold}</dd></div><div><dt>Repeat</dt><dd>{s.repeat}</dd></div><div><dt>You need</dt><dd>{s.need}</dd></div></dl>
        <ol className="steps">{s.steps.map((x) => <li key={x}>{x}</li>)}</ol>
        <p><strong>Where you should feel it:</strong> {s.feel}</p>
      </section>
      <section>
        <h2>Tips and tricks</h2>
        <ul className="tips">{s.tips.map((x) => <li key={x}>{x}</li>)}</ul>
        <p className="avoid"><strong>Take care:</strong> {s.avoid}</p>
      </section>
      <section>
        <h2>Sources</h2>
        <Video v={s.video} />
        <ul className="sources">{s.sources.map((x) => <li key={x.url}><a href={x.url} target="_blank" rel="noopener noreferrer">{x.title}</a><span>{x.publisher}</span></li>)}</ul>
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
      <figcaption><a href={`https://www.youtube.com/watch?v=${v.id}${v.start ? `&t=${v.start}s` : ''}`} target="_blank" rel="noopener noreferrer">{v.title}</a><span>{v.by}, YouTube</span></figcaption>
    </figure>
  );
}

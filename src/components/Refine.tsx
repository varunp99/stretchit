import { useRef, useState, type FormEvent } from 'react';
import type { Match, RefineResult } from '../../shared/api';
import { locate } from '../../shared/locate';
import { muscleById } from '../../shared/muscles';
import { type Direction, type Origin } from '../../shared/spatial';
import { muscleHref } from '../links';

export const matchColors = ['#1d49c9', '#08795a', '#a8530a'];
const buttons: [Direction, string][] = [['left', 'Left'], ['right', 'Right'], ['up', 'Higher'], ['down', 'Lower'], ['deeper', 'Deeper'], ['shallower', 'Closer to the skin']];

// The published site is plain files with no server, so it matches by position in the browser.
const published = import.meta.env.MODE === 'pages';
async function ask(origin: Origin, body: { description?: string; direction?: Direction }, history: { description: string; question: string }[]): Promise<RefineResult> {
  if (published) return locate(origin, body);
  const res = await fetch('/api/refine', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...origin, ...body, history: body.description ? history : [] }) });
  if (!res.ok) throw new Error();
  return res.json();
}

/** Directions are measured on the standing body from where it was seen, which a stretching body no longer shows. */
function seenFrom(azimuth: number) {
  const front = Math.cos(azimuth), left = Math.sin(azimuth);
  return Math.abs(front) >= Math.abs(left) ? (front > 0 ? 'the front' : 'the back') : left > 0 ? 'its left side' : 'its right side';
}

export default function Refine({ origin, onMatches, onToggle }: { origin: Origin; onMatches: (ids: string[]) => void; onToggle: (open: boolean) => void }) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<RefineResult | null>(null);
  const [history, setHistory] = useState<{ description: string; question: string }[]>([]);
  const box = useRef<HTMLTextAreaElement>(null);
  const run = useRef(0);

  async function send(body: { description?: string; direction?: Direction }) {
    const id = ++run.current;
    setBusy(true); setError('');
    try {
      const data = await ask(origin, body, history);
      if (id !== run.current) return;
      setResult(data);
      onMatches(data.matches.map((m) => m.id));
      if (body.description && data.question) { setHistory((h) => [...h, { description: body.description!, question: data.question! }].slice(-4)); setText(''); box.current?.focus(); }
      else setHistory([]);
    } catch {
      if (id === run.current) setError(published ? 'Something went wrong. Reload the page and try again.' : 'The local server did not answer. Check that "npm run dev" is still running, then try again.');
    } finally { if (id === run.current) setBusy(false); }
  }
  const submit = (e: FormEvent) => { e.preventDefault(); if (text.trim() && !busy) void send({ description: text.trim() }); };

  return (
    <details className="refine" onToggle={(e) => onToggle(e.currentTarget.open)}>
      <summary>Not the right muscle?</summary>
      <form onSubmit={submit}>
        <label htmlFor="why">{result?.question ?? 'Where is the right one, compared with the highlighted muscle?'}</label>
        <textarea id="why" ref={box} rows={2} maxLength={500} value={text} onChange={(e) => setText(e.target.value)} placeholder="It's a bit to the left and feels deeper"
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) submit(e); }} />
        <button className="button" disabled={busy || !text.trim()}>{busy ? 'Looking…' : 'Suggest muscles'}</button>
      </form>
      <div className="nudge" role="group" aria-label="Or pick a direction">
        <span>Or pick a direction, looking at a standing body from {seenFrom(origin.azimuth)}:</span>
        {buttons.map(([d, n]) => <button key={d} type="button" disabled={busy} onClick={() => void send({ direction: d })}>{n}</button>)}
      </div>
      <div aria-live="polite">
        {error && <p className="error">{error}</p>}
        {result && !error && <Results r={result} />}
      </div>
    </details>
  );
}

function Results({ r }: { r: RefineResult }) {
  return (
    <>
      {r.safety && <p className="safety"><strong>Check this with a professional first.</strong> Numbness, weakness, swelling, severe pain or a recent injury can need more than a stretch. For chest pain or sudden severe symptoms, call your local emergency number.</p>}
      {r.notice && <p className="notice">{r.notice}</p>}
      {r.matches.length ? (
        <ol className="matches">{r.matches.map((m, i) => <Card key={m.id} m={m} color={matchColors[i]} />)}</ol>
      ) : !r.notice && <p className="notice">No muscle on the model fits that. Try naming a landmark, such as "closer to the spine" or "just above the knee".</p>}
    </>
  );
}
function Card({ m, color }: { m: Match; color: string }) {
  const mu = muscleById.get(m.id)!;
  return (
    <li>
      <a href={muscleHref(m.id)} target="_blank" rel="noopener" style={{ ['--c' as string]: color }}>
        <strong>{mu.name}</strong>
        <span>{m.reason}</span>
        <small>{mu.status.kind === 'ready' ? 'Open stretch in a new tab' : 'Open muscle in a new tab'}</small>
      </a>
    </li>
  );
}

import { useEffect, useState } from 'react';
import { pips, wake } from '../pips';

/** Play button, seconds left, holds finished. Runs until every repeat is done; playing again then starts over, for the other side. */
export default function Timer({ seconds, times }: { seconds: number; times: number | null }) {
  const [held, setHeld] = useState(0); // milliseconds held in total
  const [on, setOn] = useState(false);
  const each = seconds * 1000, total = times ? times * each : Infinity;
  useEffect(() => {
    if (!on) return;
    const start = performance.now() - held; // measured against the clock, so a slow browser cannot stretch the hold
    const id = setInterval(() => {
      const now = Math.min(performance.now() - start, total);
      setHeld(now);
      if (now === total) setOn(false);
    }, 100);
    const hush = pips(() => performance.now() - start, seconds, total / 1000);
    return () => { clearInterval(id); hush(); };
    // `held` is only read when the timer starts or resumes.
  }, [on, seconds, total]); // eslint-disable-line react-hooks/exhaustive-deps
  const done = Math.floor(held / each), left = Math.ceil((each - (held % each)) / 1000);
  return (
    <div className="timed">
      <div className="timer" role="group" aria-label="Hold timer">
        <button type="button" onClick={() => { wake(); if (held === total) setHeld(0); setOn(!on); }} aria-label={on ? 'Pause the timer' : 'Start the timer'}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={on ? 'M6 4.5h4v15H6zM14 4.5h4v15h-4z' : 'M7 4.5v15l12-7.5z'} /></svg>
        </button>
        <span role="timer" aria-label={`${left} seconds left`}>{left}s</span>
        <span aria-live="polite" aria-label={times ? `${done} of ${times} done` : `Done ${done} times`}>{times ? `${done}/${times}` : `${done}x`}</span>
      </div>
      <svg className="sound" viewBox="0 0 24 24" role="img" aria-label="Plays a sound every second"><title>Plays a sound every second</title><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" /><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11" /></svg>
    </div>
  );
}

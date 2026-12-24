import { useEffect, useState } from 'react';
import { pips, wake } from '../pips';

/** Play button, seconds left, holds finished. Keeps starting the next hold until it is paused. */
export default function Timer({ seconds }: { seconds: number }) {
  const [held, setHeld] = useState(0); // milliseconds held in total
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!on) return;
    const start = performance.now() - held; // measured against the clock, so a slow browser cannot stretch the hold
    const id = setInterval(() => setHeld(performance.now() - start), 100);
    const hush = pips(() => performance.now() - start, seconds);
    return () => { clearInterval(id); hush(); };
    // `held` is only read when the timer starts or resumes.
  }, [on, seconds]); // eslint-disable-line react-hooks/exhaustive-deps
  const each = seconds * 1000, done = Math.floor(held / each), left = Math.ceil((each - (held % each)) / 1000);
  return (
    <div className="timer" role="group" aria-label="Hold timer">
      <button type="button" onClick={() => { wake(); setOn(!on); }} aria-label={on ? 'Pause the timer' : 'Start the timer'}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d={on ? 'M6 4.5h4v15H6zM14 4.5h4v15h-4z' : 'M7 4.5v15l12-7.5z'} /></svg>
      </button>
      <span role="timer" aria-label={`${left} seconds left`}>{left}s</span>
      <span aria-live="polite" aria-label={`Done ${done} times`}>{done}x</span>
    </div>
  );
}

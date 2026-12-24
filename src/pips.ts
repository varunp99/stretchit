// The timer's sounds: one pip a second, and a higher double pip when a new rep starts.
let ctx: AudioContext | undefined;

/** Browsers only allow sound after a click, so call this from the click itself. */
export function wake() {
  try { ctx ??= new AudioContext(); void ctx.resume(); } catch { /* no sound on this device; the timer still works */ }
}

function pip(out: AudioNode, at: number, pitch: number, loud: number) {
  const o = new OscillatorNode(ctx!, { frequency: pitch }), g = new GainNode(ctx!, { gain: 0 });
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(loud, at + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.07);
  o.connect(g).connect(out); o.start(at); o.stop(at + 0.08);
}

/** Plays along with a timer up to its last second, `end`. `held` gives the milliseconds held so far; returns a function that stops it. */
export function pips(held: () => number, seconds: number, end: number) {
  if (!ctx) return () => {};
  const audio = ctx, out = new GainNode(audio);
  out.connect(audio.destination);
  let next = Math.floor(held() / 1000) + 1;
  // Sounds are booked a little ahead on the audio clock, so a busy page cannot make them uneven.
  const book = () => {
    const now = held() / 1000;
    if (audio.state !== 'running') { next = Math.floor(now) + 1; return; }
    for (next = Math.max(next, Math.ceil(now)); next < now + 1.5 && next <= end; next++) {
      const at = audio.currentTime + next - now;
      if (next % seconds) pip(out, at, 880, 0.12);
      else { pip(out, at, 1320, 0.2); pip(out, at + 0.13, 1320, 0.2); }
    }
  };
  book();
  const id = setInterval(book, 200);
  // Pausing is silent at once, but the last double pip gets to finish.
  return () => { clearInterval(id); setTimeout(() => out.disconnect(), held() >= end * 1000 ? 400 : 0); };
}

// Confirms that every source page and video still exists. Run: npm run check-links
import { femaleMuscle, femaleStretch } from '../shared/female';
import { stretches } from '../shared/stretches';
const jobs = new Map<string, string>();
for (const s of stretches) {
  jobs.set(`https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=${s.video.id}`, `${s.id} video`);
  for (const x of s.sources) jobs.set(x.url, `${s.id} ${x.publisher}`);
}
for (const [id, note] of Object.entries({ ...femaleStretch, ...femaleMuscle })) for (const x of note.sources) jobs.set(x.url, `for women: ${id} ${x.publisher}`);
let bad = 0;
await Promise.all([...jobs].map(async ([url, name]) => {
  let status: string | number;
  try { status = (await fetch(url, { signal: AbortSignal.timeout(20_000), headers: { 'user-agent': 'Mozilla/5.0 (link check)' } })).status; } catch (e) { status = (e as Error).name; }
  const verdict = status === 200 ? 'ok' : status === 403 || status === 429 ? 'blocks scripts, check by hand' : 'BROKEN';
  if (verdict === 'BROKEN') bad++;
  console.log(`${verdict.padEnd(30)} ${status} ${name} ${verdict === 'ok' ? '' : url}`);
}));
process.exitCode = bad ? 1 : 0;

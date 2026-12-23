import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import { z } from 'zod';
import type { Match, RefineResult } from '../shared/api';
import { byLocation, RED_FLAGS } from '../shared/locate';
import type { Side } from '../shared/muscles';
import { directionsIn, parseKey, type Origin } from '../shared/spatial';
import { buildMessage, SYSTEM, type Turn } from './prompt';

const Answer = z.object({
  interpretation: z.string().describe('What they are describing, in a few words'),
  matches: z.array(z.object({
    key: z.string().describe('Exact key copied from the first column of the candidates'),
    reason: z.string(),
    confidence: z.enum(['high', 'medium', 'low']),
  })),
  question: z.string().nullable(),
  safety: z.boolean(),
});

/** Drops anything the model did not pick from the list it was given. */
export function keepKnown(raw: { key: string; reason: string; confidence: Match['confidence'] }[], allowed: Set<string>): Match[] {
  const seen = new Set<string>();
  return raw
    .filter((x) => allowed.has(x.key) && !seen.has(x.key) && seen.add(x.key))
    .slice(0, 3)
    .map((x) => { const { id, side } = parseKey(x.key); return { id, side: side as Side, reason: x.reason, confidence: x.confidence }; });
}

/** Re-reads .env while no key is set, so pasting one in works without a restart. */
export function hasKey() {
  if (!process.env.ANTHROPIC_API_KEY?.trim() && !process.env.VITEST) {
    delete process.env.ANTHROPIC_API_KEY; // loadEnvFile never replaces a variable that exists, even an empty one
    try { process.loadEnvFile('.env'); } catch { /* no .env yet */ }
  }
  return Boolean(process.env.ANTHROPIC_API_KEY?.trim());
}
let client: Anthropic | undefined;

export async function askClaude(o: Origin, description: string, history: Turn[]): Promise<RefineResult> {
  client ??= new Anthropic({ timeout: 30_000, maxRetries: 1 });
  const { text, candidates } = buildMessage(o, description, history);
  const res = await client.beta.messages.parse({
    model: process.env.STRETCHIT_MODEL?.trim() || 'claude-opus-5-6',
    max_tokens: 6000,
    system: SYSTEM,
    messages: [{ role: 'user', content: text }],
    output_config: { effort: 'low', format: betaZodOutputFormat(Answer) },
    // If a safety classifier declines, the API retries on another model by itself.
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
  });
  if (res.stop_reason !== 'end_turn' || !res.parsed_output) throw new Error(`No usable answer (${res.stop_reason})`);
  const a = res.parsed_output;
  return {
    by: 'claude',
    matches: keepKnown(a.matches, new Set(candidates.map((c) => c.key))),
    question: a.question?.trim() || null,
    safety: a.safety || RED_FLAGS.test(description),
    notice: null,
  };
}

export async function refine(o: Origin, description: string, history: Turn[]): Promise<RefineResult> {
  const fallback = (why: string) => {
    const dirs = directionsIn(description);
    return byLocation(o, dirs, dirs.length ? `${why} These are matched by direction only.` : `${why} Use the direction buttons instead.`, description);
  };
  if (!hasKey()) return fallback('No Claude API key is set in the .env file.');
  try {
    return await askClaude(o, description, history);
  } catch (e) {
    console.error('[refine]', e instanceof Error ? e.message : e);
    if (e instanceof Anthropic.AuthenticationError) return fallback('Claude rejected the API key in the .env file.');
    if (e instanceof Anthropic.RateLimitError) return fallback('Claude is rate limited right now.');
    if (e instanceof Anthropic.APIConnectionError) return fallback('Could not reach Claude.');
    return fallback('Claude could not answer this time.');
  }
}

import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import { byLocation } from '../shared/locate';
import { muscleById } from '../shared/muscles';
import { allKeys, keyOf } from '../shared/spatial';
import { hasKey, refine } from './refine';

const Body = z.object({
  muscle: z.string().refine((id) => muscleById.has(id)),
  side: z.enum(['left', 'right', 'mid']),
  azimuth: z.number().min(-10).max(10),
  point: z.tuple([z.number().min(-2).max(2), z.number().min(-2).max(3), z.number().min(-2).max(2)]).optional(),
  description: z.string().trim().min(1).max(500).optional(),
  direction: z.enum(['left', 'right', 'up', 'down', 'deeper', 'shallower']).optional(),
  history: z.array(z.object({ description: z.string().max(500), question: z.string().max(500) })).max(4).default([]),
}).refine((b) => b.description || b.direction).refine((b) => allKeys.includes(keyOf(b.muscle, b.side)));

const app = express();
app.use(express.json({ limit: '20kb' }));
app.post('/api/refine', async (req, res) => {
  const parsed = Body.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: 'That request was not understood.' }); return; }
  const { muscle, side, azimuth, point, description, direction, history } = parsed.data;
  const origin = { muscle, side, azimuth, point };
  res.json(description ? await refine(origin, description, history) : byLocation(origin, [direction!], null));
});

const dist = path.resolve('dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get('/{*path}', (_req, res) => { res.sendFile(path.join(dist, 'index.html')); });
}
const port = Number(process.env.API_PORT) || 8787;
app.listen(port, '127.0.0.1', () => console.log(`API on http://127.0.0.1:${port} (Claude ${hasKey() ? 'ready' : 'off: add ANTHROPIC_API_KEY to .env'})`));

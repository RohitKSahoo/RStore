import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fetchReleasesCatalog } from '../scripts/sync-releases.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FALLBACK_PATH = path.resolve(__dirname, '..', 'data', 'apps.json');

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  try {
    const payload = await fetchReleasesCatalog();
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=300, stale-while-revalidate=3600');
    res.status(200).json(payload);
  } catch {
    try {
      const raw = await fs.readFile(FALLBACK_PATH, 'utf8');
      res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60');
      res.status(200).send(raw);
    } catch {
      res.status(502).json({ error: 'Unable to load releases catalog' });
    }
  }
}

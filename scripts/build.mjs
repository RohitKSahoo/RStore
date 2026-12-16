import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { syncReleases } from './sync-releases.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

async function copyTree(src, dest) {
  const stat = await fs.stat(src);
  if (stat.isDirectory()) {
    await fs.mkdir(dest, { recursive: true });
    const items = await fs.readdir(src);
    for (const item of items) {
      await copyTree(path.join(src, item), path.join(dest, item));
    }
    return;
  }
  await fs.mkdir(path.dirname(dest), { recursive: true });
  await fs.copyFile(src, dest);
}

async function build() {
  const skipSync = process.argv.includes('--no-sync');
  const strictSync = process.argv.includes('--strict');

  if (!skipSync) {
    await syncReleases({ strict: strictSync });
  }

  await fs.rm(DIST_DIR, { recursive: true, force: true });
  await fs.mkdir(DIST_DIR, { recursive: true });

  await copyTree(path.join(ROOT_DIR, 'index.html'), path.join(DIST_DIR, 'index.html'));
  await copyTree(path.join(ROOT_DIR, 'src'), path.join(DIST_DIR, 'src'));
  await copyTree(path.join(ROOT_DIR, 'data'), path.join(DIST_DIR, 'data'));

  console.log('[build] Static output written to dist/');
}

build().catch((err) => {
  console.error(`[build] Failed: ${err.message}`);
  process.exit(1);
});

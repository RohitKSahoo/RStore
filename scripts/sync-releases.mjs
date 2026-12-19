import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DEFAULT_OWNER = 'RohitKSahoo';
const OUTPUT_PATH = path.join(ROOT_DIR, 'data', 'apps.json');
const OVERRIDES_PATH = path.join(ROOT_DIR, 'rstore.overrides.json');

export const CATEGORY_RULES = [
  {
    id: 'media',
    label: 'Media & Audio',
    keywords: ['music', 'audio', 'video', 'player', 'stream', 'podcast', 'camera', 'photo', 'gallery', 'media'],
  },
  {
    id: 'developer',
    label: 'Developer',
    keywords: ['dev', 'developer', 'debug', 'adb', 'git', 'terminal', 'api', 'code', 'sdk', 'cli', 'inspector'],
  },
  {
    id: 'productivity',
    label: 'Productivity',
    keywords: ['notes', 'todo', 'task', 'calendar', 'timer', 'focus', 'habit', 'markdown', 'reader', 'study', 'finance', 'expense'],
  },
  {
    id: 'games',
    label: 'Games & Fun',
    keywords: ['game', 'puzzle', 'quiz', 'arcade', 'fun', 'play', 'retro'],
  },
  {
    id: 'utilities',
    label: 'Everyday Tools',
    keywords: ['tool', 'utility', 'utilities', 'converter', 'calculator', 'scanner', 'qr', 'file', 'share', 'launcher', 'widget', 'android', 'apk'],
  },
];

export function formatRepoTitle(repoName) {
  return String(repoName || '')
    .replace(/[-_]+/g, ' ')
    .trim()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export function inferCategory(repo) {
  const haystack = [
    repo.name,
    repo.description,
    ...(Array.isArray(repo.topics) ? repo.topics : []),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  for (const rule of CATEGORY_RULES) {
    if (rule.keywords.some((kw) => haystack.includes(kw))) {
      return rule.id;
    }
  }
  return 'utilities';
}

export function pickApkAsset(assets) {
  if (!Array.isArray(assets)) return null;
  const apks = assets.filter(
    (asset) =>
      asset &&
      typeof asset.name === 'string' &&
      asset.name.toLowerCase().endsWith('.apk') &&
      asset.browser_download_url
  );
  if (apks.length === 0) return null;
  if (apks.length === 1) return apks[0];

  const preferred = apks.find((a) => /universal|release/i.test(a.name));
  return preferred || apks[0];
}

export function extractPreviewImage(readmeText, owner, repoName, defaultBranch = 'main') {
  if (!readmeText || typeof readmeText !== 'string') return null;

  const candidates = [];
  const mdRegex = /!\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  const htmlRegex = /<img[^>]+src=["']([^"']+)["'][^>]*>/gi;

  let match;
  while ((match = mdRegex.exec(readmeText)) !== null) candidates.push(match[1]);
  while ((match = htmlRegex.exec(readmeText)) !== null) candidates.push(match[1]);

  for (const rawUrl of candidates) {
    const cleaned = rawUrl.trim();
    if (!cleaned || /^data:/i.test(cleaned)) continue;
    if (/shields\.io|badgen\.net|badge|komarev|travis-ci|codecov|github\.com\/.*\/workflows/i.test(cleaned)) {
      continue;
    }
    if (/^https?:\/\//i.test(cleaned)) {
      return cleaned;
    }
    const rel = cleaned.replace(/^\.?\//, '');
    return `https://raw.githubusercontent.com/${owner}/${repoName}/${defaultBranch}/${rel}`;
  }
  return null;
}

export function sanitizeReleaseNotes(body, maxLength = 4000) {
  if (!body || typeof body !== 'string') return '';
  const plain = body
    .replace(/```[\s\S]*?```/g, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[*_`~>]/g, '')
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  if (plain.length <= maxLength) return plain;
  return `${plain.slice(0, maxLength).trimEnd()}…`;
}

function buildHeaders(token) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'RStore-Sync/1.0',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function fetchJson(url, headers) {
  const res = await fetch(url, { headers });
  if (res.status === 404) return null;
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`GitHub API ${res.status} for ${url}: ${body.slice(0, 200)}`);
  }
  return res.json();
}

async function fetchReadmeImage(owner, repo, headers) {
  try {
    const res = await fetch(`https://api.github.com/repos/${owner}/${repo.name}/readme`, {
      headers: { ...headers, Accept: 'application/vnd.github.raw+json' },
    });
    if (!res.ok) return null;
    const text = await res.text();
    return extractPreviewImage(text, owner, repo.name, repo.default_branch || 'main');
  } catch {
    return null;
  }
}

async function fetchAllUserRepos(owner, headers) {
  const repos = [];
  let page = 1;
  while (page <= 10) {
    const url = `https://api.github.com/users/${encodeURIComponent(owner)}/repos?per_page=100&type=owner&sort=updated&page=${page}`;
    const batch = await fetchJson(url, headers);
    if (!Array.isArray(batch) || batch.length === 0) break;
    repos.push(...batch);
    if (batch.length < 100) break;
    page += 1;
  }
  return repos;
}

export function extractSummaryFromNotes(notes, repoName) {
  if (!notes) return '';
  const lines = notes
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const titlePrefix = new RegExp(`^${repoName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(\\s+v?[0-9.]+.*)?$`, 'i');
  const candidate = lines.find((line) => !titlePrefix.test(line) && !/^highlights$/i.test(line) && !line.startsWith('- '));
  return candidate || '';
}

export function buildAppEntry(repo, release, apkAsset, override = {}, previewImage = null) {
  const category = override.category || inferCategory(repo);
  const notes = override.releaseNotes || sanitizeReleaseNotes(release.body);
  const derivedDescription = repo.description || extractSummaryFromNotes(notes, repo.name);

  let topics = Array.isArray(override.tags)
    ? override.tags
    : Array.isArray(repo.topics)
      ? [...repo.topics]
      : [];

  if (topics.length === 0) {
    if (repo.language) topics.push(String(repo.language).toLowerCase());
    topics.push('android');
  }

  return {
    id: repo.name.toLowerCase(),
    repo: repo.name,
    fullName: repo.full_name,
    name: override.name || formatRepoTitle(repo.name),
    description:
      override.description ||
      derivedDescription ||
      'Android build distributed directly from GitHub Releases.',
    category,
    tags: [...new Set(topics.map((t) => String(t).toLowerCase()))].slice(0, 8),
    version: release.tag_name || release.name || 'latest',
    apkName: apkAsset.name,
    apkSize: Number(apkAsset.size) || 0,
    apkUrl: apkAsset.browser_download_url,
    downloadCount: Number(apkAsset.download_count) || 0,
    releasedAt: release.published_at || release.created_at || repo.pushed_at,
    updatedAt: repo.pushed_at || repo.updated_at,
    releaseNotes: notes,
    repoUrl: repo.html_url,
    releaseUrl: release.html_url,
    stars: Number(repo.stargazers_count) || 0,
    license: repo.license?.spdx_id && repo.license.spdx_id !== 'NOASSERTION' ? repo.license.spdx_id : null,
    image: override.image || previewImage || null,
  };
}

async function readOverrides() {
  try {
    const raw = await fs.readFile(OVERRIDES_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return parsed?.overrides && typeof parsed.overrides === 'object' ? parsed.overrides : {};
  } catch {
    return {};
  }
}

export async function fetchReleasesCatalog({
  owner = process.env.RSTORE_GITHUB_OWNER || DEFAULT_OWNER,
  token = process.env.GITHUB_TOKEN || '',
} = {}) {
  const headers = buildHeaders(token);
  const overrides = await readOverrides();

  const repos = await fetchAllUserRepos(owner, headers);
  const activeRepos = repos.filter((r) => !r.archived && !r.disabled);

  const entries = [];
  for (const repo of activeRepos) {
    const override = overrides[repo.name] || {};
    if (override.hidden === true) continue;

    const release = await fetchJson(
      `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo.name)}/releases/latest`,
      headers
    );
    if (!release || release.draft) continue;

    const apkAsset = pickApkAsset(release.assets);
    if (!apkAsset) continue;

    const previewImage = override.image ? override.image : await fetchReadmeImage(owner, repo, headers);
    entries.push(buildAppEntry(repo, release, apkAsset, override, previewImage));
  }

  entries.sort((a, b) => new Date(b.releasedAt) - new Date(a.releasedAt));

  return {
    owner,
    syncedAt: new Date().toISOString(),
    apps: entries,
  };
}

export async function syncReleases({
  owner = process.env.RSTORE_GITHUB_OWNER || DEFAULT_OWNER,
  token = process.env.GITHUB_TOKEN || '',
  strict = false,
} = {}) {
  try {
    const payload = await fetchReleasesCatalog({ owner, token });

    await fs.mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
    await fs.writeFile(OUTPUT_PATH, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
    console.log(`[sync] Synced ${payload.apps.length} APK app(s) for ${owner} -> data/apps.json`);
    return payload;
  } catch (err) {
    if (strict) {
      throw err;
    }
    console.warn(`[sync] Warning: could not reach GitHub API (${err.message}). Keeping existing data/apps.json.`);
    return null;
  }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const strict = process.argv.includes('--strict');
  syncReleases({ strict }).catch((err) => {
    console.error(`[sync] Fatal: ${err.message}`);
    process.exit(1);
  });
}

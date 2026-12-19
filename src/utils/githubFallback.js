import { CATEGORY_META } from './catalog.js';
import { sanitizeReleaseNotesText } from './format.js';

const CATEGORY_KEYWORDS = [
  { id: 'media', keywords: ['music', 'audio', 'video', 'player', 'stream', 'podcast', 'camera', 'photo', 'gallery', 'media'] },
  { id: 'developer', keywords: ['dev', 'developer', 'debug', 'adb', 'git', 'terminal', 'api', 'code', 'sdk', 'cli', 'inspector'] },
  { id: 'productivity', keywords: ['notes', 'todo', 'task', 'calendar', 'timer', 'focus', 'habit', 'markdown', 'reader', 'study', 'finance', 'expense'] },
  { id: 'games', keywords: ['game', 'puzzle', 'quiz', 'arcade', 'fun', 'play', 'retro'] },
];

function formatRepoTitle(repoName) {
  return String(repoName || '')
    .replace(/[-_]+/g, ' ')
    .trim()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function inferCategory(repo) {
  const hay = [repo.name, repo.description, ...(repo.topics || [])]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
  for (const rule of CATEGORY_KEYWORDS) {
    if (rule.keywords.some((kw) => hay.includes(kw))) return rule.id;
  }
  return 'utilities';
}

function pickApkAsset(assets) {
  const apks = (assets || []).filter(
    (a) => a && typeof a.name === 'string' && a.name.toLowerCase().endsWith('.apk') && a.browser_download_url
  );
  if (apks.length === 0) return null;
  return apks.find((a) => /universal|release/i.test(a.name)) || apks[0];
}

export async function fetchLiveFromGitHub(owner = 'RohitKSahoo') {
  const headers = { Accept: 'application/vnd.github+json' };
  const reposRes = await fetch(
    `https://api.github.com/users/${encodeURIComponent(owner)}/repos?per_page=100&type=owner&sort=updated`,
    { headers }
  );
  if (!reposRes.ok) {
    throw new Error(`GitHub API returned ${reposRes.status}`);
  }
  const repos = await reposRes.json();
  const active = repos.filter((r) => !r.archived && !r.disabled);

  const releaseResults = await Promise.all(
    active.map(async (repo) => {
      try {
        const res = await fetch(
          `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo.name)}/releases/latest`,
          { headers }
        );
        if (!res.ok) return null;
        const release = await res.json();
        const apk = pickApkAsset(release.assets);
        if (!apk || release.draft) return null;
        const category = inferCategory(repo);
        return {
          id: repo.name.toLowerCase(),
          repo: repo.name,
          fullName: repo.full_name,
          name: formatRepoTitle(repo.name),
          description: repo.description || 'Android build distributed directly from GitHub Releases.',
          category: CATEGORY_META[category] ? category : 'utilities',
          tags: Array.isArray(repo.topics) ? repo.topics.slice(0, 8) : [],
          version: release.tag_name || release.name || 'latest',
          apkName: apk.name,
          apkSize: Number(apk.size) || 0,
          apkUrl: apk.browser_download_url,
          downloadCount: Number(apk.download_count) || 0,
          releasedAt: release.published_at || release.created_at || repo.pushed_at,
          updatedAt: repo.pushed_at || repo.updated_at,
          releaseNotes: sanitizeReleaseNotesText(release.body || ''),
          repoUrl: repo.html_url,
          releaseUrl: release.html_url,
          stars: Number(repo.stargazers_count) || 0,
          license: repo.license?.spdx_id && repo.license.spdx_id !== 'NOASSERTION' ? repo.license.spdx_id : null,
          image: null,
        };
      } catch {
        return null;
      }
    })
  );

  const apps = releaseResults
    .filter(Boolean)
    .sort((a, b) => new Date(b.releasedAt) - new Date(a.releasedAt));

  return {
    owner,
    syncedAt: new Date().toISOString(),
    apps,
  };
}

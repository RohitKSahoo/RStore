export const CATEGORY_META = {
  utilities: {
    id: 'utilities',
    label: 'Everyday Tools',
    description: 'Small Android utilities and daily helpers that just work',
    colorVar: '--cat-utilities',
  },
  productivity: {
    id: 'productivity',
    label: 'Productivity',
    description: 'Notes, focus trackers, planners, and workflow apps',
    colorVar: '--cat-productivity',
  },
  media: {
    id: 'media',
    label: 'Media & Audio',
    description: 'Players, audio tools, cameras, and visual companions',
    colorVar: '--cat-media',
  },
  developer: {
    id: 'developer',
    label: 'Developer',
    description: 'Inspectors, debuggers, and tools built for builders',
    colorVar: '--cat-developer',
  },
  games: {
    id: 'games',
    label: 'Games & Fun',
    description: 'Playable builds, experiments, and pocket-sized games',
    colorVar: '--cat-games',
  },
};

export function computeCategoryCounts(apps) {
  const counts = {};
  for (const key of Object.keys(CATEGORY_META)) counts[key] = 0;
  for (const app of apps) {
    const key = CATEGORY_META[app.category] ? app.category : 'utilities';
    counts[key] += 1;
  }
  return counts;
}

export function computePopularTags(apps, limit = 10) {
  const map = new Map();
  for (const app of apps) {
    for (const tag of app.tags || []) {
      const normalized = String(tag).trim().toLowerCase();
      if (!normalized) continue;
      map.set(normalized, (map.get(normalized) || 0) + 1);
    }
  }
  return [...map.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([tag, count]) => ({ tag, count }));
}

export function filterAndSortApps(apps, state) {
  const query = (state.search || '').trim().toLowerCase();
  const savedSet = state.savedIds instanceof Set ? state.savedIds : new Set(state.savedIds || []);
  const now = Date.now();
  const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;

  const filtered = apps.filter((app) => {
    if (state.savedOnly && !savedSet.has(app.id)) return false;
    if (state.category && app.category !== state.category) return false;
    if (state.tag && !(app.tags || []).map((t) => t.toLowerCase()).includes(state.tag)) {
      return false;
    }
    if (state.recentOnly) {
      const released = new Date(app.releasedAt || 0).getTime();
      if (!released || now - released > thirtyDaysMs) return false;
    }
    if (query) {
      const hay = [
        app.name,
        app.repo,
        app.description,
        app.version,
        app.apkName,
        ...(app.tags || []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  const sorted = [...filtered];
  if (state.sort === 'shuffled' && Array.isArray(state.shuffleOrder)) {
    const orderMap = new Map(state.shuffleOrder.map((id, i) => [id, i]));
    sorted.sort((a, b) => (orderMap.get(a.id) ?? 9999) - (orderMap.get(b.id) ?? 9999));
    return sorted;
  }

  switch (state.sort) {
    case 'name':
      sorted.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case 'downloads':
      sorted.sort((a, b) => (b.downloadCount || 0) - (a.downloadCount || 0));
      break;
    case 'size':
      sorted.sort((a, b) => (a.apkSize || 0) - (b.apkSize || 0));
      break;
    case 'newest':
    default:
      sorted.sort((a, b) => new Date(b.releasedAt || 0) - new Date(a.releasedAt || 0));
      break;
  }

  return sorted;
}

export function getNewestRelease(apps) {
  if (!Array.isArray(apps) || apps.length === 0) return null;
  return [...apps].sort((a, b) => new Date(b.releasedAt || 0) - new Date(a.releasedAt || 0))[0];
}

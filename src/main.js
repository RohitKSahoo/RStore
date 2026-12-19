import { renderNavbar } from './components/Navbar.js';
import { renderHero } from './components/Hero.js';
import { renderFilterSidebar } from './components/FilterSidebar.js';
import { renderToolbar } from './components/Toolbar.js';
import { renderAppCard } from './components/AppCard.js';
import { renderAppModal } from './components/AppModal.js';
import { renderAboutModal } from './components/AboutModal.js';
import { renderThemesModal } from './components/ThemesModal.js';
import {
  computeCategoryCounts,
  computePopularTags,
  filterAndSortApps,
  getNewestRelease,
} from './utils/catalog.js';
import { escapeHtml, formatRelativeTime } from './utils/format.js';
import { fetchLiveFromGitHub } from './utils/githubFallback.js';
import {
  DEFAULT_THEME_ID,
  applyBase16Theme,
  pickRandomTheme,
  resolveActiveScheme,
} from './utils/themes.js';

const SAVED_KEY = 'rstore:saved';
const THEME_PREFS_KEY = 'rstore:theme-prefs';

function loadSavedSet() {
  try {
    const raw = localStorage.getItem(SAVED_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

const darkQuery = typeof window !== 'undefined' && window.matchMedia
  ? window.matchMedia('(prefers-color-scheme: dark)')
  : null;

function loadThemePrefs() {
  try {
    const raw = localStorage.getItem(THEME_PREFS_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    if (parsed && parsed.themeMode === 'fixed' && parsed.themeId) {
      return {
        themeId: parsed.themeId,
        themeMode: 'fixed',
      };
    }
  } catch {
    // Fall through to random theme.
  }
  return {
    themeId: pickRandomTheme().id || DEFAULT_THEME_ID,
    themeMode: 'random',
  };
}

const initialThemePrefs = loadThemePrefs();

const state = {
  owner: 'RohitKSahoo',
  syncedAt: null,
  apps: [],
  loading: true,
  isSyncingLive: false,
  loadError: null,
  search: '',
  category: null,
  tag: null,
  savedOnly: false,
  recentOnly: false,
  sort: 'newest',
  shuffleOrder: null,
  view: 'grid',
  savedIds: loadSavedSet(),
  themeId: initialThemePrefs.themeId,
  themeMode: initialThemePrefs.themeMode,
  modalAppId: null,
  aboutOpen: false,
  themesOpen: false,
  drawerOpen: false,
  toast: null,
};

let toastTimer = null;

function showToast(message) {
  state.toast = message;
  renderOverlays();
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    state.toast = null;
    renderOverlays();
  }, 2400);
}

function applyTheme() {
  const scheme = resolveActiveScheme({
    themeId: state.themeId,
    themeMode: state.themeMode,
    systemDark: darkQuery ? darkQuery.matches : true,
  });
  applyBase16Theme(scheme);
}

function persistThemePrefs() {
  try {
    localStorage.setItem(
      THEME_PREFS_KEY,
      JSON.stringify({ themeId: state.themeId, themeMode: state.themeMode })
    );
  } catch {
    // Ignore storage errors.
  }
}

function persistSaved() {
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify([...state.savedIds]));
  } catch {
    // Ignore storage quota errors.
  }
}

function getAppIdFromHash() {
  const hash = window.location.hash || '';
  const match = /^#app=([^&]+)$/.exec(hash);
  return match ? decodeURIComponent(match[1]).toLowerCase() : null;
}

function setAppHash(appId) {
  if (appId) {
    history.replaceState(null, '', `#app=${encodeURIComponent(appId)}`);
  } else if (window.location.hash.startsWith('#app=')) {
    history.replaceState(null, '', '#catalog');
  }
}

function renderEmptyCatalog(hasActiveFilters) {
  if (state.loading) {
    return `
      <div class="empty-state">
        <h3>Loading APK releases...</h3>
        <p>Checking indexed releases from ${escapeHtml(state.owner)}.</p>
      </div>
    `;
  }

  if (state.apps.length === 0) {
    return `
      <div class="empty-state">
        <h3>No APK releases indexed yet</h3>
        <p>
          ${
            state.loadError
              ? `Could not fetch releases automatically (${escapeHtml(state.loadError)}).`
              : `Run <code>npm run sync</code> before building, or pull live releases directly from github.com/${escapeHtml(state.owner)}.`
          }
        </p>
        <div class="empty-actions">
          <button type="button" class="btn-primary" data-action="sync-live-github" ${state.isSyncingLive ? 'disabled' : ''}>
            <span>${state.isSyncingLive ? 'Fetching from GitHub...' : 'Fetch live from GitHub'}</span>
          </button>
          <a class="btn-secondary" href="https://github.com/${escapeHtml(state.owner)}" target="_blank" rel="noopener noreferrer">
            <span>Open GitHub Profile ↗</span>
          </a>
        </div>
      </div>
    `;
  }

  if (hasActiveFilters) {
    return `
      <div class="empty-state">
        <h3>No matching apps</h3>
        <p>Try clearing one of your active filters or searching a different keyword.</p>
        <div class="empty-actions">
          <button type="button" class="btn-primary" data-action="reset-filters">Reset all filters</button>
        </div>
      </div>
    `;
  }

  return '';
}

function renderShell() {
  const root = document.getElementById('app');
  root.innerHTML = `
    <div id="navbar-region"></div>
    <main>
      <div id="hero-region"></div>
      <section class="catalog-section" id="catalog">
        <div class="container" id="catalog-region"></div>
      </section>
    </main>
    <footer class="footer">
      <div class="container footer-inner" id="footer-region"></div>
    </footer>
    <div id="overlays-region"></div>
  `;
}

function renderNavbarRegion() {
  const el = document.getElementById('navbar-region');
  const searchEl = document.getElementById('search-input');
  const wasFocused = searchEl && document.activeElement === searchEl;
  const selStart = wasFocused ? searchEl.selectionStart : null;
  const selEnd = wasFocused ? searchEl.selectionEnd : null;

  el.innerHTML = renderNavbar({
    totalCount: state.apps.length,
    savedCount: state.savedIds.size,
    savedOnly: state.savedOnly,
    search: state.search,
  });

  if (wasFocused) {
    const nextInput = document.getElementById('search-input');
    if (nextInput) {
      nextInput.focus();
      if (selStart !== null && selEnd !== null) {
        nextInput.setSelectionRange(selStart, selEnd);
      }
    }
  }
}

function renderHeroRegion() {
  const el = document.getElementById('hero-region');
  el.innerHTML = renderHero({
    apps: state.apps,
    categoryCounts: computeCategoryCounts(state.apps),
    popularTags: computePopularTags(state.apps, 10),
    activeCategory: state.category,
    activeTag: state.tag,
    newestApp: getNewestRelease(state.apps),
    owner: state.owner,
  });
}

function renderCatalogRegion() {
  const el = document.getElementById('catalog-region');
  const filtered = filterAndSortApps(state.apps, state);
  const categoryCounts = computeCategoryCounts(state.apps);
  const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
  const recentCount = state.apps.filter(
    (a) => a.releasedAt && new Date(a.releasedAt).getTime() >= thirtyDaysAgo
  ).length;
  const hasActiveFilters = Boolean(
    state.category || state.tag || state.savedOnly || state.recentOnly || state.search.trim()
  );

  const gridClass =
    state.view === 'compact'
      ? 'apps-grid view-compact'
      : state.view === 'list'
        ? 'apps-grid view-list'
        : 'apps-grid';

  el.innerHTML = `
    <div class="catalog-layout">
      ${renderFilterSidebar({
        savedCount: state.savedIds.size,
        savedOnly: state.savedOnly,
        categoryCounts,
        activeCategory: state.category,
        recentOnly: state.recentOnly,
        recentCount,
        hasActiveFilters,
        mobileOpen: state.drawerOpen,
      })}

      <div>
        ${renderToolbar({
          filteredCount: filtered.length,
          sort: state.sort,
          view: state.view,
          activeCategory: state.category,
          activeTag: state.tag,
          search: state.search.trim(),
        })}

        ${
          filtered.length > 0
            ? `<div class="${gridClass}">
                ${filtered
                  .map((app) =>
                    renderAppCard(app, {
                      view: state.view,
                      isSaved: state.savedIds.has(app.id),
                    })
                  )
                  .join('')}
              </div>`
            : renderEmptyCatalog(hasActiveFilters)
        }
      </div>
    </div>
  `;
}

function renderFooterRegion() {
  const el = document.getElementById('footer-region');
  el.innerHTML = `
    <span>RStore — Direct APK releases from <strong>${escapeHtml(state.owner)}</strong></span>
    <span>${
      state.syncedAt
        ? `Catalog synced ${escapeHtml(formatRelativeTime(state.syncedAt))}`
        : 'Awaiting initial GitHub sync'
    } · <a href="https://github.com/${escapeHtml(state.owner)}" target="_blank" rel="noopener noreferrer">github.com/${escapeHtml(state.owner)}</a></span>
  `;
}

function renderOverlays() {
  const el = document.getElementById('overlays-region');
  const filtered = filterAndSortApps(state.apps, state);
  const activeList = filtered.length > 0 ? filtered : state.apps;
  const modalIndex = state.modalAppId
    ? activeList.findIndex((a) => a.id === state.modalAppId)
    : -1;
  const modalApp =
    modalIndex >= 0
      ? activeList[modalIndex]
      : state.apps.find((a) => a.id === state.modalAppId) || null;

  const modalMarkup = modalApp
    ? renderAppModal({
        app: modalApp,
        index: modalIndex >= 0 ? modalIndex : 0,
        total: activeList.length || 1,
        isSaved: state.savedIds.has(modalApp.id),
      })
    : state.themesOpen
      ? renderThemesModal({
          open: state.themesOpen,
          themeId: state.themeId,
          themeMode: state.themeMode,
        })
      : renderAboutModal({
          open: state.aboutOpen,
          owner: state.owner,
          syncedAt: state.syncedAt,
          appCount: state.apps.length,
          isSyncingLive: state.isSyncingLive,
        });

  const toastMarkup = state.toast ? `<div class="toast">${escapeHtml(state.toast)}</div>` : '';
  el.innerHTML = `${modalMarkup}${toastMarkup}`;
}

function renderAll() {
  renderNavbarRegion();
  renderHeroRegion();
  renderCatalogRegion();
  renderFooterRegion();
  renderOverlays();
}

function cycleModal(delta) {
  const filtered = filterAndSortApps(state.apps, state);
  const list = filtered.length > 0 ? filtered : state.apps;
  if (list.length === 0) return;
  const currentIdx = Math.max(
    0,
    list.findIndex((a) => a.id === state.modalAppId)
  );
  const nextIdx = (currentIdx + delta + list.length) % list.length;
  state.modalAppId = list[nextIdx].id;
  setAppHash(state.modalAppId);
  renderOverlays();
}

async function runLiveSync() {
  if (state.isSyncingLive) return;
  state.isSyncingLive = true;
  state.loadError = null;
  renderCatalogRegion();
  renderOverlays();

  try {
    const payload = await fetchLiveFromGitHub(state.owner);
    state.apps = payload.apps;
    state.syncedAt = payload.syncedAt;
    showToast(`Synced ${payload.apps.length} APK app(s) from GitHub`);
  } catch (err) {
    state.loadError = err.message;
    showToast(`GitHub sync failed: ${err.message}`);
  } finally {
    state.isSyncingLive = false;
    state.loading = false;
    renderAll();
  }
}

async function loadInitialData() {
  try {
    const res = await fetch('./data/apps.json', { cache: 'no-cache' });
    if (res.ok) {
      const payload = await res.json();
      state.owner = payload.owner || state.owner;
      state.syncedAt = payload.syncedAt || null;
      state.apps = Array.isArray(payload.apps) ? payload.apps : [];
    }
  } catch {
    // Fall back to live sync if static JSON is missing.
  }

  state.loading = false;
  const hashAppId = getAppIdFromHash();
  if (hashAppId && state.apps.some((a) => a.id === hashAppId)) {
    state.modalAppId = hashAppId;
  }
  renderAll();

  if (state.apps.length === 0 && !state.syncedAt) {
    await runLiveSync();
    const afterSyncId = getAppIdFromHash();
    if (afterSyncId && state.apps.some((a) => a.id === afterSyncId)) {
      state.modalAppId = afterSyncId;
      renderOverlays();
    }
  } else {
    refreshFromEdgeApi();
  }
}

async function refreshFromEdgeApi() {
  try {
    const res = await fetch('/api/apps', { cache: 'no-cache' });
    if (!res.ok) return;
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) return;
    const payload = await res.json();
    if (!Array.isArray(payload?.apps) || payload.apps.length === 0) return;

    const currentSig = state.apps.map((a) => `${a.id}:${a.version}:${a.apkName}`).join('|');
    const nextSig = payload.apps.map((a) => `${a.id}:${a.version}:${a.apkName}`).join('|');
    state.owner = payload.owner || state.owner;
    state.syncedAt = payload.syncedAt || state.syncedAt;

    if (currentSig !== nextSig) {
      state.apps = payload.apps;
      renderAll();
    }
  } catch {
    // Ignore when /api/apps is unavailable (e.g. local static dev server).
  }
}

function handleAction(actionEl) {
  const action = actionEl.dataset.action;
  switch (action) {
    case 'reset-all':
      state.category = null;
      state.tag = null;
      state.savedOnly = false;
      state.recentOnly = false;
      state.search = '';
      renderAll();
      break;
    case 'reset-filters':
      state.category = null;
      state.tag = null;
      state.savedOnly = false;
      state.recentOnly = false;
      state.search = '';
      state.drawerOpen = false;
      renderAll();
      break;
    case 'clear-search':
      state.search = '';
      renderAll();
      break;
    case 'select-category': {
      const cat = actionEl.dataset.category || null;
      state.category = !cat || state.category === cat ? null : cat;
      state.drawerOpen = false;
      renderHeroRegion();
      renderCatalogRegion();
      if (actionEl.classList.contains('cat-box')) {
        document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
      }
      break;
    }
    case 'toggle-tag': {
      const tag = (actionEl.dataset.tag || '').toLowerCase();
      state.tag = state.tag === tag ? null : tag;
      renderHeroRegion();
      renderCatalogRegion();
      break;
    }
    case 'modal-tag': {
      const tag = (actionEl.dataset.tag || '').toLowerCase();
      state.modalAppId = null;
      setAppHash(null);
      state.tag = tag;
      renderAll();
      document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
      break;
    }
    case 'toggle-saved-only':
      state.savedOnly = !state.savedOnly;
      state.drawerOpen = false;
      renderNavbarRegion();
      renderCatalogRegion();
      break;
    case 'toggle-recent-only':
      state.recentOnly = !state.recentOnly;
      state.drawerOpen = false;
      renderCatalogRegion();
      break;
    case 'open-themes':
      state.aboutOpen = false;
      state.modalAppId = null;
      state.themesOpen = true;
      renderOverlays();
      break;
    case 'close-themes':
      state.themesOpen = false;
      renderOverlays();
      break;
    case 'set-theme-mode':
      state.themeMode = actionEl.dataset.mode === 'random' ? 'random' : 'fixed';
      if (state.themeMode === 'random') {
        state.themeId = pickRandomTheme().id;
      }
      persistThemePrefs();
      applyTheme();
      renderOverlays();
      break;
    case 'select-theme': {
      const nextId = actionEl.dataset.themeId;
      if (!nextId) return;
      state.themeId = nextId;
      state.themeMode = 'fixed';
      persistThemePrefs();
      applyTheme();
      renderOverlays();
      break;
    }
    case 'set-view':
      state.view = actionEl.dataset.view || 'grid';
      renderCatalogRegion();
      break;
    case 'shuffle-apps': {
      const ids = state.apps.map((a) => a.id);
      for (let i = ids.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [ids[i], ids[j]] = [ids[j], ids[i]];
      }
      state.shuffleOrder = ids;
      state.sort = 'shuffled';
      renderCatalogRegion();
      break;
    }
    case 'surprise-me': {
      const pool = filterAndSortApps(state.apps, state);
      const source = pool.length > 0 ? pool : state.apps;
      if (source.length === 0) {
        showToast('Sync releases first to pick a random app');
        return;
      }
      const pick = source[Math.floor(Math.random() * source.length)];
      state.modalAppId = pick.id;
      setAppHash(pick.id);
      renderOverlays();
      break;
    }
    case 'open-app': {
      const id = actionEl.dataset.id;
      if (!id) return;
      state.modalAppId = id;
      setAppHash(id);
      renderOverlays();
      break;
    }
    case 'close-modal':
      state.modalAppId = null;
      setAppHash(null);
      renderOverlays();
      break;
    case 'close-modal-backdrop':
      state.modalAppId = null;
      state.aboutOpen = false;
      state.themesOpen = false;
      setAppHash(null);
      renderOverlays();
      break;
    case 'modal-prev':
      cycleModal(-1);
      break;
    case 'modal-next':
      cycleModal(1);
      break;
    case 'toggle-save': {
      const id = actionEl.dataset.id;
      if (!id) return;
      if (state.savedIds.has(id)) {
        state.savedIds.delete(id);
        showToast('Removed from Library');
      } else {
        state.savedIds.add(id);
        showToast('Saved to Library');
      }
      persistSaved();
      renderNavbarRegion();
      renderCatalogRegion();
      renderOverlays();
      break;
    }
    case 'copy-app-link': {
      const id = actionEl.dataset.id;
      const url = `${window.location.origin}${window.location.pathname}#app=${encodeURIComponent(id)}`;
      navigator.clipboard?.writeText(url).then(
        () => showToast('Direct RStore link copied'),
        () => showToast(url)
      );
      break;
    }
    case 'open-about':
      state.aboutOpen = true;
      renderOverlays();
      break;
    case 'close-about':
      state.aboutOpen = false;
      renderOverlays();
      break;
    case 'open-drawer':
      state.drawerOpen = true;
      renderCatalogRegion();
      break;
    case 'close-drawer':
      state.drawerOpen = false;
      renderCatalogRegion();
      break;
    case 'sync-live-github':
      runLiveSync();
      break;
    case 'scroll-catalog':
      document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
      break;
    default:
      break;
  }
}

document.addEventListener('click', (event) => {
  const actionEl = event.target.closest('[data-action]');
  if (!actionEl) return;
  if (actionEl.dataset.action === 'close-modal-backdrop' && event.target !== actionEl) {
    return;
  }
  handleAction(actionEl);
});

document.addEventListener('input', (event) => {
  if (event.target.id === 'search-input') {
    state.search = event.target.value;
    renderCatalogRegion();
  }
});

document.addEventListener('change', (event) => {
  if (event.target.id === 'sort-select') {
    state.sort = event.target.value;
    renderCatalogRegion();
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
    event.preventDefault();
    document.getElementById('search-input')?.focus();
  } else if (event.key === 'Escape') {
    if (state.modalAppId || state.aboutOpen || state.themesOpen) {
      state.modalAppId = null;
      state.aboutOpen = false;
      state.themesOpen = false;
      setAppHash(null);
      renderOverlays();
    } else if (state.drawerOpen) {
      state.drawerOpen = false;
      renderCatalogRegion();
    }
  } else if (state.modalAppId && event.key === 'ArrowLeft') {
    cycleModal(-1);
  } else if (state.modalAppId && event.key === 'ArrowRight') {
    cycleModal(1);
  }
});

if (darkQuery && darkQuery.addEventListener) {
  darkQuery.addEventListener('change', () => {
    if (state.themeMode === 'system') applyTheme();
  });
}

applyTheme();
renderShell();
renderAll();
loadInitialData();

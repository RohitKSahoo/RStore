import { escapeHtml } from '../utils/format.js';

export function renderToolbar({ filteredCount, sort, view, activeCategory, activeTag, search }) {
  const chips = [];
  if (activeCategory) {
    chips.push(`
      <button type="button" class="active-chip" data-action="select-category" data-category="${escapeHtml(activeCategory)}">
        <span>cat:${escapeHtml(activeCategory)}</span>
        <span>✕</span>
      </button>
    `);
  }
  if (activeTag) {
    chips.push(`
      <button type="button" class="active-chip" data-action="toggle-tag" data-tag="${escapeHtml(activeTag)}">
        <span>#${escapeHtml(activeTag)}</span>
        <span>✕</span>
      </button>
    `);
  }
  if (search) {
    chips.push(`
      <button type="button" class="active-chip" data-action="clear-search">
        <span>"${escapeHtml(search)}"</span>
        <span>✕</span>
      </button>
    `);
  }

  return `
    <div class="toolbar">
      <div class="toolbar-left">
        <button type="button" class="tool-btn toolbar-mobile-filters" data-action="open-drawer">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z"/>
          </svg>
          <span>Filters</span>
        </button>
        <span class="toolbar-count">${filteredCount} app${filteredCount === 1 ? '' : 's'}</span>
        ${chips.join('')}
      </div>

      <div class="toolbar-right">
        <button type="button" class="tool-btn" data-action="shuffle-apps">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>
          </svg>
          <span>Shuffle</span>
        </button>

        <select id="sort-select" class="tool-select" aria-label="Sort apps">
          <option value="newest" ${sort === 'newest' ? 'selected' : ''}>Newest release</option>
          <option value="name" ${sort === 'name' ? 'selected' : ''}>Name A–Z</option>
          <option value="downloads" ${sort === 'downloads' ? 'selected' : ''}>Most downloads</option>
          <option value="size" ${sort === 'size' ? 'selected' : ''}>Smallest APK</option>
          ${sort === 'shuffled' ? '<option value="shuffled" selected>Shuffled</option>' : ''}
        </select>

        <div class="view-switcher" role="group" aria-label="View layout">
          <button
            type="button"
            class="view-btn ${view === 'grid' ? 'is-active' : ''}"
            data-action="set-view"
            data-view="grid"
            title="Window Grid"
            aria-label="Window Grid"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
              <rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>
            </svg>
          </button>
          <button
            type="button"
            class="view-btn ${view === 'compact' ? 'is-active' : ''}"
            data-action="set-view"
            data-view="compact"
            title="Compact Grid"
            aria-label="Compact Grid"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="3" width="5" height="5"/><rect x="10" y="3" width="5" height="5"/><rect x="17" y="3" width="4" height="5"/>
              <rect x="3" y="10" width="5" height="5"/><rect x="10" y="10" width="5" height="5"/><rect x="17" y="10" width="4" height="5"/>
            </svg>
          </button>
          <button
            type="button"
            class="view-btn ${view === 'list' ? 'is-active' : ''}"
            data-action="set-view"
            data-view="list"
            title="List View"
            aria-label="List View"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  `;
}

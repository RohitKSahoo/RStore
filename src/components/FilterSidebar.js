import { CATEGORY_META } from '../utils/catalog.js';
import { escapeHtml } from '../utils/format.js';

export function renderFilterSidebar({
  savedCount,
  savedOnly,
  categoryCounts,
  activeCategory,
  recentOnly,
  recentCount,
  hasActiveFilters,
  mobileOpen,
}) {
  const categories = Object.values(CATEGORY_META);

  return `
    ${mobileOpen ? `<div class="drawer-backdrop" data-action="close-drawer"></div>` : ''}
    <aside class="sidebar ${mobileOpen ? 'is-open' : ''}" aria-label="Filters">
      <div class="sidebar-header-mobile">
        <span class="sidebar-kicker">FILTERS</span>
        <button type="button" class="nav-btn nav-btn-icon" data-action="close-drawer" aria-label="Close filters">✕</button>
      </div>

      <div class="sidebar-title-row">
        <h2 class="sidebar-kicker">FILTERS</h2>
        ${
          hasActiveFilters
            ? `<button type="button" class="sidebar-clear" data-action="reset-filters">Reset all</button>`
            : ''
        }
      </div>

      <div class="filter-group">
        <span class="filter-group-label">YOUR LIBRARY</span>
        <button
          type="button"
          class="filter-item filter-item-boxed ${savedOnly ? 'is-active' : ''}"
          data-action="toggle-saved-only"
        >
          <span class="filter-item-left">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="${savedOnly ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2">
              <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>
            </svg>
            <span>Saved only</span>
          </span>
          <span class="filter-count">${savedCount}</span>
        </button>
      </div>

      <div class="filter-group">
        <span class="filter-group-label">CATEGORY</span>
        ${categories
          .map((cat) => {
            const count = categoryCounts[cat.id] || 0;
            const isActive = activeCategory === cat.id;
            return `
              <button
                type="button"
                class="filter-item ${isActive ? 'is-active' : ''}"
                data-action="select-category"
                data-category="${cat.id}"
              >
                <span class="filter-item-left">
                  <span class="cat-swatch" style="background: var(${cat.colorVar});"></span>
                  <span>${escapeHtml(cat.label)}</span>
                </span>
                <span class="filter-count">${count}</span>
              </button>
            `;
          })
          .join('')}
      </div>

      <div class="filter-group">
        <span class="filter-group-label">RELEASE WINDOW</span>
        <button
          type="button"
          class="filter-item filter-item-boxed ${recentOnly ? 'is-active' : ''}"
          data-action="toggle-recent-only"
        >
          <span>Updated last 30 days</span>
          <span class="filter-count">${recentCount}</span>
        </button>
      </div>
    </aside>
  `;
}

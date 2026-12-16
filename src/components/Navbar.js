import { escapeHtml } from '../utils/format.js';

export function renderNavbar({ totalCount, savedCount, savedOnly, search, theme }) {
  const themeIcon =
    theme === 'light'
      ? `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`
      : `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`;

  return `
    <header class="navbar">
      <div class="container navbar-inner">
        <a href="#top" class="brand" data-action="reset-all">
          <span class="brand-mark" aria-hidden="true">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <path d="M12 4v11m0 0-4-4m4 4 4-4M4 19h16"/>
            </svg>
          </span>
          <span>RStore</span>
        </a>

        <div class="nav-search-wrap">
          <svg class="nav-search-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
          </svg>
          <input
            id="search-input"
            class="nav-search-input"
            type="search"
            value="${escapeHtml(search)}"
            placeholder="Search ${totalCount} APK releases, tags, repos..."
            aria-label="Search apps"
          />
          <span class="nav-search-kbd" aria-hidden="true">/</span>
        </div>

        <nav class="nav-actions" aria-label="Primary actions">
          <button type="button" class="nav-btn" data-action="open-about">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/><path d="M12 16v-4m0-4h.01"/>
            </svg>
            <span class="nav-btn-label-hide">About</span>
          </button>

          <button type="button" class="nav-btn ${savedOnly ? 'is-active' : ''}" data-action="toggle-saved-only">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="${savedOnly ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2">
              <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>
            </svg>
            <span class="nav-btn-label-hide">Library</span>
            <span class="nav-count">${savedCount}</span>
          </button>

          <button
            type="button"
            class="nav-btn nav-btn-icon"
            data-action="toggle-theme"
            title="Switch color theme"
            aria-label="Switch color theme"
          >
            ${themeIcon}
          </button>

          <a
            class="nav-btn nav-btn-cta"
            href="https://github.com/RohitKSahoo"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>GitHub</span>
          </a>
        </nav>
      </div>
    </header>
  `;
}

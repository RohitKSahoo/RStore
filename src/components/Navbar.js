import { escapeHtml } from '../utils/format.js';

export function renderNavbar({ totalCount, savedCount, savedOnly, search }) {
  const themeIcon = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>`;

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
            data-action="open-themes"
            title="Themes"
            aria-label="Open themes"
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

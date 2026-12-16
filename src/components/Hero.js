import { CATEGORY_META } from '../utils/catalog.js';
import { escapeHtml, formatRelativeTime } from '../utils/format.js';

export function renderHero({
  apps,
  categoryCounts,
  popularTags,
  activeCategory,
  activeTag,
  newestApp,
  owner,
}) {
  const categories = Object.values(CATEGORY_META);
  const statusLine = newestApp
    ? `newest APK (${escapeHtml(newestApp.name)} ${escapeHtml(newestApp.version)}) released ${formatRelativeTime(newestApp.releasedAt)}`
    : `connected to github.com/${escapeHtml(owner)} releases`;

  return `
    <section class="hero" id="top">
      <div class="container">
        <div class="hero-grid">
          <div>
            <h1 class="hero-title">
              All apps by<br />
              <span class="hero-title-outline">${escapeHtml(owner)}</span>
            </h1>
            <p class="hero-subtitle">
              A unified directory of ${apps.length} Android builds from
              <strong>${escapeHtml(owner)}</strong> — connected directly to GitHub Releases.
              One click to download the latest APK, no hunting through repo pages.
            </p>
            <div class="hero-actions">
              <button type="button" class="btn-primary" data-action="surprise-me">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>
                </svg>
                <span>Surprise me</span>
              </button>
              <a
                class="btn-secondary"
                href="#catalog"
                data-action="scroll-catalog"
              >
                <span>Browse all apps</span>
              </a>
            </div>
            <div class="hero-status">
              <span class="status-dot" aria-hidden="true"></span>
              <span>${statusLine}</span>
            </div>
          </div>

          <div class="hero-categories" aria-label="Categories">
            <button
              type="button"
              class="cat-box ${activeCategory === null ? 'is-active' : ''}"
              data-action="select-category"
              data-category=""
            >
              <div class="cat-box-head">
                <span class="cat-box-title">All Releases</span>
                <span class="cat-box-count">${apps.length}</span>
              </div>
              <p class="cat-box-desc">Every Android app with a direct GitHub APK release</p>
            </button>
            ${categories
              .map((cat) => {
                const count = categoryCounts[cat.id] || 0;
                const isActive = activeCategory === cat.id;
                return `
                  <button
                    type="button"
                    class="cat-box ${isActive ? 'is-active' : ''}"
                    data-action="select-category"
                    data-category="${cat.id}"
                  >
                    <div class="cat-box-head">
                      <span class="cat-box-title">${escapeHtml(cat.label)}</span>
                      <span class="cat-box-count">${count}</span>
                    </div>
                    <p class="cat-box-desc">${escapeHtml(cat.description)}</p>
                  </button>
                `;
              })
              .join('')}
          </div>
        </div>

        ${
          popularTags.length > 0
            ? `
          <div class="tags-strip" aria-label="Popular tags">
            <span class="tags-strip-label">POPULAR TAGS</span>
            ${popularTags
              .map(
                ({ tag, count }) => `
                <button
                  type="button"
                  class="tag-pill ${activeTag === tag ? 'is-active' : ''}"
                  data-action="toggle-tag"
                  data-tag="${escapeHtml(tag)}"
                >
                  <span>${escapeHtml(tag)}</span>
                  <span class="tag-pill-count">${count}</span>
                </button>
              `
              )
              .join('')}
          </div>
        `
            : ''
        }
      </div>
    </section>
  `;
}

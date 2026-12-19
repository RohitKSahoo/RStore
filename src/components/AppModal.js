import {
  escapeHtml,
  formatBytes,
  formatDate,
  formatNumber,
  formatReleaseNotesHtml,
  getCategoryMeta,
} from '../utils/format.js';
import { renderAppPreview } from './AppCard.js';

export function renderAppModal({ app, index, total, isSaved }) {
  if (!app) return '';
  const catMeta = getCategoryMeta(app.category);

  return `
    <div class="modal-backdrop" data-action="close-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="modal-app-title">
      <div class="modal-panel">
        <div class="modal-header">
          <div>
            <h2 id="modal-app-title" class="modal-title">${escapeHtml(app.name)}</h2>
            <div class="modal-sub">${escapeHtml(app.fullName || app.repo)} • ${escapeHtml(app.apkName)}</div>
          </div>
          <div class="modal-nav">
            <button type="button" class="nav-btn nav-btn-icon" data-action="modal-prev" title="Previous app" aria-label="Previous app">‹</button>
            <span class="modal-nav-counter">${index + 1} / ${total}</span>
            <button type="button" class="nav-btn nav-btn-icon" data-action="modal-next" title="Next app" aria-label="Next app">›</button>
            <button type="button" class="nav-btn nav-btn-icon" data-action="close-modal" title="Close" aria-label="Close modal">✕</button>
          </div>
        </div>

        <div class="modal-body">
          <div class="modal-preview">
            ${renderAppPreview(app, catMeta)}
          </div>

          <p class="modal-desc">${escapeHtml(app.description)}</p>

          ${
            app.releaseNotes
              ? `
            <div class="modal-notes">
              <div class="modal-notes-label">LATEST RELEASE NOTES (${escapeHtml(app.version)})</div>
              <div class="modal-notes-body">${formatReleaseNotesHtml(app.releaseNotes)}</div>
            </div>
          `
              : ''
          }

          <div class="modal-actions">
            <a class="btn-primary" href="${escapeHtml(app.apkUrl)}" download="${escapeHtml(app.apkName)}">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                <path d="M12 4v12m0 0-4-4m4 4 4-4M4 20h16"/>
              </svg>
              <span>Download APK (${escapeHtml(formatBytes(app.apkSize))})</span>
            </a>

            <a class="btn-secondary" href="${escapeHtml(app.repoUrl)}" target="_blank" rel="noopener noreferrer">
              <span>GitHub Repo ↗</span>
            </a>

            <a class="btn-secondary" href="${escapeHtml(app.releaseUrl)}" target="_blank" rel="noopener noreferrer">
              <span>Release Page ↗</span>
            </a>

            <button type="button" class="btn-secondary" data-action="toggle-save" data-id="${escapeHtml(app.id)}">
              <span>${isSaved ? 'Saved ✓' : 'Save'}</span>
            </button>

            <button type="button" class="btn-secondary" data-action="copy-app-link" data-id="${escapeHtml(app.id)}">
              <span>Copy link</span>
            </button>
          </div>

          ${
            Array.isArray(app.tags) && app.tags.length > 0
              ? `
            <div>
              <div class="modal-tags-label">TAGS</div>
              <div class="modal-tags-row">
                ${app.tags
                  .map(
                    (tag) => `
                  <button type="button" class="tag-pill" data-action="modal-tag" data-tag="${escapeHtml(tag)}">
                    ${escapeHtml(tag)}
                  </button>
                `
                  )
                  .join('')}
              </div>
            </div>
          `
              : ''
          }

          <div class="meta-table">
            <div class="meta-cell">
              <span class="meta-label">CATEGORY</span>
              <span class="meta-cat-pill" style="background: var(${catMeta.colorVar});">${escapeHtml(catMeta.label)}</span>
            </div>
            <div class="meta-cell">
              <span class="meta-label">VERSION</span>
              <span class="meta-value">${escapeHtml(app.version)}</span>
            </div>
            <div class="meta-cell">
              <span class="meta-label">APK SIZE</span>
              <span class="meta-value">${escapeHtml(formatBytes(app.apkSize))}</span>
            </div>
            <div class="meta-cell">
              <span class="meta-label">RELEASED</span>
              <span class="meta-value">${escapeHtml(formatDate(app.releasedAt))}</span>
            </div>
            <div class="meta-cell">
              <span class="meta-label">DOWNLOADS</span>
              <span class="meta-value">${escapeHtml(formatNumber(app.downloadCount))}</span>
            </div>
            <div class="meta-cell">
              <span class="meta-label">STARS</span>
              <span class="meta-value">${escapeHtml(formatNumber(app.stars))}</span>
            </div>
            <div class="meta-cell">
              <span class="meta-label">LICENSE</span>
              <span class="meta-value">${escapeHtml(app.license || '—')}</span>
            </div>
            <div class="meta-cell">
              <span class="meta-label">APP ID</span>
              <span class="meta-value">${escapeHtml(app.id)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

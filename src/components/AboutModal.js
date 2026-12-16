import { escapeHtml, formatDate, formatRelativeTime } from '../utils/format.js';

export function renderAboutModal({ open, owner, syncedAt, appCount, isSyncingLive }) {
  if (!open) return '';

  return `
    <div class="modal-backdrop" data-action="close-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="about-title">
      <div class="modal-panel" style="max-width: 580px;">
        <div class="modal-header">
          <div>
            <h2 id="about-title" class="modal-title">About RStore</h2>
            <div class="modal-sub">github.com/${escapeHtml(owner)} • Direct APK Directory</div>
          </div>
          <button type="button" class="nav-btn nav-btn-icon" data-action="close-about" aria-label="Close">✕</button>
        </div>
        <div class="modal-body">
          <p class="modal-desc">
            <strong>RStore</strong> automatically indexes every public repository under
            <strong>${escapeHtml(owner)}</strong> that publishes an <code>.apk</code> asset in its
            latest GitHub Release. Click any <strong>Download APK</strong> button to grab the build
            directly without navigating through GitHub release pages.
          </p>
          <div class="meta-table" style="grid-template-columns: repeat(2, minmax(0, 1fr));">
            <div class="meta-cell">
              <span class="meta-label">INDEXED APPS</span>
              <span class="meta-value">${appCount}</span>
            </div>
            <div class="meta-cell">
              <span class="meta-label">LAST SYNCED</span>
              <span class="meta-value">${syncedAt ? `${formatDate(syncedAt)} (${formatRelativeTime(syncedAt)})` : 'Not synced yet'}</span>
            </div>
          </div>
          <div class="modal-actions">
            <button type="button" class="btn-primary" data-action="sync-live-github" ${isSyncingLive ? 'disabled' : ''}>
              <span>${isSyncingLive ? 'Syncing from GitHub...' : 'Refresh live from GitHub'}</span>
            </button>
            <a
              class="btn-secondary"
              href="https://github.com/${escapeHtml(owner)}"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>Visit GitHub Profile ↗</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  `;
}

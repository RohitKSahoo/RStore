import { escapeHtml, formatBytes, formatRelativeTime, getCategoryMeta } from '../utils/format.js';

function getMonogram(name) {
  const parts = String(name || 'R').trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return String(name || 'R').slice(0, 2).toUpperCase();
}

export function renderAppPreview(app, catMeta) {
  const fallbackMarkup = `
    <div class="card-preview-fallback">
      <div class="preview-badge-row">
        <span>${escapeHtml(catMeta.label.toUpperCase())}</span>
        <span class="preview-apk-pill">${escapeHtml(formatBytes(app.apkSize))} APK</span>
      </div>
      <div class="preview-center">
        <div class="preview-monogram" style="background: var(${catMeta.colorVar});">
          ${escapeHtml(getMonogram(app.name))}
        </div>
        <div class="preview-title-block">
          <div class="preview-title-name">${escapeHtml(app.name)}</div>
          <div class="preview-title-file">${escapeHtml(app.apkName)}</div>
        </div>
      </div>
      <div class="preview-badge-row">
        <span>${escapeHtml(app.version)}</span>
        <span>${escapeHtml(formatRelativeTime(app.releasedAt))}</span>
      </div>
    </div>
  `;

  if (app.image) {
    return `
      <img
        src="${escapeHtml(app.image)}"
        alt="${escapeHtml(app.name)} preview"
        loading="lazy"
        onerror="this.style.display='none';this.nextElementSibling.style.display='flex';"
      />
      ${fallbackMarkup.replace('<div class="card-preview-fallback">', '<div class="card-preview-fallback" style="display:none;">')}
    `;
  }

  return fallbackMarkup;
}

export function renderAppCard(app, { view, isSaved }) {
  const catMeta = getCategoryMeta(app.category);
  const saveIcon = `
    <svg width="14" height="14" viewBox="0 0 24 24" fill="${isSaved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2">
      <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>
    </svg>
  `;
  const downloadIcon = `
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
      <path d="M12 4v12m0 0-4-4m4 4 4-4M4 20h16"/>
    </svg>
  `;
  const githubIcon = `
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65S8.93 17.38 9 18v4"/>
      <path d="M9 18c-4.51 2-5-2-7-2"/>
    </svg>
  `;

  if (view === 'list') {
    return `
      <article class="app-card is-list">
        <div class="list-accent-rail" style="background: var(${catMeta.colorVar});"></div>
        <div class="card-body">
          <div class="list-main">
            <div class="card-title-row">
              <h3 class="card-title" data-action="open-app" data-id="${escapeHtml(app.id)}">${escapeHtml(app.name)}</h3>
              <span class="card-version">${escapeHtml(app.version)}</span>
            </div>
            <p class="card-desc">${escapeHtml(app.description)}</p>
            <div class="card-meta-line">
              <span>${escapeHtml(app.repo)}</span>
              <span>•</span>
              <span>${escapeHtml(formatBytes(app.apkSize))}</span>
              <span>•</span>
              <span>${escapeHtml(formatRelativeTime(app.releasedAt))}</span>
            </div>
          </div>

          <div class="card-actions">
            <a class="btn-apk" href="${escapeHtml(app.apkUrl)}" download="${escapeHtml(app.apkName)}">
              ${downloadIcon}
              <span>Download APK</span>
            </a>
            <a
              class="btn-icon-box"
              href="${escapeHtml(app.repoUrl)}"
              target="_blank"
              rel="noopener noreferrer"
              title="Open GitHub repository"
              aria-label="Open GitHub repository"
            >
              ${githubIcon}
            </a>
            <button
              type="button"
              class="btn-icon-box ${isSaved ? 'is-saved' : ''}"
              data-action="toggle-save"
              data-id="${escapeHtml(app.id)}"
              title="${isSaved ? 'Remove from Library' : 'Save to Library'}"
              aria-label="Save app"
            >
              ${saveIcon}
            </button>
          </div>
        </div>
      </article>
    `;
  }

  return `
    <article class="app-card">
      <div
        class="window-bar"
        style="background: var(${catMeta.colorVar});"
        data-action="open-app"
        data-id="${escapeHtml(app.id)}"
      >
        <div class="window-dots" aria-hidden="true">
          <span></span><span></span><span></span>
        </div>
        <div class="window-address">
          <span class="window-address-repo">${escapeHtml(app.fullName || app.repo)}</span>
          <span class="window-address-ver">${escapeHtml(app.version)}</span>
        </div>
      </div>

      ${
        view === 'grid'
          ? `
        <div class="card-preview" data-action="open-app" data-id="${escapeHtml(app.id)}">
          ${renderAppPreview(app, catMeta)}
        </div>
      `
          : ''
      }

      <div class="card-body">
        <div class="card-title-row">
          <h3 class="card-title" data-action="open-app" data-id="${escapeHtml(app.id)}">${escapeHtml(app.name)}</h3>
          <span class="card-version">${escapeHtml(formatBytes(app.apkSize))}</span>
        </div>
        <p class="card-desc">${escapeHtml(app.description)}</p>
        <div class="card-meta-line">
          <span>${escapeHtml(catMeta.label)}</span>
          <span>•</span>
          <span>${escapeHtml(formatRelativeTime(app.releasedAt))}</span>
        </div>

        <div class="card-actions">
          <a class="btn-apk" href="${escapeHtml(app.apkUrl)}" download="${escapeHtml(app.apkName)}">
            ${downloadIcon}
            <span>Download APK</span>
          </a>
          <a
            class="btn-icon-box"
            href="${escapeHtml(app.repoUrl)}"
            target="_blank"
            rel="noopener noreferrer"
            title="Open GitHub repository"
            aria-label="Open GitHub repository"
          >
            ${githubIcon}
          </a>
          <button
            type="button"
            class="btn-icon-box ${isSaved ? 'is-saved' : ''}"
            data-action="toggle-save"
            data-id="${escapeHtml(app.id)}"
            title="${isSaved ? 'Remove from Library' : 'Save to Library'}"
            aria-label="Save app"
          >
            ${saveIcon}
          </button>
        </div>
      </div>
    </article>
  `;
}

import { escapeHtml } from '../utils/format.js';
import { BASE16_THEMES } from '../utils/themes.js';

export function renderThemesModal({ open, themeId, themeMode }) {
  if (!open) return '';

  return `
    <div class="modal-backdrop" data-action="close-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="themes-title">
      <div class="modal-panel themes-modal-panel">
        <div class="modal-header">
          <div>
            <h2 id="themes-title" class="modal-title">Themes</h2>
            <div class="modal-sub">Any base16 scheme works — the whole interface is built from its sixteen colours.</div>
          </div>
          <button type="button" class="nav-btn nav-btn-icon" data-action="close-themes" aria-label="Close themes">✕</button>
        </div>

        <div class="modal-body">
          <div class="themes-mode-row" role="group" aria-label="Theme mode">
            <button
              type="button"
              class="themes-mode-btn ${themeMode === 'system' ? 'is-active' : ''}"
              data-action="set-theme-mode"
              data-mode="system"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="2" y="3" width="20" height="14" rx="1"/><path d="M8 21h8m-4-4v4"/>
              </svg>
              <span>Follow system</span>
            </button>
            <button
              type="button"
              class="themes-mode-btn ${themeMode === 'fixed' ? 'is-active' : ''}"
              data-action="set-theme-mode"
              data-mode="fixed"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>
              </svg>
              <span>Always one theme</span>
            </button>
          </div>

          <div class="themes-grid">
            ${BASE16_THEMES.map((t) => {
              const p = t.palette;
              const isSelected = themeId === t.id;
              return `
                <button
                  type="button"
                  class="theme-card ${isSelected ? 'is-active' : ''}"
                  data-action="select-theme"
                  data-theme-id="${escapeHtml(t.id)}"
                >
                  <div class="theme-mini-preview" style="background:${p[0]}; border-color:${p[2]};">
                    <div class="theme-mini-frame" style="background:${p[1]}; border-color:${p[3]};">
                      <span class="theme-mini-bar-accent" style="background:${p[13]};"></span>
                      <span class="theme-mini-bar" style="background:${p[5]};"></span>
                      <span class="theme-mini-bar short" style="background:${p[4]};"></span>
                      <div class="theme-mini-dots">
                        <span style="background:${p[10]};"></span>
                        <span style="background:${p[11]};"></span>
                        <span style="background:${p[14]};"></span>
                      </div>
                    </div>
                  </div>
                  <div class="theme-card-meta">
                    <div class="theme-card-name">${escapeHtml(t.name)}</div>
                    <div class="theme-card-author">${escapeHtml(t.author)}</div>
                  </div>
                  <div class="theme-swatches" aria-hidden="true">
                    ${p.map((hex) => `<span style="background:${hex};"></span>`).join('')}
                  </div>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAppEntry,
  extractPreviewImage,
  formatRepoTitle,
  inferCategory,
  pickApkAsset,
  sanitizeReleaseNotes,
} from '../scripts/sync-releases.mjs';
import {
  computeCategoryCounts,
  computePopularTags,
  filterAndSortApps,
  getNewestRelease,
} from '../src/utils/catalog.js';
import { formatBytes, formatReleaseNotesHtml, sanitizeReleaseNotesText } from '../src/utils/format.js';
import { BASE16_THEMES, pickRandomTheme, resolveActiveScheme } from '../src/utils/themes.js';

test('pickApkAsset selects the apk file and ignores non-apk assets', () => {
  const asset = pickApkAsset([
    { name: 'checksums.txt', browser_download_url: 'https://example.com/checksums.txt' },
    { name: 'app-v1.apk', browser_download_url: 'https://example.com/app-v1.apk', size: 1024 },
  ]);
  assert.equal(asset?.name, 'app-v1.apk');
  assert.equal(pickApkAsset([{ name: 'source.zip', browser_download_url: 'https://example.com/source.zip' }]), null);
});

test('formatRepoTitle humanizes kebab and snake repository names while keeping PascalCase brands', () => {
  assert.equal(formatRepoTitle('pocket-beat-player'), 'Pocket Beat Player');
  assert.equal(formatRepoTitle('SoSafe'), 'SoSafe');
});

test('inferCategory routes repos into sensible categories', () => {
  assert.equal(inferCategory({ name: 'flute-audio-player', topics: ['music'] }), 'media');
  assert.equal(inferCategory({ name: 'adb-inspector', description: 'Debug tool' }), 'developer');
  assert.equal(inferCategory({ name: 'misc-helper', description: 'Handy tool' }), 'utilities');
});

test('extractPreviewImage skips badges and resolves relative paths', () => {
  const md = `
    ![build](https://img.shields.io/badge/build-passing-green)
    ![screenshot](./assets/screen.png)
  `;
  assert.equal(
    extractPreviewImage(md, 'RohitKSahoo', 'demo-app', 'main'),
    'https://raw.githubusercontent.com/RohitKSahoo/demo-app/main/assets/screen.png'
  );
});

test('sanitizeReleaseNotes strips markdown noise and truncates cleanly', () => {
  const notes = sanitizeReleaseNotes('## Changelog\n- Added **dark mode** [PR](https://github.com/a/b)');
  assert.equal(notes, 'Changelog\n- Added dark mode PR');
});

test('buildAppEntry builds normalized metadata with overrides', () => {
  const entry = buildAppEntry(
    {
      name: 'focus-timer',
      full_name: 'RohitKSahoo/focus-timer',
      description: 'Pomodoro app',
      topics: ['focus', 'android'],
      html_url: 'https://github.com/RohitKSahoo/focus-timer',
      stargazers_count: 14,
      pushed_at: '2026-12-01T10:00:00Z',
      license: { spdx_id: 'MIT' },
    },
    {
      tag_name: 'v1.2.0',
      published_at: '2026-12-10T10:00:00Z',
      html_url: 'https://github.com/RohitKSahoo/focus-timer/releases/tag/v1.2.0',
      body: 'Bug fixes',
    },
    {
      name: 'focus-timer-v1.2.0.apk',
      size: 5242880,
      download_count: 42,
      browser_download_url: 'https://github.com/RohitKSahoo/focus-timer/releases/download/v1.2.0/focus-timer-v1.2.0.apk',
    },
    { name: 'Focus Timer Pro' }
  );

  assert.equal(entry.name, 'Focus Timer Pro');
  assert.equal(entry.category, 'productivity');
  assert.equal(entry.apkSize, 5242880);
  assert.equal(entry.license, 'MIT');
});

test('catalog filtering, sorting, counts, and byte formatting work cleanly', () => {
  const apps = [
    {
      id: 'alpha',
      repo: 'alpha',
      name: 'Alpha',
      description: 'Audio tool',
      category: 'media',
      tags: ['audio', 'android'],
      apkSize: 4096,
      downloadCount: 10,
      releasedAt: '2026-12-01T00:00:00Z',
    },
    {
      id: 'beta',
      repo: 'beta',
      name: 'Beta',
      description: 'Notes utility',
      category: 'productivity',
      tags: ['notes', 'android'],
      apkSize: 2048,
      downloadCount: 50,
      releasedAt: '2026-12-15T00:00:00Z',
    },
  ];

  assert.equal(formatBytes(5242880), '5.0 MB');
  assert.equal(getNewestRelease(apps)?.id, 'beta');
  assert.equal(computeCategoryCounts(apps).media, 1);
  assert.equal(computePopularTags(apps, 5)[0].tag, 'android');

  const filtered = filterAndSortApps(apps, {
    search: 'notes',
    category: null,
    tag: null,
    savedOnly: false,
    recentOnly: false,
    savedIds: new Set(),
    sort: 'newest',
  });
  assert.deepEqual(
    filtered.map((a) => a.id),
    ['beta']
  );

  const bySize = filterAndSortApps(apps, { sort: 'size' });
  assert.deepEqual(
    bySize.map((a) => a.id),
    ['beta', 'alpha']
  );
});

test('BASE16_THEMES all have 16 valid hex colours and resolveActiveScheme follows system mode', () => {
  assert.equal(BASE16_THEMES.length, 16);
  for (const scheme of BASE16_THEMES) {
    assert.equal(scheme.palette.length, 16, `${scheme.id} must have 16 colours`);
    for (const hex of scheme.palette) {
      assert.match(hex, /^#[0-9a-f]{6}$/i);
    }
  }

  assert.equal(
    resolveActiveScheme({ themeId: 'gruvbox-dark-hard', themeMode: 'system', systemDark: false }).id,
    'gruvbox-light-hard'
  );
  assert.equal(
    resolveActiveScheme({ themeId: 'gruvbox-dark-hard', themeMode: 'fixed', systemDark: false }).id,
    'gruvbox-dark-hard'
  );
  assert.equal(pickRandomTheme(null, () => 0).id, BASE16_THEMES[0].id);
  assert.equal(pickRandomTheme(null, () => 0.99).id, BASE16_THEMES[BASE16_THEMES.length - 1].id);
  assert.equal(pickRandomTheme(true, () => 0).variant, 'dark');
  assert.equal(pickRandomTheme(false, () => 0.99).variant, 'light');
});

test('formatReleaseNotesHtml removes markdown symbols and builds clean list/heading HTML', () => {
  const raw = '### Features\n- **Quick Settings Tile**: Toggle Sifer\n- `Fast` & *clean* <script>';
  const html = formatReleaseNotesHtml(raw);
  assert.ok(!html.includes('###'));
  assert.ok(!html.includes('**'));
  assert.ok(!html.includes('`'));
  assert.ok(!html.includes('<script>'));
  assert.ok(html.includes('<div class="notes-heading">Features</div>'));
  assert.ok(html.includes('<strong>Quick Settings Tile</strong>'));
  assert.ok(html.includes('&lt;script&gt;'));

  const plain = sanitizeReleaseNotesText(raw);
  assert.ok(!plain.includes('###'));
  assert.ok(!plain.includes('**'));
});

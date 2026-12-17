export const BASE16_THEMES = [
  {
    id: 'brutalist-paper',
    name: 'Brutalist Paper',
    author: 'Tabworthy',
    variant: 'light',
    pairId: 'brutalist-noir',
    palette: [
      '#f4efe4', '#ebe4d3', '#dcd3be', '#7b7363',
      '#585144', '#1f1c16', '#14120e', '#090806',
      '#c94a38', '#d47a2c', '#c89b2b', '#4d8b55',
      '#3c7a89', '#3b66d6', '#7b52ab', '#9c5a3c',
    ],
  },
  {
    id: 'brutalist-noir',
    name: 'Brutalist Noir',
    author: 'Tabworthy',
    variant: 'dark',
    pairId: 'brutalist-paper',
    palette: [
      '#0e0e0c', '#171714', '#2b2a24', '#8b8676',
      '#b6b09f', '#ece7d8', '#f5f2e8', '#ffffff',
      '#e56b55', '#e5994e', '#dfc06b', '#79c282',
      '#6db9c9', '#5a8ef2', '#b18ae6', '#c97e5d',
    ],
  },
  {
    id: 'whisper-light',
    name: 'Whisper Light',
    author: 'Tabworthy',
    variant: 'light',
    pairId: 'whisper-dark',
    palette: [
      '#f6f7f9', '#ffffff', '#dde1ea', '#6f7787',
      '#4b5364', '#161a23', '#0d1017', '#06080c',
      '#cf5a5a', '#d68247', '#bfa042', '#389e6b',
      '#3b90a6', '#4d6fd6', '#8a63c7', '#9c6854',
    ],
  },
  {
    id: 'whisper-dark',
    name: 'Whisper Dark',
    author: 'Tabworthy',
    variant: 'dark',
    pairId: 'whisper-light',
    palette: [
      '#0d0f14', '#141720', '#262b38', '#6c7587',
      '#a1aab8', '#e5e9f0', '#f2f4f8', '#ffffff',
      '#e6a9a3', '#e5ad82', '#f0c987', '#7dd3a8',
      '#93d5e5', '#9ab0e6', '#c5a8f0', '#c79284',
    ],
  },
  {
    id: 'default-dark',
    name: 'Default Dark',
    author: 'Chris Kempson',
    variant: 'dark',
    pairId: 'default-light',
    palette: [
      '#181818', '#282828', '#383838', '#585858',
      '#b8b8b8', '#d8d8d8', '#e8e8e8', '#f8f8f8',
      '#ab4642', '#dc9656', '#f7ca88', '#a1b56c',
      '#86c1b9', '#7cafc2', '#ba8baf', '#a16946',
    ],
  },
  {
    id: 'default-light',
    name: 'Default Light',
    author: 'Chris Kempson',
    variant: 'light',
    pairId: 'default-dark',
    palette: [
      '#f8f8f8', '#e8e8e8', '#d8d8d8', '#787878',
      '#585858', '#383838', '#282828', '#181818',
      '#ab4642', '#dc9656', '#d89b3c', '#749440',
      '#4f968d', '#4982a1', '#95618a', '#8c5534',
    ],
  },
  {
    id: 'vscode-dark',
    name: 'VS Code Dark+',
    author: 'Microsoft',
    variant: 'dark',
    pairId: 'vscode-light',
    palette: [
      '#1e1e1e', '#252526', '#333333', '#7f848e',
      '#abb2bf', '#d4d4d4', '#e5e5e5', '#ffffff',
      '#f44747', '#ce9178', '#dcdcaa', '#6a9955',
      '#4ec9b0', '#569cd6', '#c586c0', '#d7ba7d',
    ],
  },
  {
    id: 'vscode-light',
    name: 'VS Code Light+',
    author: 'Microsoft',
    variant: 'light',
    pairId: 'vscode-dark',
    palette: [
      '#ffffff', '#f3f3f3', '#e0e0e0', '#6e7681',
      '#4a5058', '#24292f', '#1b1f23', '#000000',
      '#cd3131', '#a31515', '#795e26', '#008000',
      '#267f99', '#0000ff', '#af00db', '#811f3f',
    ],
  },
  {
    id: 'gruvbox-dark-hard',
    name: 'Gruvbox Dark Hard',
    author: 'Dawid Kurek',
    variant: 'dark',
    pairId: 'gruvbox-light-hard',
    palette: [
      '#1d2021', '#282828', '#3c3836', '#7c6f64',
      '#bdae93', '#ebdbb2', '#fbf1c7', '#fbf1c7',
      '#fb4934', '#fe8019', '#fabd2f', '#b8bb26',
      '#8ec07c', '#83a598', '#d3869b', '#d65d0e',
    ],
  },
  {
    id: 'gruvbox-light-hard',
    name: 'Gruvbox Light Hard',
    author: 'Dawid Kurek',
    variant: 'light',
    pairId: 'gruvbox-dark-hard',
    palette: [
      '#f9f5d7', '#f2e5bc', '#d5c4a1', '#7c6f64',
      '#504945', '#3c3836', '#282828', '#1d2021',
      '#9d0006', '#af3a03', '#b57614', '#79740e',
      '#427b58', '#076678', '#8f3f71', '#af3a03',
    ],
  },
  {
    id: 'nord',
    name: 'Nord',
    author: 'arcticicestudio',
    variant: 'dark',
    pairId: 'whisper-light',
    palette: [
      '#2e3440', '#3b4252', '#434c5e', '#7b88a1',
      '#aeb7c8', '#e5e9f0', '#eceff4', '#ffffff',
      '#bf616a', '#d08770', '#ebcb8b', '#a3be8c',
      '#88c0d0', '#81a1c1', '#b48ead', '#5e81ac',
    ],
  },
  {
    id: 'dracula',
    name: 'Dracula',
    author: 'Mike Barkmin',
    variant: 'dark',
    pairId: 'whisper-light',
    palette: [
      '#21222c', '#282a36', '#44475a', '#7c87ad',
      '#b6bdd6', '#f8f8f2', '#ffffff', '#ffffff',
      '#ff5555', '#ffb86c', '#f1fa8c', '#50fa7b',
      '#8be9fd', '#bd93f9', '#ff79c6', '#6272a4',
    ],
  },
  {
    id: 'solarized-dark',
    name: 'Solarized Dark',
    author: 'Ethan Schoonover',
    variant: 'dark',
    pairId: 'solarized-light',
    palette: [
      '#002b36', '#073642', '#174854', '#657b83',
      '#93a1a1', '#eee8d5', '#fdf6e3', '#ffffff',
      '#dc322f', '#cb4b16', '#b58900', '#859900',
      '#2aa198', '#268bd2', '#6c71c4', '#d33682',
    ],
  },
  {
    id: 'solarized-light',
    name: 'Solarized Light',
    author: 'Ethan Schoonover',
    variant: 'light',
    pairId: 'solarized-dark',
    palette: [
      '#fdf6e3', '#eee8d5', '#dfd7c0', '#657b83',
      '#586e75', '#073642', '#002b36', '#001e26',
      '#dc322f', '#cb4b16', '#b58900', '#718400',
      '#2aa198', '#268bd2', '#6c71c4', '#d33682',
    ],
  },
  {
    id: 'catppuccin-mocha',
    name: 'Catppuccin Mocha',
    author: 'Catppuccin',
    variant: 'dark',
    pairId: 'catppuccin-latte',
    palette: [
      '#1e1e2e', '#262637', '#313244', '#7f849c',
      '#bac2de', '#cdd6f4', '#e4e8fb', '#ffffff',
      '#f38ba8', '#fab387', '#f9e2af', '#a6e3a1',
      '#94e2d5', '#89b4fa', '#cba6f7', '#f2cdcd',
    ],
  },
  {
    id: 'catppuccin-latte',
    name: 'Catppuccin Latte',
    author: 'Catppuccin',
    variant: 'light',
    pairId: 'catppuccin-mocha',
    palette: [
      '#eff1f5', '#ffffff', '#ccd0da', '#6c6f85',
      '#5c5f77', '#4c4f69', '#2b2d3c', '#181926',
      '#d20f39', '#fe640b', '#df8e1d', '#40a02b',
      '#179299', '#1e66f5', '#8839ef', '#dd7878',
    ],
  },
];

export const DEFAULT_THEME_ID = 'whisper-dark';

function hexToRgb(hex) {
  const clean = String(hex || '').replace('#', '');
  if (clean.length !== 6) return [0, 0, 0];
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function getContrastInk(bgHex) {
  const [r, g, b] = hexToRgb(bgHex);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.56 ? '#0d1017' : '#ffffff';
}

function hexAlpha(hex, alpha) {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function getThemeById(id) {
  return BASE16_THEMES.find((t) => t.id === id) || BASE16_THEMES.find((t) => t.id === DEFAULT_THEME_ID);
}

export function pickRandomTheme(systemDark = null, rng = Math.random) {
  const pool =
    systemDark === null
      ? BASE16_THEMES
      : BASE16_THEMES.filter((t) => t.variant === (systemDark ? 'dark' : 'light'));
  const idx = Math.floor(rng() * pool.length);
  return pool[idx] || getThemeById(DEFAULT_THEME_ID);
}

export function resolveActiveScheme({ themeId = DEFAULT_THEME_ID, themeMode = 'system', systemDark = true } = {}) {
  const base = getThemeById(themeId);
  if (themeMode !== 'system') return base;

  const targetVariant = systemDark ? 'dark' : 'light';
  if (base.variant === targetVariant) return base;
  return getThemeById(base.pairId);
}

export function applyBase16Theme(scheme) {
  const p = scheme.palette;
  const root = document.documentElement;

  root.setAttribute('data-theme', scheme.variant);
  root.style.setProperty('--bg-page', p[0]);
  root.style.setProperty('--bg-surface', p[1]);
  root.style.setProperty('--bg-surface-2', p[1]);
  root.style.setProperty('--bg-hover', p[2]);
  root.style.setProperty('--bg-input', p[0]);
  root.style.setProperty('--border', p[2]);
  root.style.setProperty('--border-strong', p[3]);

  root.style.setProperty('--text-primary', p[6]);
  root.style.setProperty('--text-secondary', p[4]);
  root.style.setProperty('--text-muted', p[3]);

  root.style.setProperty('--accent-primary', p[13]);
  root.style.setProperty('--accent-primary-ink', getContrastInk(p[13]));
  root.style.setProperty('--accent-primary-hover', p[12]);

  root.style.setProperty('--accent-mint', p[11]);
  root.style.setProperty('--accent-mint-ink', getContrastInk(p[11]));
  root.style.setProperty('--accent-mint-hover', p[12]);

  root.style.setProperty('--status-live', p[11]);

  root.style.setProperty('--cat-utilities', p[12]);
  root.style.setProperty('--cat-productivity', p[13]);
  root.style.setProperty('--cat-media', p[8]);
  root.style.setProperty('--cat-developer', p[11]);
  root.style.setProperty('--cat-games', p[10]);

  root.style.setProperty('--hero-glow-left', hexAlpha(p[13], scheme.variant === 'dark' ? 0.14 : 0.08));
  root.style.setProperty('--hero-glow-right', hexAlpha(p[9], scheme.variant === 'dark' ? 0.11 : 0.08));
  root.style.setProperty('--modal-backdrop', hexAlpha(p[0], scheme.variant === 'dark' ? 0.82 : 0.6));

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', p[0]);
  }
}

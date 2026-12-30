/* ==========================================
   Theme System — Stage 6
   6 themes + Light/Dark/System modes
   ========================================== */

const THEMES = {
  'warm-minimal': {
    name: 'Warm Minimal',
    bg: '#fbf7f1',
    bgSecondary: '#f2ead4',
    bgElevated: '#e8ddc9',
    fg: '#3e2723',
    muted: '#8d6e63',
    mutedSoft: '#a1887f',
    accent: '#5d4037',
    accentWarm: '#a1887f',
    accentBright: '#fbf7f1',
    border: '#d7ccc8',
    danger: '#bf360c',
    success: '#2e7d32',
    card: '#f3e9db',
    chartBlue: '#7986cb',
    chartGreen: '#4caf50',
    chartPurple: '#9575cd',
    chartOrange: '#ffa726'
  },
  'midnight': {
    name: 'Midnight',
    bg: '#0a0a0f',
    bgSecondary: '#121218',
    bgElevated: '#1a1a23',
    fg: '#f5f5f5',
    muted: '#9aa0a6',
    mutedSoft: '#6b7280',
    accent: '#b8b8ff',
    accentWarm: '#c4c4c4',
    accentBright: '#f5f5f5',
    border: '#2a2a35',
    danger: '#ff5f57',
    success: '#38bdf8',
    card: '#16161f',
    chartBlue: '#6366f1',
    chartGreen: '#10b981',
    chartPurple: '#8b5cf6',
    chartOrange: '#f59e0b'
  },
  'sage': {
    name: 'Sage',
    bg: '#f4f6f3',
    bgSecondary: '#e9ece8',
    bgElevated: '#dfe3dc',
    fg: '#2d3a2d',
    muted: '#6b7a6b',
    mutedSoft: '#8d9a8d',
    accent: '#5c785c',
    accentWarm: '#8c9a8c',
    accentBright: '#f4f6f3',
    border: '#b9c4b9',
    danger: '#c0504d',
    success: '#4a7c59',
    card: '#ecf0ec',
    chartBlue: '#7f9ca0',
    chartGreen: '#4a7c59',
    chartPurple: '#9b8aa0',
    chartOrange: '#c59a6b'
  },
  'lavender': {
    name: 'Lavender',
    bg: '#f9f5ff',
    bgSecondary: '#efe9ff',
    bgElevated: '#e6ddff',
    fg: '#4a3a5c',
    muted: '#8a78a8',
    mutedSoft: '#a396bd',
    accent: '#7c6fd0',
    accentWarm: '#a396bd',
    accentBright: '#f9f5ff',
    border: '#d1c6ea',
    danger: '#b05d9d',
    success: '#6a8caf',
    card: '#f2edff',
    chartBlue: '#7c6fd0',
    chartGreen: '#7cb342',
    chartPurple: '#7c6fd0',
    chartOrange: '#ef9a9a'
  },
  'ocean': {
    name: 'Ocean',
    bg: '#eef4f9',
    bgSecondary: '#e3edf4',
    bgElevated: '#d8e3ec',
    fg: '#1a3a5c',
    muted: '#547a9e',
    mutedSoft: '#7fa3c3',
    accent: '#2e86c1',
    accentWarm: '#7fa3c3',
    accentBright: '#eef4f9',
    border: '#b9cfdc',
    danger: '#c0392b',
    success: '#27ae60',
    card: '#e7f1f8',
    chartBlue: '#2e86c1',
    chartGreen: '#27ae60',
    chartPurple: '#8e44ad',
    chartOrange: '#f39c12'
  },
  'forest': {
    name: 'Forest',
    bg: '#f0f5ee',
    bgSecondary: '#e5eadf',
    bgElevated: '#dae0d4',
    fg: '#2d4a2d',
    muted: '#5b7a5b',
    mutedSoft: '#7d9a7d',
    accent: '#3d7a3d',
    accentWarm: '#7d9a7d',
    accentBright: '#f0f5ee',
    border: '#b9c4b9',
    danger: '#c0504d',
    success: '#4a7c59',
    card: '#e7ecdf',
    chartBlue: '#5b85aa',
    chartGreen: '#4a7c59',
    chartPurple: '#8d8a9a',
    chartOrange: '#c59a6b'
  }
};

// System-preference detection
const SYSTEM_DARK = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;

export const THEME_MODES = {
  LIGHT: 'light',
  DARK: 'dark',
  SYSTEM: 'system'
};

export function getResolvedTheme(themeMode, themeId) {
  if (themeMode === THEME_MODES.SYSTEM) {
    return SYSTEM_DARK ? THEMES['midnight'] : THEMES['warm-minimal'];
  }
  return THEMES[themeId] || THEMES['warm-minimal'];
}

export function applyTheme(themeMode, themeId) {
  const theme = getResolvedTheme(themeMode, themeId);
  const root = document.documentElement;

  // Apply all CSS variables
  Object.entries(theme).forEach(([key, value]) => {
    if (key !== 'name') {
      root.style.setProperty(`--${key}`, value);
    }
  });

  // Set data attribute for JS/CSS hooks
  root.dataset.themeMode = themeMode;
  root.dataset.themeId = themeId;

  // Save preference
  try {
    localStorage.setItem('life-os-theme-mode', themeMode);
    localStorage.setItem('life-os-theme-id', themeId);
  } catch (e) {
    console.warn('Failed to persist theme preference', e);
  }
}

export function loadSavedTheme() {
  try {
    const themeMode = localStorage.getItem('life-os-theme-mode') || THEME_MODES.SYSTEM;
    const themeId = localStorage.getItem('life-os-theme-id') || 'warm-minimal';
    return { themeMode, themeId };
  } catch (e) {
    return { themeMode: THEME_MODES.SYSTEM, themeId: 'warm-minimal' };
  }
}

export function getThemeList() {
  return Object.entries(THEMES).map(([id, theme]) => ({ id, name: theme.name }));
}

// Theme toggle UI
export function renderThemeSwitcher(currentThemeMode, currentThemeId, onChange) {
  const modes = [
    { id: THEME_MODES.SYSTEM, label: 'System' },
    { id: THEME_MODES.LIGHT, label: 'Light' },
    { id: THEME_MODES.DARK, label: 'Dark' }
  ];

  const themes = getThemeList();

  return `
    <div class="theme-section">
      <h4 class="theme-label">Theme Mode</h4>
      <div class="theme-mode-selector">
        ${modes.map(m => `
          <button class="theme-mode-btn ${m.id === currentThemeMode ? 'active' : ''}" data-mode="${m.id}">${m.label}</button>
        `).join('')}
      </div>
      <h4 class="theme-label">Color Theme</h4>
      <div class="theme-grid">
        ${themes.map(t => `
          <button class="theme-btn ${t.id === currentThemeId ? 'active' : ''}" data-theme="${t.id}" title="${t.name}">
            <span class="theme-preview" style="background: var(--bg-secondary); border-color: var(--border);"></span>
            <span class="theme-name">${t.name}</span>
          </button>
        `).join('')}
      </div>
    </div>
  `;
}

export function wireThemeSwitcher(currentThemeMode, currentThemeId, onChange) {
  // Mode buttons
  document.querySelectorAll('.theme-mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.theme-mode-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const mode = btn.dataset.mode;
      applyTheme(mode, currentThemeId);
      onChange(mode, currentThemeId);
    });
  });

  // Theme buttons
  document.querySelectorAll('.theme-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.theme-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const themeId = btn.dataset.theme;
      applyTheme(currentThemeMode, themeId);
      onChange(currentThemeMode, themeId);
    });
  });
}

export default {
  THEMES,
  THEME_MODES,
  getResolvedTheme,
  applyTheme,
  loadSavedTheme,
  getThemeList,
  renderThemeSwitcher,
  wireThemeSwitcher
};

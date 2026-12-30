/* ==========================================
   Views — Navigation (top bar + bottom nav)
   ========================================== */

const PRIMARY_VIEWS = [
  { id: 'planner', label: 'Planner' },
  { id: 'academics', label: 'Academics' },
  { id: 'activity', label: 'Activity' },
  { id: 'focus', label: 'Focus' },
  { id: 'reading', label: 'Reading' },
  { id: 'notes', label: 'Notes' }
];

const ALL_VIEWS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'planner', label: 'Planner' },
  { id: 'academics', label: 'Academics' },
  { id: 'activity', label: 'Activity' },
  { id: 'focus', label: 'Focus' },
  { id: 'reports', label: 'Reports' },
  { id: 'reading', label: 'Reading' },
  { id: 'notes', label: 'Notes' }
];

let onNavigateCb = null;
let onThemeToggleCb = null;
let activeView = 'planner';

export function initNavigation(options = {}) {
  onNavigateCb = typeof options.onNavigate === 'function' ? options.onNavigate : null;
  onThemeToggleCb = typeof options.onThemeToggle === 'function' ? options.onThemeToggle : null;
  activeView = options.currentView || 'planner';

  renderNav();
}

export function setActiveView(view) {
  activeView = view;
  renderNav();
}

function renderNav() {
  const header = document.getElementById('app-nav');
  const bottom = document.getElementById('bottom-nav');

  if (header) {
    header.innerHTML = `
      <div class="logo">Life OS</div>
      <div class="nav-links">
        ${ALL_VIEWS.map(v => `
          <button class="nav-link ${v.id === activeView ? 'active' : ''}" data-view="${v.id}">${v.label}</button>
        `).join('')}
      </div>
      <div class="nav-actions">
        <button class="nav-link theme-toggle-btn" id="theme-toggle" title="Themes">🎨</button>
      </div>
    `;
  }

  if (bottom) {
    bottom.innerHTML = PRIMARY_VIEWS.map(v => `
      <button class="bottom-nav-btn ${v.id === activeView ? 'active' : ''}" data-view="${v.id}">${v.label}</button>
    `).join('');
  }

  // Wire all navigation buttons (top bar + bottom nav)
  document.querySelectorAll('[data-view]').forEach(btn => {
    btn.addEventListener('click', () => {
      const view = btn.dataset.view;
      if (view && onNavigateCb) {
        onNavigateCb(view);
      }
    });
  });

  // Wire theme toggle
  const themeBtn = document.getElementById('theme-toggle');
  if (themeBtn && onThemeToggleCb) {
    themeBtn.addEventListener('click', onThemeToggleCb);
  }
}

export function onThemeToggle(callback) {
  onThemeToggleCb = callback;
}

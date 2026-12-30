/* ==========================================
   Views — Activity & Wellbeing (Stage 5)
   Steps, activity tracking, wellbeing notes
   ========================================== */

export function renderActivityView(activityData, handlers) {
  const container = document.getElementById('activity-root');
  if (!container) return;

  // If empty, show setup
  const hasData = activityData && (activityData.records || activityData.entries || activityData.steps || []).length > 0;
  if (!hasData && (!activityData || !activityData.entries || activityData.entries.length === 0)) {
    container.innerHTML = `
      <div class="academics-empty">
        <h2>Activity & Wellbeing</h2>
        <p>No activity data yet. Add your first entry.</p>
        <div class="setup-actions">
          <button class="btn-primary" id="add-activity-entry">Add Activity Entry</button>
        </div>
      </div>
    `;
    // Wire the add button
    const addBtn = document.getElementById('add-activity-entry');
    if (addBtn) {
      addBtn.addEventListener('click', () => handlers.onCreateEntry({
        type: 'steps',
        value: 0
      }));
    }
    return;
  }

  // Render the activity dashboard
  const records = activityData.entries || [];
  container.innerHTML = `
    <div class="academics-header">
      <h2>Activity & Wellbeing</h2>
      <div class="view-return">
        <button class="btn-secondary" id="activity-back">← Back</button>
      </div>
    </div>

    <div class="activity-stats">
      <div class="stat-card">
        <div class="stat-value">${records.length}</div>
        <div class="stat-label">Total Entries</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">${records.filter(r => r.value > 0).length}</div>
        <div class="stat-label">With Data</div>
      </div>
    </div>

    <h3>Activity Entries</h3>
    <div id="activity-list">
      ${records.map(r => `
        <div class="activity-entry">
          <span class="entry-type">${r.type}</span>
          <span class="entry-value">${r.value}</span>
          <button class="btn-small" data-action="toggle-${r.id}">Toggle</button>
        </div>
      `).join('')}
    </div>
  `;

  // Wire back button
  const backBtn = document.getElementById('activity-back');
  if (backBtn) {
    backBtn.addEventListener('click', () => handlers.onBackToPlanner());
  }
}

// Focus Room view (Pomodoro timer)
export function renderFocusView(handlers) {
  const container = document.getElementById('focus-root');
  if (!container) return;

  container.innerHTML = `
    <div class="academics-header">
      <h2>Focus Room</h2>
      <div class="view-return">
        <button class="btn-secondary" id="focus-back">← Back</button>
      </div>
    </div>

    <div class="focus-timer-container">
      <div class="timer-display" id="focus-timer">25:00</div>
      <div class="timer-controls">
        <button class="btn-primary" id="start-timer">Start</button>
        <button class="btn-secondary" id="pause-timer">Pause</button>
        <button class="btn-secondary" id="reset-timer">Reset</button>
      </div>
      <p class="timer-mode">Focus mode — 25 minutes</p>
    </div>

    <div class="focus-session-list" id="focus-sessions">
      <p class="empty-state">No focus sessions yet.</p>
    </div>
  `;

  // Wire timer buttons
  const startBtn = document.getElementById('start-timer');
  const pauseBtn = document.getElementById('pause-timer');
  const resetBtn = document.getElementById('reset-timer');

  if (startBtn) {
    startBtn.addEventListener('click', () => {
      startFocusTimer();
      startBtn.disabled = true;
    });
  }
  if (pauseBtn) {
    pauseBtn.addEventListener('click', () => {
      pauseFocusTimer();
      pauseBtn.disabled = false;
      startBtn.disabled = false;
    });
  }
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      resetFocusTimer();
      startBtn.disabled = false;
      pauseBtn.disabled = false;
    });
  }

  // Back button
  const backBtn = document.getElementById('focus-back');
  if (backBtn) {
    backBtn.addEventListener('click', () => handlers.onBackToPlanner());
  }
}

// Simple Pomodoro timer state
let focusTimerInterval = null;
let remainingTime = 25 * 60; // 25 minutes

function startFocusTimer() {
  if (focusTimerInterval) return;
  const endTime = Date.now() + remainingTime * 1000;
  focusTimerInterval = setInterval(() => {
    const elapsed = Math.floor((Date.now() - endTime) / 1000);
    const remaining = Math.max(0, remainingTime - elapsed);
    const mins = Math.floor(remaining / 60);
    const secs = remaining % 60;
    document.getElementById('focus-timer').textContent = `${mins}:${String(secs).padStart(2, '0')}`;
  }, 1000);
}

function pauseFocusTimer() {
  if (focusTimerInterval) {
    clearInterval(focusTimerInterval);
    focusTimerInterval = null;
  }
}

function resetFocusTimer() {
  if (focusTimerInterval) {
    clearInterval(focusTimerInterval);
    focusTimerInterval = null;
  }
  remainingTime = 25 * 60;
  document.getElementById('focus-timer').textContent = '25:00';
}

// Report view (weekly/monthly summary)
export function renderReportsView(taskStats, habitStats, academicProgress) {
  const container = document.getElementById('reports-root');
  if (!container) return;

  const taskCompletion = taskStats.total > 0 ? Math.round((taskStats.completed / taskStats.total) * 100) : 0;
  const progress = academicProgress || 0;

  container.innerHTML = `
    <div class="academics-header">
      <h2>Reports & Reviews</h2>
      <div class="view-return">
        <button class="btn-secondary" id="reports-back">← Back</button>
      </div>
    </div>

    <h3>Task Completion</h3>
    <div class="progress-bar">
      <div class="progress-fill" style="width: ${taskCompletion}%"></div>
    </div>
    <p class="progress-text">${taskCompletion}% of tasks completed</p>

    <h3>Academic Progress</h3>
    <div class="progress-bar">
      <div class="progress-fill" style="width: ${progress}%"></div>
    </div>
    <p class="progress-text">${progress}% average subject progress</p>

    <h3>Habit Streaks</h3>
    <p class="report-summary">Habits: ${habitStats || 0} tracked entries</p>
  `;

  // Back button
  const backBtn = document.getElementById('reports-back');
  if (backBtn) {
    backBtn.addEventListener('click', () => handlers.onBackToPlanner());
  }
}

// Export all
export default { renderActivityView, renderFocusView, renderReportsView };

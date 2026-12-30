/* ==========================================
   Views — Dashboard rendering
   ========================================== */

export function renderDashboard(tasks) {
  const root = document.getElementById('root');
  if (!root) return;

  // Compute today stats
  const todayTasks = tasks.filter(t => {
    const created = new Date(t.createdAt);
    return created.toISOString().slice(0, 10) === new Date().toISOString().slice(0, 10);
  });

  const completedToday = todayTasks.filter(t => t.completed).length;
  const totalToday = todayTasks.length;

  root.innerHTML = `
    <nav>
      <div class="logo">Life OS</div>
      <div class="nav-links">
        <a href="#planner">Planner</a>
        <a href="#academics">Academics</a>
        <a href="#finance">Finance</a>
        <a href="#goals">Goals</a>
      </div>
    </nav>

    <main class="hero">
      <div>
        <h1>Personal Life OS</h1>
        <p>Your all-in-one lifestyle management system</p>
      </div>

      <div class="greeting">
        <div class="welcome">Good ${new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 18 ? 'Afternoon' : 'Evening'}</div>
        <div class="clock" id="live-clock">${new Date().toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}</div>
      </div>

      <div class="priorities" id="priorities">
        ${renderPriorityCards(tasks)}
      </div>

      <div class="quick-add" id="quick-add">
        <h3>Add Task Quickly</h3>
        <form id="task-form">
          <input type="text" name="task-title" placeholder="What needs doing?" required />
          <select name="task-category">
            <option value="other">Other</option>
            <option value="college">College</option>
            <option value="studying">Studying</option>
            <option value="personal">Personal</option>
            <option value="projects">Projects</option>
            <option value="finance">Finance</option>
            <option value="health">Health</option>
            <option value="hobbies">Hobbies</option>
          </select>
          <select name="task-priority">
            <option value="high">High</option>
            <option value="medium" selected>Medium</option>
            <option value="low">Low</option>
          </select>
          <button type="submit">Add</button>
        </form>
      </div>
    </main>

    <section class="tasks-section" style="margin-top: 3rem;">
      <h2 style="font-family:'Space Grotesk',sans-serif; font-size:1.25rem; font-weight:600; margin-bottom:1rem;">Today's Tasks</h2>
      <div class="tasks-list" id="tasks-list">
        ${renderTasks(tasks)}
      </div>
    </section>
  `;

  // Start live clock
  startLiveClock();

  // Re-render priorities when tasks change
  updatePriorityStats(tasks);
}

function renderPriorityCards(tasks) {
  // Group tasks by priority counts
  const counts = { high: 0, medium: 0, low: 0 };
  tasks.forEach(t => {
    if (t.priority in counts) counts[t.priority]++;
  });

  return Object.entries(counts).map(([priority, count]) => {
    const labels = { high: 'High', medium: 'Medium', low: 'Low' };
    const colors = { high: 'rgba(239,68,68,0.15)', medium: 'rgba(242,169,94,0.15)', low: 'rgba(160,160,160,0.1)' };
    const bgColors = { high: '#ef4444', medium: 'f59e0b', low: '6b7280' };

    return `
      <div class="priority-card" style="background: ${colors[priority]}; border-color: ${bgColors[priority]};">
        <div style="width:32px;height:32px;margin:0 auto 0.5rem;border-radius:8px;background:${bgColors[priority]};display:flex;align-items:center;justify-content:center;font-weight:700;color:${bgColors[priority]=== '#ef4444' ? '#fff' : '#111827'};font-size:1.25rem;">
          ${priority === 'high' ? '!' : priority === 'medium' ? '·' : '•'}
        </div>
        <div class="label" style="color:var(--muted);font-size:0.75rem;text-transform:uppercase;letter-spacing:1px;">${labels[priority]}</div>
        <div class="value" style="font-family:'Space Grotesk',sans-serif;font-size:1.5rem;font-weight:600;color:var(--fg);">${count}</div>
      </div>
    `;
  }).join('');
}

export function renderTasks(tasks) {
  // Show only today's tasks or all undone tasks
  const todayTasks = tasks.filter(t => {
    const created = new Date(t.createdAt);
    return created.toISOString().slice(0, 10) === new Date().toISOString().slice(0, 10);
  });

  if (todayTasks.length === 0) {
    return `<p style="color:var(--muted);font-size:0.875rem;">No tasks for today. Add one above!</p>`;
  }

  return todayTasks.map(t => `
    <div class="task-item">
      <span>
        <input type="checkbox" class="task-checkbox" data-id="${t.id}" ${t.completed ? 'checked' : ''} />
        <span class="task-text ${t.completed ? 'completed' : ''}">${escapeHtml(t.title)}</span>
      </span>
      <span>
        <span class="priority-badge ${t.priority}" style="background:${t.priority === 'high' ? 'rgba(239,68,68,0.15)' : t.priority === 'medium' ? 'rgba(242,169,94,0.15)' : 'rgba(160,160,160,0.1)'}">
          ${t.priority.charAt(0).toUpperCase() + t.priority.slice(1)}
        </span>
      </span>
      <div class="actions">
        <button class="edit-btn" data-id="${t.id}" style="font-size:0.7rem;padding:2px 6px;">⋯</button>
        <button class="delete-btn" data-id="${t.id}" style="font-size:0.7rem;padding:2px 6px;color:var(--danger);">×</button>
      </div>
    </div>
  `).join('');
}

function updatePriorityStats(tasks) {
  const priorities = { high: 0, medium: 0, low: 0 };
  tasks.forEach(t => { if (t.priority in priorities) priorities[t.priority]++; });

  const el = document.getElementById('priorities');
  if (el) {
    el.innerHTML = Object.entries(priorities).map(([p, c]) => `
      <div class="priority-card" style="background: ${c > 0 ? 'rgba(242,169,94,0.15)' : 'rgba(160,160,160,0.1)'}; border-color: ${c > 0 ? 'f59e0b' : '6b7280'};">
        <div style="width:32px;height:32px;margin:0 auto 0.5rem;border-radius:8px;background:${c > 0 ? 'f59e0b' : '6b7280'};display:flex;align-items:center;justify-content:center;font-weight:700;color:${c > 0 ? '#111827' : '#9ca3af'};font-size:1.25rem;">
          ${p === 'high' ? '!' : p === 'medium' ? '·' : '•'}
        </div>
        <div class="label" style="color:var(--muted);font-size:0.75rem;text-transform:uppercase;letter-spacing:1px;">${p}</div>
        <div class="value" style="font-family:'Space Grotesk',sans-serif;font-size:1.5rem;font-weight:600;color:var(--fg);">${c}</div>
      </div>
    `).join('');
  }
}

function startLiveClock() {
  const clockEl = document.getElementById('live-clock');
  if (!clockEl) return;
  setInterval(() => {
    clockEl.textContent = new Date().toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
  }, 1000);
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
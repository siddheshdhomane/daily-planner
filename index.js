/* ==========================================
   Entry point — bootstrap the app
   ========================================== */

import './dashboard.js';
import './navigation.js';

// Export helpers for inline use in index.html if needed
window.renderTasks = (tasks) => {
  const container = document.getElementById('tasks-list');
  if (!container) return;
  if (tasks.length === 0) {
    container.innerHTML = '<p style="color:var(--muted);font-size:0.875rem;">No tasks for today. Add one above!</p>';
    return;
  }
  container.innerHTML = tasks.map(t => `
    <div class="task-item">
      <span>
        <input type="checkbox" class="task-checkbox" data-id="${t.id}" ${t.completed ? 'checked' : ''} />
        <span class="task-text ${t.completed ? 'completed' : ''}">${t.title}</span>
      </span>
      <span>
        <span class="priority-badge ${t.priority}">${t.priority.charAt(0).toUpperCase() + t.priority.slice(1)}</span>
      </span>
      <div class="actions">
        <button class="edit-btn" data-id="${t.id}" style="font-size:0.7rem;padding:2px 6px;">⋯</button>
        <button class="delete-btn" data-id="${t.id}" style="font-size:0.7rem;padding:2px 6px;color:var(--danger);">×</button>
      </div>
    </div>
  `).join('');
};
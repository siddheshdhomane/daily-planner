/* ==========================================
   Views — Planner (Stage 2)
   Full task CRUD, edit modal, drag-and-drop
   ========================================== */

const CATEGORIES = ['college', 'studying', 'personal', 'projects', 'finance', 'health', 'hobbies', 'other'];

export function renderPlanner(tasks, handlers) {
  const container = document.getElementById('planner-root');
  if (!container) return;

  container.innerHTML = `
    <div class="planner-header">
      <h2>Planner</h2>
      <button class="btn-primary" id="open-add-modal">+ Add Task</button>
    </div>

    <div class="filter-bar" id="filter-bar">
      <button class="filter-chip active" data-category="all">All</button>
      ${CATEGORIES.map(c => `<button class="filter-chip" data-category="${c}">${c}</button>`).join('')}
    </div>

    <div class="task-list" id="planner-task-list">
      ${tasks.length === 0 ? `<p class="empty-state">No tasks yet. Add your first one!</p>` : ''}
      ${tasks.map(renderTaskRow).join('')}
    </div>
  `;

  wirePlannerEvents(handlers, tasks);
}

function renderTaskRow(task) {
  const isDone = task.completed;
  return `
    <div class="task-row ${isDone ? 'done' : ''}" draggable="true" data-id="${task.id}">
      <span class="drag-handle" title="Drag to reorder">⋮⋮</span>
      <input type="checkbox" class="task-checkbox" data-id="${task.id}" ${isDone ? 'checked' : ''} />
      <div class="task-main">
        <span class="task-text ${isDone ? 'completed' : ''}">${escapeHtml(task.title)}</span>
        <div class="task-meta">
          <span class="priority-badge ${task.priority}">${task.priority}</span>
          <span class="category-chip">${task.category}</span>
          ${task.time ? `<span class="time-chip">${task.time}</span>` : ''}
          ${task.deadline ? `<span class="deadline-chip ${isOverdue(task) ? 'overdue' : ''}">${task.deadline}</span>` : ''}
        </div>
      </div>
      <div class="task-actions">
        <button class="edit-btn" data-id="${task.id}" title="Edit">✎</button>
        <button class="delete-btn" data-id="${task.id}" title="Delete">🗑</button>
      </div>
    </div>
  `;
}

function isOverdue(task) {
  if (!task.deadline) return false;
  const today = new Date().toISOString().slice(0, 10);
  return task.deadline < today && !task.completed;
}

export function openTaskModal(handlers, existingTask = null) {
  const isEdit = !!existingTask;
  const t = existingTask || { title: '', category: 'personal', priority: 'medium', time: '', deadline: '' };

  // Remove any existing modal
  const old = document.querySelector('.modal-overlay');
  if (old) old.remove();

  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay active';
  overlay.innerHTML = `
    <div class="modal">
      <h2>${isEdit ? 'Edit Task' : 'New Task'}</h2>
      <form id="task-edit-form">
        <label>Title</label>
        <input type="text" name="title" value="${escapeAttr(t.title)}" placeholder="What needs doing?" required />
        <label>Category</label>
        <select name="category">
          ${CATEGORIES.map(c => `<option value="${c}" ${t.category === c ? 'selected' : ''}>${c}</option>`).join('')}
        </select>
        <label>Priority</label>
        <select name="priority">
          <option value="high" ${t.priority === 'high' ? 'selected' : ''}>High</option>
          <option value="medium" ${t.priority === 'medium' ? 'selected' : ''}>Medium</option>
          <option value="low" ${t.priority === 'low' ? 'selected' : ''}>Low</option>
        </select>
        <label>Start time (optional)</label>
        <input type="time" name="time" value="${escapeAttr(t.time || '')}" />
        <label>Deadline (optional)</label>
        <input type="date" name="deadline" value="${escapeAttr(t.deadline || '')}" />
        <div class="actions">
          <button type="button" class="btn-secondary" id="cancel-modal">Cancel</button>
          <button type="submit" class="btn-primary">${isEdit ? 'Save Changes' : 'Add Task'}</button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(overlay);

  // Wire modal events
  const form = overlay.querySelector('#task-edit-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const data = {
      title: fd.get('title').trim(),
      category: fd.get('category'),
      priority: fd.get('priority'),
      time: fd.get('time') || null,
      deadline: fd.get('deadline') || null
    };
    if (!data.title) return;
    if (isEdit) {
      handlers.onUpdate(existingTask.id, data);
    } else {
      handlers.onCreate(data);
    }
    closeModal();
  });

  overlay.querySelector('#cancel-modal').addEventListener('click', closeModal);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal();
  });
}

function closeModal() {
  const overlay = document.querySelector('.modal-overlay');
  if (overlay) overlay.remove();
}

function wirePlannerEvents(handlers, tasks) {
  const list = document.getElementById('planner-task-list');
  if (!list) return;

  // Checkboxes
  list.addEventListener('change', (e) => {
    if (e.target.classList.contains('task-checkbox')) {
      const id = Number(e.target.dataset.id);
      handlers.onToggle(id);
    }
  });

  // Edit / Delete buttons
  list.addEventListener('click', (e) => {
    const editBtn = e.target.closest('.edit-btn');
    const deleteBtn = e.target.closest('.delete-btn');
    if (editBtn) {
      const id = Number(editBtn.dataset.id);
      const existing = tasks.find(t => t.id === id);
      if (existing) openTaskModal(handlers, existing);
    } else if (deleteBtn) {
      const id = Number(deleteBtn.dataset.id);
      handlers.onDelete(id);
    }
  });

  // Filter chips
  const filterBar = document.getElementById('filter-bar');
  if (filterBar) {
    filterBar.addEventListener('click', (e) => {
      const chip = e.target.closest('.filter-chip');
      if (chip) {
        document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        handlers.onFilterChange(chip.dataset.category);
      }
    });
  }

  // Add button
  const addBtn = document.getElementById('open-add-modal');
  if (addBtn) {
    addBtn.addEventListener('click', () => openTaskModal(handlers));
  }

  // Drag-and-drop reordering
  setupDragAndDrop(list, handlers);
}

function wireViewSwitcher() {
  const viewBtns = document.querySelectorAll('.view-btn');
  viewBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const view = btn.dataset.view;
      // Remove active from all
      viewBtns.forEach(b => b.classList.remove('active'));
      // Add active to clicked
      btn.classList.add('active');

      // Hide/show appropriate content
      const dashboardSection = document.querySelector('.dashboard-section');
      const plannerSection = document.querySelector('.planner-section');

      if (view === 'dashboard') {
        if (dashboardSection) dashboardSection.style.display = 'block';
        if (plannerSection) plannerSection.style.display = 'none';
        // Re-render dashboard if needed
        handlers.dashboardPriorities?.();
      } else {
        if (dashboardSection) dashboardSection.style.display = 'none';
        if (plannerSection) plannerSection.style.display = 'block';
      }
    });
  });
}

function setupDragAndDrop(list, handlers) {
  let draggedId = null;

  list.addEventListener('dragstart', (e) => {
    const row = e.target.closest('.task-row');
    if (!row) return;
    draggedId = Number(row.dataset.id);
    row.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(draggedId));
  });

  list.addEventListener('dragend', (e) => {
    const row = e.target.closest('.task-row');
    if (row) row.classList.remove('dragging');
    list.querySelectorAll('.task-row').forEach(r => r.classList.remove('drag-over'));
  });

  list.addEventListener('dragover', (e) => {
    e.preventDefault();
    if (draggedId === null) return;
    const row = e.target.closest('.task-row');
    list.querySelectorAll('.task-row').forEach(r => r.classList.remove('drag-over'));
    if (row && Number(row.dataset.id) !== draggedId) {
      row.classList.add('drag-over');
    }
  });

  list.addEventListener('drop', (e) => {
    e.preventDefault();
    if (draggedId === null) return;
    const targetRow = e.target.closest('.task-row');
    if (!targetRow || Number(targetRow.dataset.id) === draggedId) return;

    const targetId = Number(targetRow.dataset.id);
    handlers.onReorder(draggedId, targetId);
    draggedId = null;
  });
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text || '';
  return div.innerHTML;
}

function escapeAttr(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

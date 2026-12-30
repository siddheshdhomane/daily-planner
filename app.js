/* ==========================================
   Personal Life OS — Core Application
   Stage 1-5 integrated
   ========================================== */

import { initStorage, loadTasks, saveTask, deleteTask, toggleTask, updateTask, saveTasks,
         initAcademicStorage, loadAcademicTasks, saveAcademicTask, deleteAcademicTask,
         toggleAcademicTask, updateAcademicTask, saveAcademicTasks,
         loadCollection, saveCollection, KEYS } from './utils/storage.js';
import { renderDashboard, renderTasks } from './views/dashboard.js';
import { renderPlanner } from './views/planner.js';
import * as academicsModule from './views/academics.js';
import { renderAcademics } from './views/academics.js';
import { renderActivityView, renderFocusView, renderReportsView } from './views/activity.js';
import { initAIAssistant, askAI, getSystemStatus } from './ai-assistant.js';
import { initNavigation, setActiveView } from './views/navigation.js';
import { applyTheme, loadSavedTheme, renderThemeSwitcher, wireThemeSwitcher } from './views/theme.js';
import { initGamification, completeTask, completeHabit, getLevelProgress, getBadges } from './utils/gamification.js';
import { initReviewSystem } from './reviews.js';
import { initReadingTracker } from './views/reading.js';
import { initNotesLibrary } from './views/notes.js';

// === Global State ===
let currentView = 'planner'; // dashboard | planner | academics | activity | focus | reports
let tasks = [];
let academicData = { subjects: [], assignments: [], exams: [], studySessions: [], timetable: [] };
let activityData = { entries: [] };
let focusSessions = [];
let reflectionData = { entries: [] };

// === Storage init ===
const storage = initStorage();
const academicStorage = initAcademicStorage();

// Load existing data
tasks = loadTasks(storage);
academicData = loadAcademicTasks(academicStorage);
activityData = loadCollection(storage, KEYS.ACTIVITY);
focusSessions = loadCollection(storage, KEYS.FOCUS);
reflectionData = loadCollection(storage, KEYS.REFLECTIONS);

// === Handlers ===
// These are global so they can be referenced by inner functions and event handlers

const handlers = {
  // Planner CRUD handlers
  onCreate: null,
  onUpdate: null,
  onDelete: null,
  onToggle: null,
  onReorder: null,
  onFilterChange: null,

  // Academics handlers
  onTimetableUpdate: null,
  onSubjectCreate: null,
  onSubjectEdit: null,
  onSubjectDelete: null,
  onAssignmentCreate: null,
  onAssignmentEdit: null,
  onAssignmentDelete: null,
  onExamCreate: null,
  onExamEdit: null,
  onExamDelete: null,
  onStudySessionCreate: null,
  onStudySessionToggle: null,
  onReturnToPlanner: null,

  // Activity handlers
  onCreateEntry: null,
  onToggleEntry: null,
  onBackToPlanner: null,

  // Focus handlers
  onBackToPlannerFocus: null,

  // Reports handlers
  onBackToPlannerReports: null
};

// Define task CRUD handlers
function createTask(data) {
  const newTask = {
    id: Date.now(),
    title: data.title,
    category: data.category,
    priority: data.priority,
    time: data.time || null,
    deadline: data.deadline || null,
    completed: false,
    createdAt: new Date().toISOString()
  };
  tasks = [...tasks, newTask];
  saveTask(storage, newTask);
  saveTasks(storage, tasks);
  renderPlanner(tasks, handlers);
  renderDashboard(tasks);
}

function updateTaskHandler(id, data) {
  const existingIdx = tasks.findIndex(t => t.id === id);
  if (existingIdx === -1) return;

  const updated = { ...tasks[existingIdx], ...data };
  tasks[existingIdx] = updated;
  updateTask(storage, updated);
  saveTasks(storage, tasks);
  renderPlanner(tasks, handlers);
  renderDashboard(tasks);
}

function deleteTaskHandler(id) {
  tasks = tasks.filter(t => t.id !== id);
  deleteTask(storage, id);
  saveTasks(storage, tasks);
  renderPlanner(tasks, handlers);
  renderDashboard(tasks);
}

function toggleTaskHandler(id) {
  tasks = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
  toggleTask(storage, id);
  saveTasks(storage, tasks);
  // Award XP for task completion
  const gamificationState = getGamificationState();
  if (gamificationState) {
    const updatedState = completeTask();
    saveGamification(updatedState);
    // Update handler state too
    Object.assign(handlers, { xp: updatedState.xp, level: updatedState.level });
  }
  renderPlanner(tasks, handlers);
  renderDashboard(tasks);
}

function reorderTasks(draggedId, targetId) {
  const dragIdx = tasks.findIndex(t => t.id === draggedId);
  const targetIdx = tasks.findIndex(t => t.id === targetId);
  if (dragIdx === -1 || targetIdx === -1) return;

  const [moved] = tasks.splice(dragIdx, 1);
  tasks.splice(targetIdx, 0, moved);
  saveTasks(storage, tasks);
  renderPlanner(tasks, handlers);
}

function filterTasks(category) {
  let filtered;
  if (category === 'all') {
    filtered = tasks;
  } else {
    filtered = tasks.filter(t => t.category === category);
  }
  renderPlanner(filtered, handlers);
  renderDashboard(filtered);
}

// Dashboard handler (onFilterChange is used by dashboard's filter)
handlers.onFilterChange = filterTasks;
// Planner handlers
handlers.onCreate = createTask;
handlers.onUpdate = updateTaskHandler;
handlers.onDelete = deleteTaskHandler;
handlers.onToggle = toggleTaskHandler;
handlers.onReorder = reorderTasks;

// Academics handlers
function initAcademicHandlers() {
  // Create handlers for academics
  return {
    onTimetableUpdate: (timetable) => {
      academicData = { ...academicData, timetable: timetable };
      saveAcademicTasks(academicStorage, academicData);
      renderAcademics(academicData, handlers, window.innerWidth < 640);
    },
    onSubjectCreate: (subjectData) => {
      const subject = academicsModule.createSubject(subjectData);
      academicData = { ...academicData, subjects: [...academicData.subjects, subject] };
      saveAcademicTasks(academicStorage, academicData);
      renderAcademics(academicData, handlers, window.innerWidth < 640);
    },
    onSubjectEdit: (id, data) => {
      const idx = academicData.subjects.findIndex(s => s.id === Number(id));
      if (idx === -1) return;
      academicData.subjects[idx] = { ...academicData.subjects[idx], ...data };
      saveAcademicTasks(academicStorage, academicData);
      renderAcademics(academicData, handlers, window.innerWidth < 640);
    },
    onSubjectDelete: (id) => {
      academicData.subjects = academicData.subjects.filter(s => s.id !== Number(id));
      saveAcademicTasks(academicStorage, academicData);
      renderAcademics(academicData, handlers, window.innerWidth < 640);
    },
    onAssignmentCreate: (assignmentData) => {
      const assignment = academicsModule.createAssignment(assignmentData);
      academicData.assignments = [...academicData.assignments, assignment];
      saveAcademicTasks(academicStorage, academicData);
      renderAcademics(academicData, handlers, window.innerWidth < 640);
    },
    onAssignmentEdit: (id, data) => {
      const idx = academicData.assignments.findIndex(a => a.id === Number(id));
      if (idx === -1) return;
      academicData.assignments[idx] = { ...academicData.assignments[idx], ...data };
      saveAcademicTasks(academicStorage, academicData);
      renderAcademics(academicData, handlers, window.innerWidth < 640);
    },
    onAssignmentDelete: (id) => {
      academicData.assignments = academicData.assignments.filter(a => a.id !== Number(id));
      saveAcademicTasks(academicStorage, academicData);
      renderAcademics(academicData, handlers, window.innerWidth < 640);
    },
    onExamCreate: (examData) => {
      const exam = academicsModule.createExamRecord(examData);
      academicData.exams = [...academicData.exams, exam];
      saveAcademicTasks(academicStorage, academicData);
      renderAcademics(academicData, handlers, window.innerWidth < 640);
    },
    onExamEdit: (id, data) => {
      const idx = academicData.exams.findIndex(e => e.id === Number(id));
      if (idx === -1) return;
      academicData.exams[idx] = { ...academicData.exams[idx], ...data };
      saveAcademicTasks(academicStorage, academicData);
      renderAcademics(academicData, handlers, window.innerWidth < 640);
    },
    onExamDelete: (id) => {
      academicData.exams = academicData.exams.filter(e => e.id !== Number(id));
      saveAcademicTasks(academicStorage, academicData);
      renderAcademics(academicData, handlers, window.innerWidth < 640);
    },
    onStudySessionCreate: (sessionData) => {
      const session = academicsModule.scheduleStudySession(sessionData);
      academicData.studySessions = [...academicData.studySessions, session];
      saveAcademicTasks(academicStorage, academicData);
      renderAcademics(academicData, handlers, window.innerWidth < 640);
    },
    onStudySessionToggle: (id) => {
      academicData.studySessions = academicData.studySessions.map(s =>
        s.id === Number(id) ? { ...s, completed: !s.completed } : s
      );
      saveAcademicTasks(academicStorage, academicData);
      renderAcademics(academicData, handlers, window.innerWidth < 640);
    },
    onReturnToPlanner: () => {
      currentView = 'planner';
      renderView();
    }
  };
}

// Set academics handlers
Object.assign(handlers, initAcademicHandlers());

// Activity handlers
handlers.onCreateEntry = (data) => {
  const entry = { id: Date.now(), type: data.type || 'steps', value: data.value || 0, timestamp: new Date().toISOString() };
  activityData = { ...activityData, entries: [...activityData.entries, entry] };
  saveCollection(storage, KEYS.ACTIVITY, activityData.entries);
  renderActivityView(activityData, handlers);
};

handlers.onToggleEntry = (id) => {
  activityData = {
    ...activityData,
    entries: activityData.entries.map(e => e.id === id ? { ...e, value: e.value === 0 ? 500 : 0 } : e)
  };
  saveCollection(storage, KEYS.ACTIVITY, activityData.entries);
  renderActivityView(activityData, handlers);
};

// Focus handlers
// (Focus sessions are simple; toggling via renderFocusView would need more wiring)

// Reports handlers
function computeTaskStats() {
  const total = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  return { total, completed };
}

function computeAcademicProgress() {
  // Average subject progress
  if (academicData.subjects && academicData.subjects.length > 0) {
    return Math.round(
      academicData.subjects.reduce((sum, s) => sum + (s.completionProgress || 0), 0) / academicData.subjects.length
    );
  }
  return 0;
}

// Initialize AI assistant (disabled until backend configured)
initAIAssistant({ enabled: false });

// Wait for DOM
document.addEventListener('DOMContentLoaded', () => {
  // Load and apply saved theme
  const { themeMode, themeId } = loadSavedTheme();
  applyTheme(themeMode, themeId);

  // Initialize gamification
  initGamification();
  initReviewSystem(tasks, activityData.entries, academicData);
  initReadingTracker();
  initNotesLibrary();

  // Render default view (planner)
  renderView();
  initNavigation({ onNavigate: navigateTo, currentView, onThemeToggle });
});

// Render the appropriate view into the correct container
function renderView() {
  // Hide all views by default
  document.querySelectorAll('.view-root').forEach(el => el.style.display = 'none');

  // Show the current view's container
  const viewContainers = {
    dashboard: document.getElementById('dashboard-root'),
    planner: document.getElementById('planner-root'),
    academics: document.getElementById('academics-root'),
    activity: document.getElementById('activity-root'),
    focus: document.getElementById('focus-root'),
    reports: document.getElementById('reports-root')
  };

  if (viewContainers[currentView]) {
    viewContainers[currentView].style.display = 'block';
  }

  // Render content for the current view
  switch (currentView) {
    case 'planner':
      renderPlanner(tasks, handlers);
      break;
    case 'dashboard':
      renderDashboard(tasks);
      break;
    case 'academics':
      renderAcademics(academicData, handlers, window.innerWidth < 640);
      break;
    case 'activity':
      renderActivityView(activityData, handlers);
      break;
    case 'focus':
      renderFocusView(handlers);
      break;
    case 'reports':
      renderReportsView(computeTaskStats(), activityData.entries.length, computeAcademicProgress());
      break;
  }
}

// Route views via navigation buttons
function navigateTo(view) {
  currentView = view;
  setActiveView(view);
  renderView();
}

// Theme switcher modal
function onThemeToggle() {
  const { themeMode, themeId } = loadSavedTheme();
  const modalHTML = `
    <div class="modal-overlay active" id="theme-modal-overlay">
      <div class="modal theme-modal">
        ${renderThemeSwitcher(themeMode, themeId, (newMode, newId) => {
          applyTheme(newMode, newId);
        })}
        <div class="modal-actions">
          <button class="btn-primary" id="theme-done">Done</button>
        </div>
      </div>
    </div>
  `;

  // Remove any existing theme modal
  const existing = document.getElementById('theme-modal-overlay');
  if (existing) existing.remove();

  document.body.insertAdjacentHTML('beforeend', modalHTML);

  // Wire the theme switcher
  wireThemeSwitcher(themeMode, themeId, (newMode, newId) => {
    applyTheme(newMode, newId);
  });

  // Close on done click
  document.getElementById('theme-done').addEventListener('click', () => {
    const modal = document.getElementById('theme-modal-overlay');
    if (modal) modal.remove();
  });

  // Close on overlay click
  document.getElementById('theme-modal-overlay').addEventListener('click', (e) => {
    if (e.target.id === 'theme-modal-overlay') {
      e.target.remove();
    }
  });
}

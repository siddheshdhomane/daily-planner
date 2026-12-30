/* ==========================================
   Views — Academics (Stage 3)
   Timetable, subjects, assignments, exams
   ========================================== */

const ACADEMIC_CATEGORIES = ['college', 'studying', 'assignments', 'exams', 'resources'];

// Mock timetable data structure - can be user-edited
export function initTimetable(defaults = false) {
  // If defaults requested, return a sample first-year CS timetable
  if (defaults) {
    return [
      { day: 'Monday', periods: [
        { subject: 'Mathematics', type: 'lecture', time: '09:00-10:30', classroom: 'A-101', faculty: 'Dr. Smith' },
        { subject: 'Physics', type: 'lecture', time: '10:40-12:10', classroom: 'B-205', faculty: 'Prof. Johnson' }
      ]},
      { day: 'Tuesday', periods: [
        { subject: 'Programming', type: 'practical', time: '09:00-11:00', classroom: 'Lab-1', faculty: 'Dr. Williams' }
      ]},
      { day: 'Wednesday', periods: [
        { subject: 'Mathematics', type: 'tutorial', time: '11:00-12:00', classroom: 'A-101', faculty: 'Dr. Smith' }
      ]},
      { day: 'Thursday', periods: [
        { subject: 'Chemistry', type: 'lecture', time: '09:00-10:30', classroom: 'C-302', faculty: 'Prof. Brown' }
      ]},
      { day: 'Friday', periods: [
        { subject: 'Electives', type: 'lecture', time: '09:00-10:30', classroom: 'D-105', faculty: 'Dr. Davis' }
      ]}
    ];
  }
  return [];
}

// Subject management data structure
export function createSubject(data) {
  return {
    id: Date.now() + Math.random(),
    name: data.name,
    code: data.code || '',
    faculty: data.faculty || '',
    syllabus: data.syllabus || '',
    units: data.units || [],
    notes: data.notes || [],
    assignments: [],
    practicalWork: data.practicalWork || [],
    studyResources: data.studyResources || [],
    completionProgress: 0, // 0-100
    createdAt: new Date().toISOString()
  };
}

// Assignment tracker
export function createAssignment(data) {
  return {
    id: Date.now() + Math.random(),
    title: data.title,
    subjectId: data.subjectId,
    subjectName: data.subjectName || 'Unnamed Subject',
    description: data.description || '',
    assignedDate: data.assignedDate || new Date().toISOString(),
    deadline: data.deadline || '',
    priority: data.priority || 'medium',
    status: data.status || 'pending',
    files: data.files || [],
    completed: false,
    createdAt: new Date().toISOString()
  };
}

// Examination preparation
export function createExamRecord(data) {
  return {
    id: Date.now() + Math.random(),
    examination: data.examination || '',
    subject: data.subject || '',
    date: data.date || '',
    time: data.time || '',
    venue: data.venue || '',
    preparationProgress: 0, // 0-100
    chaptersCovered: [],
    topicsToReview: [],
    mockTestRecords: [],
    createdAt: new Date().toISOString()
  };
}

// Study planner - schedule a study session
export function scheduleStudySession(data) {
  return {
    id: Date.now() + Math.random(),
    subjectId: data.subjectId,
    subjectName: data.subjectName,
    chapter: data.chapter || '',
    startTime: data.startTime,
    endTime: data.endTime,
    date: data.date || new Date().toISOString().slice(0, 10),
    goal: data.goal || '',
    completed: false,
    createdAt: new Date().toISOString()
  };
}

// Render the academics view
export function renderAcademics(academicData, handlers, isMobile) {
  const container = document.getElementById('planner-root');
  if (!container) return;

  // If academicData is empty/fresh, show setup UI
  const hasData = academicData && academicData.subjects && academicData.subjects.length > 0;

  if (!hasData) {
    container.innerHTML = `
      <div class="academics-empty">
        <h2>Academics Management</h2>
        <p>Set up your academic profile to get started.</p>
        <div class="setup-actions">
          <button class="btn-primary" id="setup-timetable">Import Sample Timetable</button>
          <button class="btn-secondary" id="setup-subject">Add First Subject</button>
        </div>
      </div>
    `;

    // Wire setup events
    const setupContainer = document.getElementById('setup-actions');
    if (setupContainer) {
      document.getElementById('setup-timetable').addEventListener('click', () => {
        const timetable = initTimetable(true);
        handlers.onTimetableUpdate(timetable);
      });
      document.getElementById('setup-subject').addEventListener('click', () => {
        const subject = createSubject({ name: 'Mathematics', code: 'CS101' });
        handlers.onSubjectCreate(subject);
      });
    }
    return;
  }

  // Render full academics UI with data
  container.innerHTML = `
    <div class="academics-header">
      <h2>Academics</h2>
      <div class="view-return">
        <button class="btn-secondary" id="view-return-planner">← Back to Planner</button>
      </div>
    </div>

    <div class="academics-tabs">
      <button class="academic-tab active" data-tab="timetable">Timetable</button>
      <button class="academic-tab" data-tab="subjects">Subjects</button>
      <button class="academic-tab" data-tab="assignments">Assignments</button>
      <button class="academic-tab" data-tab="exams">Exams</button>
      <button class="academic-tab" data-tab="study">Study Planner</button>
    </div>

    <div class="academics-content" id="academics-content">
      <!-- Content rendered per tab -->
    </div>
  `;

  wireAcademicEvents(handlers);
}

// Tab content renderers
function renderTimetable(timetable) {
  if (!timetable || timetable.length === 0) {
    return `<p class="empty-state">No timetable data. Click "Import Sample Timetable" to add one.</p>`;
  }

  let html = `<h3>Weekly Timetable</h3><table class="timetable-table"><thead><tr>`;
  const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  html += dayNames.map(d => `<th>${d}</th>`).join('');
  html += `</tr></thead><tbody>`;

  timetable.forEach(day => {
    html += `<tr>`;
    // Ensure all days have the same structure
    const hasPeriods = day && day.periods && day.periods.length > 0;
    html += hasPeriods ? `<td>` : `<td class="empty-day">`;
    if (hasPeriods) {
      day.periods.forEach(period => {
        html += `<div class="period-entry">
          <strong>${period.subject}</strong><br>
          ${period.type}: ${period.time}<br>
          ${period.classroom ? `Room ${period.classroom}` : ''}
          ${period.faculty ? `• ${period.faculty}` : ''}
        </div>`;
      });
    }
    html += `</td>`;
  });

  html += `</tbody></table>`;
  return html;
}

function renderSubjects(subjects) {
  if (!subjects || subjects.length === 0) {
    return `<p class="empty-state">No subjects added yet. Add your first subject above.</p>`;
  }

  let html = `<h3>My Subjects</h3><div class="subjects-grid">`;
  subjects.forEach(subj => {
    const progress = subj.completionProgress || 0;
    html += `
      <div class="subject-card">
        <div class="subject-header">
          <span class="subject-name">${subj.name}</span>
          <span class="subject-code">${subj.code || ''}</span>
        </div>
        <p class="subject-faculty">${subj.faculty || 'Faculty N/A'}</p>
        <div class="subject-progress">
          <div class="progress-bar">
            <div class="progress-fill" style="width: ${progress}%"></div>
          </div>
          <span class="progress-text">${progress}%</span>
        </div>
        <div class="subject-actions">
          <button class="btn-small" data-action="edit-${subj.id}">Edit</button>
          <button class="btn-small" data-action="delete-${subj.id}">Delete</button>
        </div>
      </div>`;
  });
  html += `</div>`;
  return html;
}

function renderAssignments(assignments) {
  if (!assignments || assignments.length === 0) {
    return `<p class="empty-state">No assignments yet. Add your first assignment above.</p>`;
  }

  // Sort by deadline (nearest first)
  const sorted = [...assignments].sort((a, b) => {
    const aDate = new Date(a.deadline).getTime();
    const bDate = new Date(b.deadline).getTime();
    return aDate - bDate;
  });

  let html = `<h3>Upcoming Assignments</h3><div class="assignments-list">`;
  sorted.forEach(assign => {
    const isOverdue = assign.deadline && new Date(assign.deadline) < new Date() && !assign.completed;
    html += `
      <div class="assignment-item ${assign.completed ? 'completed' : ''}" style="border-left: 3px ${isOverdue ? 'var(--danger)' : 'var(--accent)'} solid;">
        <div class="assignment-info">
          <strong>${assign.title}</strong>
          <span class="assignment-subject">${assign.subjectName}</span>
        </div>
        <div class="assignment-meta">
          <span class="assignment-deadline">${assign.deadline ? new Date(assign.deadline).toLocaleDateString() : 'No deadline'}</span>
          <span class="assignment-priority ${assign.priority}">${assign.priority}</span>
        </div>
        <button class="btn-tertiary assignment-delete" data-id="${assign.id}">Remove</button>
      </div>`;
  });
  html += `</div>`;
  return html;
}

function renderExams(examRecords) {
  if (!examRecords || examRecords.length === 0) {
    return `<p class="empty-state">No exam records yet. Add your first exam above.</p>`;
  }

  let html = `<h3>Examination Preparation</h3><div class="exams-list">`;
  examRecords.forEach(exam => {
    html += `
      <div class="exam-item">
        <div class="exam-info">
          <strong>${exam.examination}</strong> — ${exam.subject}
          <div class="exam-date">${exam.date || 'TBD'} ${exam.time ? `at ${exam.time}` : ''}</div>
          <div class="exam-venue">${exam.venue || 'TBD'}</div>
        </div>
        <div class="exam-progress">
          <div class="progress-bar-small">
            <div class="progress-fill-small" style="width: ${exam.preparationProgress}%"></div>
          </div>
          <span>${exam.preparationProgress}% complete</span>
        </div>
        <div class="exam-actions">
          <button class="btn-small" data-action="edit-exam-${exam.id}">Edit</button>
          <button class="btn-small" data-action="delete-exam-${exam.id}">Delete</button>
        </div>
      </div>`;
  });
  html += `</div>`;
  return html;
}

function renderStudyPlanner(sessions) {
  if (!sessions || sessions.length === 0) {
    return `<p class="empty-state">No study sessions yet. Schedule your first session above.</p>`;
  }

  let html = `<h3>Study Planner</h3><div class="sessions-list">`;
  sessions.forEach(session => {
    const isOverdue = session.date && new Date(session.date) < new Date() && !session.completed;
    html += `
      <div class="session-item ${session.completed ? 'completed' : ''}${isOverdue ? ' overdue' : ''}">
        <div class="session-details">
          <strong>${session.subjectName}</strong>
          ${session.chapter ? `— ${session.chapter}` : ''}
          <span>${session.date ? new Date(session.date).toLocaleDateString() : ''}</span>
        </div>
        <div class="session-goal">${session.goal || ''}</div>
        <button class="btn-small session-toggle" data-id="${session.id}">${session.completed ? 'Undo' : 'Complete'}</button>
      </div>`;
  });
  html += `</div>`;
  return html;
}

// Wire academic events
function wireAcademicEvents(handlers) {
  const tabBtns = document.querySelectorAll('.academic-tab');
  const academicsContent = document.getElementById('academics-content');

  // Tab switching
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const tab = btn.dataset.tab;
      // Render the selected tab's content
      // Note: academicData comes from handlers state - we'll render what's available
      renderTabContent(tab);
    });
  });

  // Return button
  const returnBtn = document.getElementById('view-return-planner');
  if (returnBtn) {
    returnBtn.addEventListener('click', () => {
      handlers.onReturnToPlanner();
    });
  }

  // Generic: handle any data-action attribute
  document.getElementById('academics-content').addEventListener('click', (e) => {
    const action = e.target.closest('[data-action]');
    if (!action) return;

    const actionStr = action.dataset.action;
    // Parse: edit-subject-{id}, delete-subject-{id}, etc.
    const parts = actionStr.split('-');
    const type = parts[1]; // subject, exam, assignment
    const id = parts.slice(2).join('-'); // may include hyphens in ID

    // Route to handler
    if (type === 'subject') {
      handlers.onSubjectAction(actionStr.replace(`edit-subject-`, '').replace(`delete-subject-`, ''), id);
    } else if (type === 'exam') {
      handlers.onExamAction(actionStr.replace(`edit-exam-`, '').replace(`delete-exam-`, ''), id);
    } else if (type === 'assignment') {
      handlers.onAssignmentAction(actionStr.replace(`assignment-delete-`, ''), id);
    }
  });
}

function renderTabContent(tab) {
  // This will be called with data from handlers state
  // For now, placeholder
  const content = document.getElementById('academics-content');
  if (content) {
    content.innerHTML = `<p class="loading-state">Loading ${tab} data...</p>`;
  }
}

// Export renderAcademics as default
export default { renderAcademics, renderTimetable, renderSubjects, renderAssignments, renderExams, renderStudyPlanner, initTimetable, createSubject, createAssignment, createExamRecord, scheduleStudySession };
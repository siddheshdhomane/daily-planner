/* ==========================================
   AI Personal Assistant (Stage 4)
   Securely integrated with app data
   ========================================== */

// Assistant state
let conversationHistory = [];
let apiEndpoint = null; // Set by backend config
let isApiAvailable = false;

/**
 * Initialize the AI assistant with backend configuration.
 * In production, this would receive the API endpoint from a secure backend.
 * For now, sets up the framework with a placeholder endpoint.
 * @param {Object} config - Configuration object
 * @param {string} config.endpoint - AI API endpoint URL (from secure backend)
 * @param {boolean} [config.enabled=false] - Whether AI is enabled
 */
export function initAIAssistant(config = {}) {
  if (config.enabled) {
    apiEndpoint = config.endpoint;
    isApiAvailable = !!apiEndpoint;
  } else {
    // Default: AI disabled until backend is configured
    apiEndpoint = null;
    isApiAvailable = false;
    console.log('AI Assistant: Disabled — configure backend endpoint to enable');
  }

  // Initialize conversation history from localStorage if available
  try {
    const stored = localStorage.getItem('life-os-ai-history');
    if (stored) {
      conversationHistory = JSON.parse(stored);
    }
  } catch (e) {
    console.warn('Failed to load AI conversation history', e);
  }
}

/**
 * Save conversation history to localStorage.
 */
export function persistConversationHistory() {
  try {
    localStorage.setItem('life-os-ai-history', JSON.stringify(conversationHistory));
  } catch (e) {
    console.warn('Failed to save AI conversation history', e);
  }
}

/**
 * Get relevant task data for the AI assistant.
 * Returns a snapshot — never the raw mutable state.
 * @returns {Array} Read-only task records
 */
export function getTaskSnapshot() {
  try {
    const raw = localStorage.getItem('life-os-tasks-v1');
    if (!raw) return [];

    const tasks = JSON.parse(raw);
    // Return read-only copies — never the original objects
    return tasks.map(t => ({
      id: t.id,
      title: t.title,
      category: t.category,
      priority: t.priority,
      completed: t.completed,
      time: t.time,
      deadline: t.deadline,
      createdAt: t.createdAt
    }));
  } catch (e) {
    console.warn('Failed to load tasks for AI', e);
    return [];
  }
}

/**
 * Get relevant academic data for the AI assistant.
 * Returns read-only snapshots of subjects, assignments, exams, study sessions.
 */
export function getAcademicSnapshot() {
  try {
    const raw = localStorage.getItem('life-os-academics-v1');
    if (!raw) return { subjects: [], assignments: [], exams: [], studySessions: [] };

    const data = JSON.parse(raw);
    return {
      subjects: (data.subjects || []).map(s => ({
        id: s.id,
        name: s.name,
        code: s.code || '',
        faculty: s.faculty || '',
        completionProgress: s.completionProgress || 0
      })),
      assignments: (data.assignments || []).map(a => ({
        id: a.id,
        title: a.title,
        subjectName: a.subjectName || '',
        deadline: a.deadline || '',
        priority: a.priority || 'medium',
        completed: a.completed || false
      })),
      exams: (data.exams || []).map(e => ({
        id: e.id,
        examination: e.examination || '',
        subject: e.subject || '',
        date: e.date || '',
        preparationProgress: e.preparationProgress || 0
      })),
      studySessions: (data.studySessions || []).map(s => ({
        id: s.id,
        subjectName: s.subjectName || '',
        date: s.date || '',
        goal: s.goal || '',
        completed: s.completed || false
      }))
    };
  } catch (e) {
    console.warn('Failed to load academic data for AI', e);
    return { subjects: [], assignments: [], exams: [], studySessions: [] };
  }
}

/**
 * Get system status info for the AI assistant.
 * @returns {Object} System state (dates, counts, etc.)
 */
export function getSystemStatus() {
  const tasks = getTaskSnapshot();
  const today = new Date();
  const todayStr = today.toISOString().slice(0, 10);

  const todayTasks = tasks.filter(t => t.createdAt && t.createdAt.slice(0, 10) === todayStr);
  const completedToday = todayTasks.filter(t => t.completed).length;

  return {
    date: todayStr,
    dayName: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][today.getDay()],
    totalTasks: tasks.length,
    completedTasks: tasks.filter(t => t.completed).length,
    pendingTasks: tasks.filter(t => !t.completed).length,
    tasksDueToday: todayTasks.length,
    completedToday
  };
}

/**
 * Send a request to the AI assistant backend.
 * @param {string} message - User's message to the assistant
 * @param {Object} options - Additional options
 * @param {Function} options.onResponse - Callback with assistant response
 * @param {Function} options.onError - Callback with error
 * @param {boolean} [options.requireConfirmation=false] - Whether AI wants to make changes
 * @returns {Promise} Promise resolving to the response
 */
export async function askAI(message, { onResponse, onError, requireConfirmation = false } = {}) {
  if (!isApiAvailable || !apiEndpoint) {
    const error = 'AI Assistant: Backend endpoint not configured. Please set up the secure API endpoint.';
    if (onError) onError(error);
    console.error(error);
    return Promise.reject(error);
  }

  // Prepare the payload with data snapshots
  const payload = {
    message,
    systemStatus: getSystemStatus(),
    tasks: getTaskSnapshot(),
    academicData: getAcademicSnapshot(),
    conversationHistory: conversationHistory.slice(-10), // Last 10 exchanges
    requireConfirmation
  };

  // Add timestamp
  payload.timestamp = new Date().toISOString();

  // Add to conversation history (client side, before server responds)
  conversationHistory.push({ role: 'user', content: message, timestamp: payload.timestamp });
  persistConversationHistory();

  try {
    const response = await fetch(apiEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // In production, would have auth token here
        // 'Authorization': `Bearer ${getAuthToken()}`
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorData = await response.text();
      throw new Error(`AI API error: ${response.status} ${response.statusText} — ${errorData}`);
    }

    const data = await response.json();

    // Update conversation history with assistant response
    const assistantResponse = data.response || data.text || 'No response from assistant';
    conversationHistory.push({ role: 'assistant', content: assistantResponse, timestamp: payload.timestamp });
    persistConversationHistory();

    // Handle confirmation requests from AI
    if (requireConfirmation && data.action) {
      // Present confirmation UI to user
      presentConfirmationUI(data.action);
    }

    if (onResponse) onResponse(assistantResponse, data);
    return Promise.resolve({ response: assistantResponse, ...data });
  } catch (error) {
    console.error('AI Assistant request failed:', error);
    if (onError) onError(error.message);
    // Add error to conversation history
    conversationHistory.push({ role: 'assistant', content: `Error: ${error.message}`, timestamp: new Date().toISOString() });
    persistConversationHistory();
    return Promise.reject(error);
  }
}

/**
 * Present a confirmation UI when the AI wants to make changes.
 * This is critical — the AI never makes changes without explicit user approval.
 * @param {Object} action - The action the AI wants to take
 */
export function presentConfirmationUI(action) {
  // Remove any existing confirmation modal
  const existing = document.querySelector('.ai-confirmation-modal');
  if (existing) existing.remove();

  const modal = document.createElement('div');
  modal.className = 'ai-confirmation-modal';
  modal.innerHTML = `
    <div class="modal">
      <h2>AI Assistant — Confirm Action</h2>
      <p><strong>The assistant suggests:</strong></p>
      <p class="action-description">${action.description || 'An action'}:</p>
      <ul>
        ${action.items ? action.items.map(item => `<li>${item}</li>`).join('') : ''}
      </ul>
      <p><em>${action.note || ''}</em></p>
    </div>
    <div class="modal-actions">
      <button class="btn-secondary" id="ai-decline">Decline</button>
      <button class="btn-primary" id="ai-approve">Approve</button>
    </div>
  `;

  document.body.appendChild(modal);

  // Wire button events
  modal.querySelector('#ai-decline').addEventListener('click', () => {
    modal.remove();
    conversationHistory.push({
      role: 'assistant',
      content: 'Action declined by user.',
      timestamp: new Date().toISOString()
    });
    persistConversationHistory();
  });

  modal.querySelector('#ai-approve').addEventListener('click', () => {
    modal.remove();
    // In a real implementation, this would trigger the actual change
    // For now, just log and notify
    console.log('AI action approved by user:', action);
    conversationHistory.push({
      role: 'assistant',
      content: 'Action approved by user. Changes will be applied.',
      timestamp: new Date().toISOString()
    });
    persistConversationHistory();
    // TODO: Actually apply the changes to localStorage
  });
}

/**
 * Example interaction handlers — these would be called from the UI
 * and delegate to the AI assistant.
 */

// Plan the day based on timetable and tasks
export async function planMyDay() {
  return askAI(
    'Plan my day based on my college timetable and pending tasks.',
    { onResponse: (response) => console.log('Day plan:', response) }
  );
}

// Show important tasks today
export async function showImportantTasks() {
  return askAI(
    'What are my most important tasks today based on deadlines and priorities?',
    { onResponse: (response) => console.log('Important tasks:', response) }
  );
}

// Which assignments have upcoming deadlines?
export async function upcomingAssignments() {
  return askAI(
    'Which assignments have upcoming deadlines this week?',
    { onResponse: (response) => console.log('Upcoming assignments:', response) }
  );
}

// Summarize weekly progress
export async function weeklyProgressSummary() {
  return askAI(
    'Summarize my productivity this week — tasks completed, habits, and goals progressed.',
    { onResponse: (response) => console.log('Weekly summary:', response) }
  );
}

// Suggest study schedule
export async function suggestStudySchedule() {
  return askAI(
    'Help me organize my study schedule for this week based on my subjects and upcoming exams.',
    { onResponse: (response) => console.log('Study schedule:', response) }
  );
}

// Help organize brain dump into actionable tasks
export async function organizeBrainDump(text) {
  return askAI(
    `Organize this brain dump into actionable tasks, goals, or notes:
     "${text}"`,
    { onResponse: (response) => console.log('Organized brain dump:', response) }
  );
}

// Handle unexpected free hour
export async function freeHourSuggestion() {
  return askAI(
    'I have an unexpected free hour. What could I work on based on my pending tasks and goals?',
    { onResponse: (response) => console.log('Free hour suggestion:', response) }
  );
}

// Export all public functions
export default {
  initAIAssistant,
  persistConversationHistory,
  getTaskSnapshot,
  getAcademicSnapshot,
  getSystemStatus,
  askAI,
  presentConfirmationUI,
  planMyDay,
  showImportantTasks,
  upcomingAssignments,
  weeklyProgressSummary,
  suggestStudySchedule,
  organizeBrainDump,
  freeHourSuggestion
};
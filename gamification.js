/* ==========================================
   Gamification System — Stage 7
   XP points, levels, achievement badges
   Encourages consistency without guilt
   ========================================== */

const XP_THRESHOLDS = [
  { level: 1, xp: 0 },
  { level: 2, xp: 50 },
  { level: 3, xp: 150 },
  { level: 4, xp: 300 },
  { level: 5, xp: 500 },
  { level: 6, xp: 750 },
  { level: 7, xp: 1000 },
  { level: 8, xp: 1500 },
  { level: 9, xp: 2000 },
  { level: 10, xp: 2500 }
];

const BADGES = {
  'first-task': { name: 'First Task', description: 'Completed your first task', xp: 10, icon: '🏆' },
  'task-master': { name: 'Task Master', description: 'Complete 50 tasks', xp: 50, icon: '👑' },
  'streak-star': { name: 'Streak Star', description: 'Maintain a 7-day habit streak', xp: 30, icon: '⭐' },
  'project-pro': { name: 'Project Pro', description: 'Complete 5 projects', xp: 70, icon: '🚀' },
  'early-bird': { name: 'Early Bird', description: 'Complete a task before 9am', xp: 15, icon: '🌅' },
  'night-owl': { name: 'Night Owl', description: 'Complete a task after 8pm', xp: 15, icon: '🦉' }
};

export function initGamification() {
  let saved = localStorage.getItem('life-os-gamification');
  if (saved) return JSON.parse(saved);

  // Initialize with default state
  const state = {
    xp: 0,
    level: 1,
    totalTasksCompleted: 0,
    totalHabitsCompleted: 0,
    streaks: { days: 0, lastCompleted: null },
    unlockedBadges: [],
    settings: { enabled: true, showXP: true, showBadges: true }
  };
  saveGamification(state);
  return state;
}

export function saveGamification(state) {
  try {
    localStorage.setItem('life-os-gamification', JSON.stringify(state));
  } catch (e) {
    console.warn('Failed to save gamification state', e);
  }
  return state;
}

export function getGamificationState() {
  try {
    return JSON.parse(localStorage.getItem('life-os-gamification') || 'null');
  } catch (e) {
    return null;
  }
}

export function awardXP(amount, source = 'task', taskTitle = '') {
  const state = getGamificationState();
  if (!state || !state.settings.enabled) return state;

  state.xp = Math.max(0, state.xp + amount);
  state.totalTasksCompleted = state.totalTasksCompleted || 0;

  // Level up
  let newLevel = state.level;
  for (const threshold of XP_THRESHOLDS) {
    if (state.xp >= threshold.xp) newLevel = threshold.level;
  }
  if (newLevel > state.level) {
    state.level = newLevel;
    // Award badge for level up
    if (!state.unlockedBadges.includes('level-up')) {
      state.unlockedBadges.push('level-up');
    }
  }

  // Award badges
  awardBadges(state);

  saveGamification(state);
  return state;
}

function awardBadges(state) {
  // First task badge
  if (state.totalTasksCompleted === 1 && !state.unlockedBadges.includes('first-task')) {
    state.unlockedBadges.push('first-task');
  }
  // Task master badge
  if (state.totalTasksCompleted >= 50 && !state.unlockedBadges.includes('task-master')) {
    state.unlockedBadges.push('task-master');
  }
  // Streak star badge
  if (state.streaks.days >= 7 && !state.unlockedBadges.includes('streak-star')) {
    state.unlockedBadges.push('streak-star');
  }
}

export function completeTask() {
  const state = getGamificationState();
  if (!state || !state.settings.enabled) return state;

  state.totalTasksCompleted = (state.totalTasksCompleted || 0) + 1;
  // Award 10 XP per task
  awardXP(10, 'task');
  return state;
}

export function completeHabit() {
  const state = getGamificationState();
  if (!state || !state.settings.enabled) return state;

  state.totalHabitsCompleted = (state.totalHabitsCompleted || 0) + 1;
  // Award 5 XP per habit
  awardXP(5, 'habit');
  // Update streak
  const now = new Date();
  const last = state.streaks.lastCompleted ? new Date(state.streaks.lastCompleted) : null;
  if (!last || now.getDate() !== last.getDate()) {
    state.streaks.days = (state.streaks.days || 0) + 1;
  }
  state.streaks.lastCompleted = now.toISOString();
  saveGamification(state);
  return state;
}

export function getLevelProgress() {
  const state = getGamificationState();
  if (!state) return { level: 1, xp: 0, nextLevelXP: 50, progress: 0 };

  const threshold = XP_THRESHOLDS.find(t => t.level === state.level) || XP_THRESHOLDS[XP_THRESHOLDS.length - 1];
  const prevThreshold = XP_THRESHOLDS.find(t => t.level === state.level - 1) || { xp: 0 };
  const progress = state.xp - prevThreshold.xp;
  const nextLevelXP = threshold.xp - prevThreshold.xp;
  return {
    level: state.level,
    xp: state.xp,
    nextLevelXP,
    progress: Math.min(100, (progress / nextLevelXP) * 100)
  };
}

export function getBadges() {
  const state = getGamificationState();
  if (!state) return [];
  return state.unlockedBadges || [];
}

export function getXPForLevel(level) {
  return XP_THRESHOLDS.find(t => t.level === level)?.xp ?? 0;
}

export function setGamificationSettings(settings) {
  const state = getGamificationState();
  if (!state) return;
  state.settings = { ...state.settings, ...settings };
  saveGamification(state);
}

// Export all
export default {
  initGamification,
  saveGamification,
  getGamificationState,
  awardXP,
  completeTask,
  completeHabit,
  getLevelProgress,
  getBadges,
  getXPForLevel,
  setGamificationSettings
};

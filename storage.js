/* ==========================================
   Storage — localStorage with cloud sync hook
   ========================================== */

const STORAGE_KEY = 'life-os-tasks-v1';

export function initStorage() {
  // localStorage fallback for environments without it
  if (typeof window === 'undefined' || !window.localStorage) {
    return { get: () => [], set: () => {}, remove: () => {} };
  }
  return window.localStorage;
}

export function loadTasks(storage) {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.warn('Failed to load tasks from storage', e);
  }
  return [];
}

export function saveTask(storage, task) {
  try {
    const tasks = loadTasks(storage);
    tasks.push(task);
    storage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (e) {
    console.warn('Failed to save task', e);
  }
}

export function deleteTask(storage, id) {
  try {
    const tasks = loadTasks(storage).filter(t => t.id !== id);
    storage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (e) {
    console.warn('Failed to delete task', e);
  }
}

export function toggleTask(storage, id) {
  try {
    let tasks = loadTasks(storage);
    tasks = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
    storage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (e) {
    console.warn('Failed to toggle task', e);
  }
}

export function updateTask(storage, task) {
  try {
    let tasks = loadTasks(storage);
    tasks = tasks.map(t => t.id === task.id ? { ...task } : t);
    storage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (e) {
    console.warn('Failed to update task', e);
  }
}

export function saveTasks(storage, tasks) {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (e) {
    console.warn('Failed to save tasks', e);
  }
}

export function initAcademicStorage() {
  // Separate storage key for academic data
  const ACADEMIC_KEY = 'life-os-academics-v1';
  if (typeof window === 'undefined' || !window.localStorage) {
    return { get: () => [], set: () => {}, remove: () => {} };
  }
  return window.localStorage;
}

export function loadAcademicTasks(storage) {
  try {
    const raw = storage.getItem(KEYS.ACADEMICS);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.warn('Failed to load academic tasks from storage', e);
  }
  return [];
}

export function saveAcademicTask(storage, task) {
  try {
    const tasks = loadAcademicTasks(storage);
    tasks.push(task);
    storage.setItem(ACADEMIC_KEY, JSON.stringify(tasks));
  } catch (e) {
    console.warn('Failed to save academic task', e);
  }
}

export function deleteAcademicTask(storage, id) {
  try {
    const tasks = loadAcademicTasks(storage).filter(t => t.id !== id);
    storage.setItem(ACADEMIC_KEY, JSON.stringify(tasks));
  } catch (e) {
    console.warn('Failed to delete academic task', e);
  }
}

export function toggleAcademicTask(storage, id) {
  try {
    let tasks = loadAcademicTasks(storage);
    tasks = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
    storage.setItem(ACADEMIC_KEY, JSON.stringify(tasks));
  } catch (e) {
    console.warn('Failed to toggle academic task', e);
  }
}

export function updateAcademicTask(storage, task) {
  try {
    let tasks = loadAcademicTasks(storage);
    tasks = tasks.map(t => t.id === task.id ? { ...task } : t);
    storage.setItem(ACADEMIC_KEY, JSON.stringify(tasks));
  } catch (e) {
    console.warn('Failed to update academic task', e);
  }
}

export function saveAcademicTasks(storage, tasks) {
  try {
    storage.setItem(ACADEMIC_KEY, JSON.stringify(tasks));
  } catch (e) {
    console.warn('Failed to save academic tasks', e);
  }
}

// ==========================================
// Stage 5: generic collection storage
// (activity, focus sessions, reflections)
// ==========================================

export const KEYS = {
  TASKS: 'life-os-tasks-v1',
  ACADEMICS: 'life-os-academics-v1',
  ACTIVITY: 'life-os-activity-v1',
  FOCUS: 'life-os-focus-v1',
  REFLECTIONS: 'life-os-reflections-v1'
};

export function loadCollection(storage, key) {
  try {
    const raw = storage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.warn('Failed to load', key, e);
    return [];
  }
}

export function saveCollection(storage, key, items) {
  try {
    storage.setItem(key, JSON.stringify(items));
  } catch (e) {
    console.warn('Failed to save', key, e);
  }
}
/* ==========================================
   Weekly & Monthly Reviews — Stage 8
   Automated review system with reports
   ========================================== */

export function initReviewSystem(taskData, habitData, academicData) {
  // Initialize review data structures
  const reviews = {
    weekly: [],
    monthly: []
  };

  // Generate weekly review data
  function generateWeeklyReview(weekStart) {
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 7);

    const weeklyTasks = (taskData || []).filter(t => {
      if (!t.createdAt) return false;
      const created = new Date(t.createdAt);
      return created >= weekStart && created <= weekEnd;
    });

    const completedThisWeek = weeklyTasks.filter(t => t.completed).length;
    const totalThisWeek = weeklyTasks.length;

    return {
      weekStart: formatDate(weekStart),
      weekEnd: formatDate(weekEnd),
      totalTasks: totalThisWeek,
      completedTasks: completedThisWeek,
      completionRate: totalThisWeek > 0 ? Math.round((completedThisWeek / totalThisWeek) * 100) : 0,
      habitsCompleted: (habitData || []).filter(h => h.completed).length,
      habitsTotal: (habitData || []).length,
      academicProgress: academicData
        ? academicData.subjects
          .map(s => s.completionProgress || 0)
          .reduce((a, b) => a + b, 0) / academicData.subjects.length
          : 0
    };
  }

  // Generate monthly review data
  function generateMonthlyReview(monthYear) {
    const [year, month] = monthYear.split('-').map(Number);
    const monthStart = new Date(year, month - 1, 1);
    const monthEnd = new Date(year, month, 0);

    const monthlyTasks = (taskData || []).filter(t => {
      if (!t.createdAt) return false;
      const created = new Date(t.createdAt);
      return created >= monthStart && created <= monthEnd;
    });

    const completedThisMonth = monthlyTasks.filter(t => t.completed).length;
    const totalThisMonth = monthlyTasks.length;

    return {
      monthYear,
      totalTasks: totalThisMonth,
      completedTasks: completedThisMonth,
      completionRate: totalThisMonth > 0 ? Math.round((completedThisMonth / totalThisMonth) * 100) : 0,
      habitsCompleted: (habitData || []).filter(h => h.completed).length,
      habitsTotal: (habitData || []).length,
      academicProgress: academicData
        ? academicData.subjects
          .map(s => s.completionProgress || 0)
          .reduce((a, b) => a + b, 0) / academicData.subjects.length
          : 0,
      focusStreak: calculateFocusStreak(habitData)
    };
  }

  function formatDate(date) {
    return `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()}`;
  }

  function calculateFocusStreak(habitData) {
    if (!habitData || !habitData.length) return 0;
    const sorted = [...habitData].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
    let streak = 0;
    let lastDate = null;

    for (const entry of sorted) {
      const entryDate = new Date(entry.timestamp).toISOString().slice(0, 10);
      if (!lastDate) {
        lastDate = entryDate;
        streak = 1;
      } else if (entryDate === lastDate) {
        // Same day, skip
      } else if (isConsecutiveDay(lastDate, entryDate)) {
        streak++;
        lastDate = entryDate;
      } else {
        break;
      }
    }
    return streak;
  }

  function isConsecutiveDay(date1, date2) {
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    const diffDays = Math.floor((d2 - d1) / (1000 * 60 * 60 * 24));
    return diffDays === 1;
  }

  return {
    generateWeeklyReview,
    generateMonthlyReview
  };
}

// Export all
export default { initReviewSystem };
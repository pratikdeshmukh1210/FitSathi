function toDayKey(dateInput) {
  const d = new Date(dateInput);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getStartOfDay(dateInput = new Date()) {
  const d = new Date(dateInput);
  d.setHours(0, 0, 0, 0);
  return d;
}

function getEndOfDay(dateInput = new Date()) {
  const d = new Date(dateInput);
  d.setHours(23, 59, 59, 999);
  return d;
}

// Monday 00:00:00 to Sunday 23:59:59.999 of the week containing dateInput
function getWeekRange(dateInput = new Date()) {
  const d = new Date(dateInput);
  const day = d.getDay(); // 0 = Sun, 1 = Mon ...
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const start = new Date(d);
  start.setDate(d.getDate() + diffToMonday);
  start.setHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  end.setHours(23, 59, 59, 999);

  return { start, end };
}

function getMonthRange(dateInput = new Date()) {
  const d = new Date(dateInput);
  const start = new Date(d.getFullYear(), d.getMonth(), 1, 0, 0, 0, 0);
  const end = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999);
  return { start, end };
}

function computeStreaks(activities) {
  if (!activities || activities.length === 0) {
    return { currentStreak: 0, longestStreak: 0, activeDaysCount: 0, activeDayKeys: [] };
  }

  const daySet = new Set(activities.map((a) => toDayKey(a.date)));
  const sortedDays = Array.from(daySet).sort(); // ascending YYYY-MM-DD

  // Longest streak across all history
  let longestStreak = 0;
  let runningStreak = 0;
  let prevDate = null;

  for (const key of sortedDays) {
    const [y, m, d] = key.split('-').map(Number);
    const cur = new Date(y, m - 1, d);
    if (prevDate) {
      const diffDays = Math.round((cur - prevDate) / (1000 * 60 * 60 * 24));
      runningStreak = diffDays === 1 ? runningStreak + 1 : 1;
    } else {
      runningStreak = 1;
    }
    if (runningStreak > longestStreak) {
      longestStreak = runningStreak;
    }
    prevDate = cur;
  }

  // Current streak: consecutive days ending today OR yesterday
  const today = getStartOfDay(new Date());
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  const todayKey = toDayKey(today);
  const yesterdayKey = toDayKey(yesterday);

  let currentStreak = 0;
  let cursor = null;

  if (daySet.has(todayKey)) {
    cursor = new Date(today);
  } else if (daySet.has(yesterdayKey)) {
    cursor = new Date(yesterday);
  }

  while (cursor && daySet.has(toDayKey(cursor))) {
    currentStreak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return {
    currentStreak,
    longestStreak,
    activeDaysCount: sortedDays.length,
    activeDayKeys: sortedDays,
  };
}

module.exports = {
  toDayKey,
  getStartOfDay,
  getEndOfDay,
  getWeekRange,
  getMonthRange,
  computeStreaks,
};

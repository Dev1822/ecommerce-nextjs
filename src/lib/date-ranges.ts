export type RevenueDateRanges = {
  now: Date;
  todayStart: Date;
  yesterdayStart: Date;
  thisWeekStart: Date;
  lastWeekStart: Date;
};

export function getRevenueDateRanges(referenceDate = new Date()): RevenueDateRanges {
  const now = new Date(referenceDate);

  const todayStart = new Date(now);
  todayStart.setHours(0, 0, 0, 0);

  const yesterdayStart = new Date(todayStart);
  yesterdayStart.setDate(yesterdayStart.getDate() - 1);

  // Monday as start of current week
  const dayOfWeek = todayStart.getDay(); // 0 = Sun, 1 = Mon, ...
  const daysSinceMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  const thisWeekStart = new Date(todayStart);
  thisWeekStart.setDate(thisWeekStart.getDate() - daysSinceMonday);

  const lastWeekStart = new Date(thisWeekStart);
  lastWeekStart.setDate(lastWeekStart.getDate() - 7);

  return {
    now,
    todayStart,
    yesterdayStart,
    thisWeekStart,
    lastWeekStart,
  };
}

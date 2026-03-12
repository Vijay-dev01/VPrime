/**
 * Daily progress: completed count and percentage for a given date.
 */
export function getDailyProgress(
  totalHabits: number,
  completedCount: number
): { done: number; notDone: number; percent: number } {
  const done = completedCount;
  const notDone = Math.max(0, totalHabits - done);
  const percent = totalHabits === 0 ? 0 : Math.round((done / totalHabits) * 100);
  return { done, notDone, percent };
}

/**
 * Get date range for a week containing the given date (Monday = start).
 */
export function getWeekRange(dateStr: string): { start: string; end: string } {
  const d = new Date(dateStr + 'T12:00:00');
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  const start = d.toISOString().slice(0, 10);
  d.setDate(d.getDate() + 6);
  const end = d.toISOString().slice(0, 10);
  return { start, end };
}

/**
 * Get date range for month containing dateStr.
 */
export function getMonthRange(dateStr: string): { start: string; end: string } {
  const d = new Date(dateStr + 'T12:00:00');
  d.setDate(1);
  const start = d.toISOString().slice(0, 10);
  d.setMonth(d.getMonth() + 1);
  d.setDate(0);
  const end = d.toISOString().slice(0, 10);
  return { start, end };
}

/**
 * List of date strings between start and end (inclusive).
 */
export function getDatesInRange(start: string, end: string): string[] {
  const out: string[] = [];
  const s = new Date(start + 'T12:00:00');
  const e = new Date(end + 'T12:00:00');
  const cur = new Date(s);
  while (cur <= e) {
    out.push(cur.toISOString().slice(0, 10));
    cur.setDate(cur.getDate() + 1);
  }
  return out;
}

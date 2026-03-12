/**
 * Compute consecutive-day streak ending on or before refDate (YYYY-MM-DD).
 * completions: list of completion_date strings (YYYY-MM-DD) that are completed.
 */
export function getStreak(completionDates: string[], refDate: string): number {
  const set = new Set(completionDates.filter(Boolean));
  if (set.size === 0) return 0;
  const ref = new Date(refDate);
  ref.setHours(0, 0, 0, 0);
  let streak = 0;
  let d = new Date(ref);
  while (true) {
    const key = d.toISOString().slice(0, 10);
    if (!set.has(key)) break;
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

/**
 * Get streak for a single habit's completions up to refDate.
 */
export function getHabitStreak(
  completions: { completion_date: string; completed: boolean }[],
  refDate: string
): number {
  const completedDates = completions.filter((c) => c.completed).map((c) => c.completion_date);
  return getStreak(completedDates, refDate);
}

import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../supabase';
import type { HabitCompletion } from '../database.types';

export function useCompletions(habitIds: string[], startDate: string, endDate: string) {
  const [completions, setCompletions] = useState<HabitCompletion[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    if (habitIds.length === 0) {
      setCompletions([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error } = await supabase
      .from('habit_completions')
      .select('*')
      .in('habit_id', habitIds)
      .gte('completion_date', startDate)
      .lte('completion_date', endDate);
    if (error) {
      setCompletions([]);
    } else {
      setCompletions((data ?? []) as HabitCompletion[]);
    }
    setLoading(false);
  }, [habitIds.join(','), startDate, endDate]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  const setCompleted = useCallback(
    async (habitId: string, date: string, completed: boolean) => {
      const { error } = await supabase.from('habit_completions').upsert(
        { habit_id: habitId, completion_date: date, completed, updated_at: new Date().toISOString() },
        { onConflict: 'habit_id,completion_date' }
      );
      if (error) throw error;
      await fetch();
    },
    [fetch]
  );

  return { completions, loading, refetch: fetch, setCompleted };
}

export function getCompletionMap(completions: HabitCompletion[]): Map<string, boolean> {
  const map = new Map<string, boolean>();
  completions.forEach((c) => map.set(`${c.habit_id}:${c.completion_date}`, c.completed));
  return map;
}

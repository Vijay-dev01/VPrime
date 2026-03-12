import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../supabase';
import type { Goal } from '../database.types';

export function useGoals(userId: string | undefined) {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    if (!userId) {
      setGoals([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error } = await supabase
      .from('goals')
      .select('*')
      .eq('user_id', userId)
      .order('period_start', { ascending: false });
    if (error) {
      setGoals([]);
    } else {
      setGoals((data ?? []) as Goal[]);
    }
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  const addGoal = useCallback(
    async (habitId: string, targetCount: number, period: string, periodStart: string) => {
      if (!userId) return null;
      const { data, error } = await supabase
        .from('goals')
        .insert({ user_id: userId, habit_id: habitId, target_count: targetCount, period, period_start: periodStart })
        .select()
        .single();
      if (error) throw error;
      await fetch();
      return data as Goal;
    },
    [userId, fetch]
  );

  const deleteGoal = useCallback(
    async (id: string) => {
      const { error } = await supabase.from('goals').delete().eq('id', id);
      if (error) throw error;
      await fetch();
    },
    [fetch]
  );

  return { goals, loading, refetch: fetch, addGoal, deleteGoal };
}

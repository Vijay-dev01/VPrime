import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../supabase';
import type { Habit } from '../database.types';

export function useHabits(userId: string | undefined) {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetch = useCallback(async () => {
    if (!userId) {
      setHabits([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    const { data, error: e } = await supabase
      .from('habits')
      .select('*')
      .eq('user_id', userId)
      .eq('archived', false)
      .order('sort_order', { ascending: true });
    if (e) {
      setError(e as Error);
      setHabits([]);
    } else {
      setHabits((data ?? []) as Habit[]);
    }
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  const addHabit = useCallback(
    async (name: string, emoji?: string | null, targetTime?: string | null) => {
      if (!userId) return null;
      const { data: existing } = await supabase.from('habits').select('sort_order').eq('user_id', userId).order('sort_order', { ascending: false }).limit(1).single();
      const nextOrder = (existing?.sort_order ?? -1) + 1;
      const { data, error: e } = await supabase
        .from('habits')
        .insert({ user_id: userId, name, emoji: emoji ?? null, target_time: targetTime ?? null, sort_order: nextOrder })
        .select()
        .single();
      if (e) throw e;
      await fetch();
      return data as Habit;
    },
    [userId, fetch]
  );

  const updateHabit = useCallback(
    async (id: string, updates: Partial<Pick<Habit, 'name' | 'emoji' | 'target_time' | 'sort_order' | 'archived'>>) => {
      const { error: e } = await supabase.from('habits').update(updates).eq('id', id);
      if (e) throw e;
      await fetch();
    },
    [fetch]
  );

  const deleteHabit = useCallback(
    async (id: string) => {
      const { error: e } = await supabase.from('habits').delete().eq('id', id);
      if (e) throw e;
      await fetch();
    },
    [fetch]
  );

  return { habits, loading, error, refetch: fetch, addHabit, updateHabit, deleteHabit };
}

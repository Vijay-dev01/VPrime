import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../supabase';
import type { Task } from '../database.types';

export function useTasks(userId: string | undefined, dueDate: string | null) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    if (!userId) {
      setTasks([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    let q = supabase.from('tasks').select('*').eq('user_id', userId).order('sort_order', { ascending: true });
    if (dueDate) {
      q = q.eq('due_date', dueDate);
    } else {
      q = q.is('due_date', null);
    }
    const { data, error } = await q;
    if (error) {
      setTasks([]);
    } else {
      setTasks((data ?? []) as Task[]);
    }
    setLoading(false);
  }, [userId, dueDate]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  const addTask = useCallback(
    async (title: string, dueDate?: string | null) => {
      if (!userId) return null;
      const { data: existing } = await supabase.from('tasks').select('sort_order').eq('user_id', userId).order('sort_order', { ascending: false }).limit(1).single();
      const nextOrder = (existing?.sort_order ?? -1) + 1;
      const { data, error } = await supabase
        .from('tasks')
        .insert({ user_id: userId, title, due_date: dueDate ?? null, sort_order: nextOrder })
        .select()
        .single();
      if (error) throw error;
      await fetch();
      return data as Task;
    },
    [userId, fetch]
  );

  const toggleTask = useCallback(
    async (id: string, completed: boolean) => {
      const { error } = await supabase.from('tasks').update({ completed }).eq('id', id);
      if (error) throw error;
      await fetch();
    },
    [fetch]
  );

  const deleteTask = useCallback(
    async (id: string) => {
      const { error } = await supabase.from('tasks').delete().eq('id', id);
      if (error) throw error;
      await fetch();
    },
    [fetch]
  );

  return { tasks, loading, refetch: fetch, addTask, toggleTask, deleteTask };
}

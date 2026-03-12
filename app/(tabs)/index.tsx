import { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '@/lib/auth-context';
import { useHabits } from '@/lib/hooks/use-habits';
import { useCompletions, getCompletionMap } from '@/lib/hooks/use-completions';
import { useTasks } from '@/lib/hooks/use-tasks';
import { getDailyProgress } from '@/lib/utils/progress';
import { HabitRow } from '@/components/habit-row';
import { ProgressDonut } from '@/components/progress-donut';
import { TaskList } from '@/components/task-list';
import { WeeklyChart, type DayDatum } from '@/components/weekly-chart';
import { Card } from '@/components/Card';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';

function getTodayISO() {
  return new Date().toISOString().slice(0, 10);
}

export default function TodayScreen() {
  const scheme = useColorScheme();
  const c = Colors[scheme];
  const { user } = useAuth();
  const today = getTodayISO();
  const { habits, loading: habitsLoading } = useHabits(user?.id);
  const { completions, setCompleted, loading: compLoading } = useCompletions(
    habits.map((h) => h.id),
    today,
    today
  );
  const { tasks, toggleTask, deleteTask, addTask, loading: tasksLoading } = useTasks(user?.id, today);

  const completionMap = useMemo(() => getCompletionMap(completions), [completions]);
  const completedToday = useMemo(() => {
    let n = 0;
    habits.forEach((h) => {
      if (completionMap.get(`${h.id}:${today}`)) n++;
    });
    return n;
  }, [habits, today, completionMap]);
  const { percent } = getDailyProgress(habits.length, completedToday);

  const weekChartData = useMemo((): DayDatum[] => {
    const start = new Date(today + 'T12:00:00');
    start.setDate(start.getDate() - 6);
    const out: DayDatum[] = [];
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    for (let i = 0; i < 7; i++) {
      const d = new Date(start);
      d.setDate(d.getDate() + i);
      const dateStr = d.toISOString().slice(0, 10);
      let count = 0;
      habits.forEach((h) => {
        if (completionMap.get(`${h.id}:${dateStr}`)) count++;
      });
      out.push({
        label: dayNames[d.getDay()].slice(0, 2),
        value: habits.length ? Math.round((count / habits.length) * 100) : 0,
        date: dateStr,
      });
    }
    return out;
  }, [today, habits, completionMap]);

  const dateLabel = useMemo(() => {
    const d = new Date(today + 'T12:00:00');
    return d.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
  }, [today]);

  return (
    <ScrollView style={[styles.container, { backgroundColor: c.background }]} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Text style={[styles.greeting, { color: c.textSecondary }]}>Today</Text>
      <Text style={[styles.dateTitle, { color: c.text }]}>{dateLabel}</Text>

      <Card style={styles.progressCard}>
        <View style={styles.progressRow}>
          <ProgressDonut percent={percent} size={104} showLabel />
          <View style={styles.progressMeta}>
            <Text style={[styles.progressLabel, { color: c.textSecondary }]}>Daily progress</Text>
            <Text style={[styles.progressCount, { color: c.text }]}>
              {completedToday} of {habits.length} habits done
            </Text>
          </View>
        </View>
      </Card>

      {weekChartData.length > 0 && (
        <Card style={styles.chartCard}>
          <Text style={[styles.chartTitle, { color: c.text }]}>This week</Text>
          <WeeklyChart data={weekChartData} height={140} />
        </Card>
      )}

      <Text style={[styles.sectionTitle, { color: c.text }]}>Habits</Text>
      {habitsLoading || compLoading ? (
        <Text style={[styles.muted, { color: c.textSecondary }]}>Loading...</Text>
      ) : habits.length === 0 ? (
        <Card>
          <Text style={[styles.muted, { color: c.textSecondary }]}>Add habits in Settings to get started.</Text>
        </Card>
      ) : (
        habits.map((habit) => (
          <HabitRow
            key={habit.id}
            habit={habit}
            completed={completionMap.get(`${habit.id}:${today}`) ?? false}
            onToggle={() => setCompleted(habit.id, today, !completionMap.get(`${habit.id}:${today}`))}
          />
        ))
      )}

      <Text style={[styles.sectionTitle, { color: c.text }]}>Tasks</Text>
      <TaskList
        tasks={tasks}
        loading={tasksLoading}
        onToggle={toggleTask}
        onDelete={deleteTask}
        onAdd={(title) => addTask(title, today)}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  greeting: { fontSize: 14, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 },
  dateTitle: { fontSize: 26, fontWeight: '700', letterSpacing: -0.5, marginBottom: 20 },
  progressCard: { marginBottom: 16 },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressMeta: { marginLeft: 20 },
  progressLabel: { fontSize: 13, fontWeight: '500' },
  progressCount: { fontSize: 17, fontWeight: '600' },
  chartCard: { marginBottom: 24 },
  chartTitle: { fontSize: 16, fontWeight: '600', marginBottom: 12 },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 12, marginTop: 8 },
  muted: { fontSize: 15 },
});

import { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '@/lib/auth-context';
import { useHabits } from '@/lib/hooks/use-habits';
import { useCompletions } from '@/lib/hooks/use-completions';
import { useGoals } from '@/lib/hooks/use-goals';
import { useUIStore } from '@/lib/stores/ui-store';
import { getMonthRange, getWeekRange } from '@/lib/utils/progress';
import { ProgressBar } from '@/components/progress-bar';
import { WeeklyChart, type DayDatum } from '@/components/weekly-chart';
import { getHabitStreak } from '@/lib/utils/streaks';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';

export default function AnalysisScreen() {
  const scheme = useColorScheme();
  const c = Colors[scheme];
  const { user } = useAuth();
  const { selectedDate } = useUIStore();
  const { habits } = useHabits(user?.id);
  const { goals } = useGoals(user?.id);

  const { startDate: monthStart, endDate: monthEnd } = useMemo(() => getMonthRange(selectedDate), [selectedDate]);
  const { completions } = useCompletions(habits.map((h) => h.id), monthStart, monthEnd);

  const totalCompleted = useMemo(() => {
    return completions.filter((c) => c.completed).length;
  }, [completions]);

  const totalPossible = useMemo(() => {
    const start = new Date(monthStart + 'T12:00:00');
    const end = new Date(monthEnd + 'T12:00:00');
    const days = Math.round((end.getTime() - start.getTime()) / (24 * 60 * 60 * 1000)) + 1;
    return habits.length * days;
  }, [habits.length, monthStart, monthEnd]);
  const overallPercent = totalPossible > 0 ? Math.round((totalCompleted / totalPossible) * 100) : 0;

  const weekRange = useMemo(() => getWeekRange(selectedDate), [selectedDate]);
  const weekChartData = useMemo((): DayDatum[] => {
    const dates: string[] = [];
    const start = new Date(weekRange.start + 'T12:00:00');
    const end = new Date(weekRange.end + 'T12:00:00');
    const cur = new Date(start);
    while (cur <= end) {
      dates.push(cur.toISOString().slice(0, 10));
      cur.setDate(cur.getDate() + 1);
    }
    const dayNames = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
    return dates.map((d) => {
      const date = new Date(d + 'T12:00:00');
      const count = completions.filter((c) => c.completion_date === d && c.completed).length;
      return {
        label: dayNames[date.getDay()],
        value: count,
        date: d,
      };
    });
  }, [weekRange, completions]);

  const goalsWithActual = useMemo(() => {
    return goals.map((g) => {
      const habit = habits.find((h) => h.id === g.habit_id);
      const actual = completions.filter(
        (c) => c.habit_id === g.habit_id && c.completed && c.completion_date >= g.period_start && c.completion_date <= monthEnd
      ).length;
      return {
        ...g,
        habitName: habit?.name ?? 'Unknown',
        actual,
        percent: g.target_count > 0 ? Math.min(100, Math.round((actual / g.target_count) * 100)) : 0,
      };
    });
  }, [goals, habits, completions, monthEnd]);

  const streaksByHabit = useMemo(() => {
    return habits.map((h) => {
      const habitCompletions = completions.filter((c) => c.habit_id === h.id);
      const streak = getHabitStreak(habitCompletions, selectedDate);
      return { habit: h, streak };
    });
  }, [habits, completions, selectedDate]);

  return (
    <ScrollView style={[styles.container, { backgroundColor: c.background }]} contentContainerStyle={styles.content}>
      <Text style={[styles.sectionTitle, { color: c.text }]}>Overview</Text>
      <View style={[styles.card, { backgroundColor: c.card, borderColor: c.border }]}>
        <Text style={[styles.label, { color: c.tabIconDefault }]}>Completed habits</Text>
        <Text style={[styles.bigNumber, { color: c.text }]}>{totalCompleted}</Text>
        <Text style={[styles.label, { color: c.tabIconDefault }]}>Progress in %</Text>
        <Text style={[styles.percent, { color: c.text }]}>{overallPercent}%</Text>
        <ProgressBar percent={overallPercent} height={12} />
      </View>

      <Text style={[styles.sectionTitle, { color: c.text }]}>This week</Text>
      <WeeklyChart data={weekChartData} title="Completions per day" height={180} />

      {goalsWithActual.length > 0 && (
        <>
          <Text style={[styles.sectionTitle, { color: c.text }]}>Goals vs Actual</Text>
          <View style={[styles.card, { backgroundColor: c.card, borderColor: c.border }]}>
            <View style={[styles.tableRow, styles.tableHeader, { borderColor: c.border }]}>
              <Text style={[styles.tableCell, styles.tableHeaderText, { color: c.text }]}>Habit</Text>
              <Text style={[styles.tableCellSmall, styles.tableHeaderText, { color: c.text }]}>Goal</Text>
              <Text style={[styles.tableCellSmall, styles.tableHeaderText, { color: c.text }]}>Actual</Text>
              <Text style={[styles.tableCellProgress, styles.tableHeaderText, { color: c.text }]}>Progress</Text>
            </View>
            {goalsWithActual.map((g) => (
              <View key={g.id} style={[styles.tableRow, { borderColor: c.border }]}>
                <Text style={[styles.tableCell, { color: c.text }]} numberOfLines={1}>
                  {g.habitName}
                </Text>
                <Text style={[styles.tableCellSmall, { color: c.text }]}>{g.target_count}</Text>
                <Text style={[styles.tableCellSmall, { color: c.text }]}>{g.actual}</Text>
                <View style={styles.tableCellProgress}>
                  <ProgressBar percent={g.percent} height={8} />
                </View>
              </View>
            ))}
          </View>
        </>
      )}

      <Text style={[styles.sectionTitle, { color: c.text }]}>Streaks</Text>
      <View style={[styles.card, { backgroundColor: c.card, borderColor: c.border }]}>
        {streaksByHabit.length === 0 ? (
          <Text style={[styles.muted, { color: c.tabIconDefault }]}>Complete habits to see streaks</Text>
        ) : (
          streaksByHabit.map(({ habit, streak }) => (
            <View key={habit.id} style={[styles.streakRow, { borderColor: c.border }]}>
              <Text style={[styles.streakEmoji, { color: c.text }]}>{habit.emoji ?? '•'}</Text>
              <Text style={[styles.streakName, { color: c.text }]} numberOfLines={1}>
                {habit.name}
              </Text>
              <Text style={[styles.streakNum, { color: c.tint }]}>{streak} days</Text>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 32 },
  sectionTitle: { fontSize: 18, fontWeight: '600', marginBottom: 10 },
  card: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 16,
  },
  label: { fontSize: 12, marginBottom: 4 },
  bigNumber: { fontSize: 28, fontWeight: '700', marginBottom: 8 },
  percent: { fontSize: 16, marginBottom: 6 },
  muted: { fontSize: 14 },
  tableRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1 },
  tableHeader: { borderBottomWidth: 2 },
  tableCell: { flex: 1, fontSize: 14 },
  tableCellSmall: { width: 48, fontSize: 14, textAlign: 'center' },
  tableCellProgress: { width: 80, marginLeft: 8 },
  tableHeaderText: { fontWeight: '600' },
  streakRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  streakEmoji: { fontSize: 18, marginRight: 8 },
  streakName: { flex: 1, fontSize: 15 },
  streakNum: { fontSize: 14, fontWeight: '600' },
});

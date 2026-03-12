import { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, Pressable, View } from 'react-native';
import { HabitRow } from './habit-row';
import { getCompletionMap } from '@/lib/hooks/use-completions';
import type { Habit } from '@/lib/database.types';
import type { HabitCompletion } from '@/lib/database.types';
import { getDatesInRange, getDailyProgress } from '@/lib/utils/progress';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';

interface CalendarGridProps {
  habits: Habit[];
  completions: HabitCompletion[];
  startDate: string;
  endDate: string;
  onToggle: (habitId: string, date: string, completed: boolean) => void;
}

export function CalendarGrid({
  habits,
  completions,
  startDate,
  endDate,
  onToggle,
}: CalendarGridProps) {
  const scheme = useColorScheme();
  const c = Colors[scheme];
  const dates = useMemo(() => getDatesInRange(startDate, endDate), [startDate, endDate]);
  const completionMap = useMemo(() => getCompletionMap(completions), [completions]);

  const dayLabels = useMemo(
    () =>
      dates.map((d) => {
        const date = new Date(d + 'T12:00:00');
        const dayNames = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
        return { date: d, short: dayNames[date.getDay()], num: date.getDate() };
      }),
    [dates]
  );

  const dailyStats = useMemo(() => {
    return dates.map((date) => {
      let done = 0;
      habits.forEach((h) => {
        const key = `${h.id}:${date}`;
        if (completionMap.get(key)) done++;
      });
      const { percent, notDone } = getDailyProgress(habits.length, done);
      return { date, done, notDone, percent };
    });
  }, [dates, habits, completionMap]);

  if (habits.length === 0) {
    return (
      <View style={styles.emptyWrap}>
        <Text style={[styles.empty, { color: c.textSecondary }]}>Add habits in Settings</Text>
      </View>
    );
  }

  return (
    <ScrollView horizontal contentContainerStyle={styles.scrollContent}>
      <View style={styles.grid}>
        {/* Header row: empty corner + day headers */}
        <View style={[styles.headerRow, { borderColor: c.cardBorder, backgroundColor: c.card }]}>
          <View style={[styles.cornerCell, { borderColor: c.cardBorder }]}>
            <Text style={[styles.cornerText, { color: c.text }]}>My Habits</Text>
          </View>
          {dayLabels.map(({ date, short, num }) => (
            <View key={date} style={[styles.dayHeaderCell, { borderColor: c.cardBorder }]}>
              <Text style={[styles.dayShort, { color: c.text }]}>{short}</Text>
              <Text style={[styles.dayNum, { color: c.text }]}>{num}</Text>
            </View>
          ))}
        </View>
        {/* Habit rows */}
        {habits.map((habit) => (
          <View key={habit.id} style={styles.habitRow}>
            <View style={[styles.habitLabelCell, { borderColor: c.cardBorder, backgroundColor: c.card }]}>
              <Text style={[styles.emoji, { color: c.text }]}>{habit.emoji ?? '•'}</Text>
              <Text style={[styles.habitName, { color: c.text }]} numberOfLines={1}>
                {habit.name}
              </Text>
            </View>
            {dates.map((date) => {
              const key = `${habit.id}:${date}`;
              const completed = completionMap.get(key) ?? false;
              return (
                <Pressable
                  key={date}
                  style={({ pressed }) => [
                    styles.cell,
                    { borderColor: c.cardBorder, backgroundColor: c.background },
                    pressed && styles.cellPressed,
                  ]}
                  onPress={() => onToggle(habit.id, date, !completed)}
                >
                  <View style={[styles.cellCheck, completed && { backgroundColor: c.tint }]}>
                    {completed && <Text style={styles.cellCheckText}>✓</Text>}
                  </View>
                </Pressable>
              );
            })}
          </View>
        ))}
        {/* Progress row */}
        <View style={[styles.statsRow, { borderColor: c.cardBorder, backgroundColor: c.card }]}>
          <View style={[styles.cornerCell, { borderColor: c.cardBorder }]}>
            <Text style={[styles.statsLabel, { color: c.text }]}>Progress</Text>
          </View>
          {dailyStats.map((s) => (
            <View key={s.date} style={[styles.statsCell, { borderColor: c.cardBorder }]}>
              <Text style={[styles.statsPct, { color: c.text }]}>{s.percent}%</Text>
            </View>
          ))}
        </View>
        <View style={[styles.statsRow, { borderColor: c.cardBorder, backgroundColor: c.card }]}>
          <View style={[styles.cornerCell, { borderColor: c.cardBorder }]}>
            <Text style={[styles.statsLabel, { color: c.text }]}>Done</Text>
          </View>
          {dailyStats.map((s) => (
            <View key={s.date} style={[styles.statsCell, { borderColor: c.cardBorder }]}>
              <Text style={[styles.statsNum, { color: c.text }]}>{s.done}</Text>
            </View>
          ))}
        </View>
        <View style={[styles.statsRow, { borderColor: c.cardBorder, backgroundColor: c.card }]}>
          <View style={[styles.cornerCell, { borderColor: c.cardBorder }]}>
            <Text style={[styles.statsLabel, { color: c.text }]}>Not Done</Text>
          </View>
          {dailyStats.map((s) => (
            <View key={s.date} style={[styles.statsCell, { borderColor: c.cardBorder }]}>
              <Text style={[styles.statsNum, { color: c.text }]}>{s.notDone}</Text>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const cellSize = 40;
const labelWidth = 140;

const styles = StyleSheet.create({
  scrollContent: { paddingBottom: 16 },
  grid: { minWidth: '100%' },
  emptyWrap: { padding: 24, alignItems: 'center' },
  empty: { fontSize: 16 },
  headerRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
  },
  cornerCell: {
    width: labelWidth,
    minHeight: cellSize,
    justifyContent: 'center',
    paddingHorizontal: 8,
    borderRightWidth: 1,
  },
  cornerText: { fontSize: 14, fontWeight: '600' },
  dayHeaderCell: {
    width: cellSize,
    minHeight: cellSize,
    alignItems: 'center',
    justifyContent: 'center',
    borderRightWidth: 1,
  },
  dayShort: { fontSize: 10 },
  dayNum: { fontSize: 12, fontWeight: '600' },
  habitRow: { flexDirection: 'row' },
  habitLabelCell: {
    width: labelWidth,
    minHeight: cellSize,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    borderRightWidth: 1,
    borderBottomWidth: 1,
  },
  emoji: { fontSize: 14, marginRight: 4 },
  habitName: { fontSize: 12, flex: 1 },
  cell: {
    width: cellSize,
    minHeight: cellSize,
    alignItems: 'center',
    justifyContent: 'center',
    borderRightWidth: 1,
    borderBottomWidth: 1,
  },
  cellPressed: { opacity: 0.7 },
  cellCheck: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#94a3b8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellCheckText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  statsRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
  },
  statsLabel: { fontSize: 11, fontWeight: '600' },
  statsCell: {
    width: cellSize,
    minHeight: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRightWidth: 1,
  },
  statsPct: { fontSize: 10 },
  statsNum: { fontSize: 11 },
});

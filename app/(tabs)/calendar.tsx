import { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, Pressable, View } from 'react-native';
import { useAuth } from '@/lib/auth-context';
import { useHabits } from '@/lib/hooks/use-habits';
import { useCompletions } from '@/lib/hooks/use-completions';
import { useUIStore } from '@/lib/stores/ui-store';
import { getWeekRange, getMonthRange } from '@/lib/utils/progress';
import { CalendarGrid } from '@/components/calendar-grid';
import { Card } from '@/components/Card';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';

export default function CalendarScreen() {
  const scheme = useColorScheme();
  const c = Colors[scheme];
  const { user } = useAuth();
  const { selectedDate, viewMode, setViewMode } = useUIStore();
  const { habits, loading } = useHabits(user?.id);

  const { startDate, endDate } = useMemo(() => {
    return viewMode === 'week' ? getWeekRange(selectedDate) : getMonthRange(selectedDate);
  }, [selectedDate, viewMode]);

  const { completions, setCompleted } = useCompletions(
    habits.map((h) => h.id),
    startDate,
    endDate
  );

  const weekLabel = useMemo(() => {
    const s = new Date(startDate + 'T12:00:00');
    const e = new Date(endDate + 'T12:00:00');
    if (viewMode === 'month') {
      return s.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    }
    return `Week of ${s.toLocaleDateString(undefined, { month: 'short' })} ${s.getDate()}`;
  }, [startDate, endDate, viewMode]);

  return (
    <ScrollView style={[styles.container, { backgroundColor: c.background }]} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: c.text }]}>{weekLabel}</Text>
        <View style={[styles.toggleGroup, { backgroundColor: c.card, borderColor: c.cardBorder }]}>
          <Pressable
            onPress={() => setViewMode('week')}
            style={[styles.toggleBtn, viewMode === 'week' && { backgroundColor: c.tint }]}
          >
            <Text style={[styles.toggleText, { color: viewMode === 'week' ? '#fff' : c.textSecondary }]}>Week</Text>
          </Pressable>
          <Pressable
            onPress={() => setViewMode('month')}
            style={[styles.toggleBtn, viewMode === 'month' && { backgroundColor: c.tint }]}
          >
            <Text style={[styles.toggleText, { color: viewMode === 'month' ? '#fff' : c.textSecondary }]}>Month</Text>
          </Pressable>
        </View>
      </View>

      {loading ? (
        <Text style={[styles.muted, { color: c.textSecondary }]}>Loading...</Text>
      ) : (
        <Card noPadding>
          <CalendarGrid
            habits={habits}
            completions={completions}
            startDate={startDate}
            endDate={endDate}
            onToggle={(habitId, date, completed) => setCompleted(habitId, date, completed)}
          />
        </Card>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: { fontSize: 22, fontWeight: '700', letterSpacing: -0.5 },
  toggleGroup: {
    flexDirection: 'row',
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  toggleBtn: {
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  toggleText: { fontSize: 14, fontWeight: '600' },
  muted: { padding: 24, textAlign: 'center' },
});

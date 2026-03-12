import { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '@/lib/auth-context';
import { useHabits } from '@/lib/hooks/use-habits';
import { useCompletions } from '@/lib/hooks/use-completions';
import { useUIStore } from '@/lib/stores/ui-store';
import { getWeekRange, getMonthRange } from '@/lib/utils/progress';
import { CalendarGrid } from '@/components/calendar-grid';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';

export default function CalendarScreen() {
  const scheme = useColorScheme();
  const c = Colors[scheme];
  const { user } = useAuth();
  const { selectedDate, viewMode, setSelectedDate, setViewMode } = useUIStore();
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
    <ScrollView style={[styles.container, { backgroundColor: c.background }]} contentContainerStyle={styles.content}>
      <View style={[styles.header, { borderColor: c.border }]}>
        <Text style={[styles.title, { color: c.text }]}>{weekLabel}</Text>
        <View style={styles.toggle}>
          <Text
            style={[styles.toggleText, viewMode === 'week' && styles.toggleActive, { color: c.text }]}
            onPress={() => setViewMode('week')}
          >
            Week
          </Text>
          <Text style={[styles.toggleText, { color: c.tabIconDefault }]}> | </Text>
          <Text
            style={[styles.toggleText, viewMode === 'month' && styles.toggleActive, { color: c.text }]}
            onPress={() => setViewMode('month')}
          >
            Month
          </Text>
        </View>
      </View>

      {loading ? (
        <Text style={[styles.muted, { color: c.tabIconDefault }]}>Loading...</Text>
      ) : (
        <CalendarGrid
          habits={habits}
          completions={completions}
          startDate={startDate}
          endDate={endDate}
          onToggle={(habitId, date, completed) => setCompleted(habitId, date, completed)}
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 32 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  title: { fontSize: 18, fontWeight: '600' },
  toggle: { flexDirection: 'row' },
  toggleText: { fontSize: 14 },
  toggleActive: { fontWeight: '700' },
  muted: { padding: 24, textAlign: 'center' },
});

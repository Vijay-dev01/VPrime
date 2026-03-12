import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Habit } from '@/lib/database.types';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';

interface HabitRowProps {
  habit: Habit;
  completed: boolean;
  onToggle: () => void;
  compact?: boolean;
}

function formatTime(t: string) {
  const [h, m] = t.split(':');
  const hh = parseInt(h, 10);
  const mm = parseInt(m, 10);
  if (hh === 12 && mm === 0) return '12pm';
  if (hh === 0 && mm === 0) return '12am';
  if (hh < 12) return `${hh}:${mm.toString().padStart(2, '0')}am`;
  return `${hh - 12}:${mm.toString().padStart(2, '0')}pm`;
}

export function HabitRow({ habit, completed, onToggle, compact }: HabitRowProps) {
  const scheme = useColorScheme();
  const c = Colors[scheme];

  return (
    <Pressable
      onPress={onToggle}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: c.card,
          borderColor: c.cardBorder,
          opacity: pressed ? 0.92 : 1,
        },
        compact && styles.rowCompact,
      ]}
    >
      <View style={[styles.checkboxOuter, { borderColor: completed ? c.tint : c.border }]}>
        <View style={[styles.checkboxInner, completed && { backgroundColor: c.tint }]}>
          {completed && <Text style={styles.check}>✓</Text>}
        </View>
      </View>
      <View style={styles.emojiWrap}>
        <Text style={[styles.emoji, compact && styles.emojiSmall]}>{habit.emoji ?? '•'}</Text>
      </View>
      <Text style={[styles.name, { color: c.text }, compact && styles.nameSmall]} numberOfLines={1}>
        {habit.name}
      </Text>
      {habit.target_time && !compact && (
        <Text style={[styles.time, { color: c.textSecondary }]}>{formatTime(habit.target_time)}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 8,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  rowCompact: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    marginBottom: 6,
  },
  checkboxOuter: {
    width: 26,
    height: 26,
    borderRadius: 8,
    borderWidth: 2,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxInner: {
    width: 18,
    height: 18,
    borderRadius: 5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  check: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  emojiWrap: { marginRight: 10 },
  emoji: { fontSize: 20 },
  emojiSmall: { fontSize: 16 },
  name: { flex: 1, fontSize: 16, fontWeight: '500' },
  nameSmall: { fontSize: 14 },
  time: { fontSize: 12 },
});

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

export function HabitRow({ habit, completed, onToggle, compact }: HabitRowProps) {
  const scheme = useColorScheme();
  const c = Colors[scheme];

  return (
    <Pressable
      onPress={onToggle}
      style={({ pressed }) => [
        styles.row,
        { backgroundColor: c.card, borderColor: c.border },
        pressed && styles.pressed,
        compact && styles.rowCompact,
      ]}
    >
      <View style={styles.checkbox}>
        <View style={[styles.checkboxInner, completed && { backgroundColor: c.tint }]}>
          {completed && <Text style={styles.check}>✓</Text>}
        </View>
      </View>
      <Text style={[styles.emoji, compact && styles.emojiSmall]} numberOfLines={1}>
        {habit.emoji ?? '•'}
      </Text>
      <Text style={[styles.name, { color: c.text }, compact && styles.nameSmall]} numberOfLines={1}>
        {habit.name}
      </Text>
      {habit.target_time && !compact && (
        <Text style={[styles.time, { color: c.tabIconDefault }]}>{formatTime(habit.target_time)}</Text>
      )}
    </Pressable>
  );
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

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 6,
  },
  rowCompact: {
    paddingVertical: 6,
    paddingHorizontal: 8,
    marginBottom: 4,
  },
  pressed: { opacity: 0.8 },
  checkbox: {
    width: 24,
    height: 24,
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxInner: {
    width: 22,
    height: 22,
    borderWidth: 2,
    borderColor: '#94a3b8',
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  check: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  emoji: {
    fontSize: 18,
    marginRight: 8,
  },
  emojiSmall: { fontSize: 14, marginRight: 4 },
  name: {
    flex: 1,
    fontSize: 16,
  },
  nameSmall: { fontSize: 14 },
  time: {
    fontSize: 12,
  },
});

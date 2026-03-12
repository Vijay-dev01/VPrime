import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/lib/auth-context';
import { useHabits } from '@/lib/hooks/use-habits';
import { useGoals } from '@/lib/hooks/use-goals';
import { scheduleHabitReminder, cancelHabitReminder } from '@/lib/notifications';
import { Card } from '@/components/Card';
import Colors from '@/constants/Colors';
import { HABIT_ICONS } from '@/constants/habitIcons';
import { useColorScheme } from '@/components/useColorScheme';

export default function SettingsScreen() {
  const scheme = useColorScheme();
  const c = Colors[scheme];
  const router = useRouter();
  const { user, signOut } = useAuth();
  const { habits, loading, addHabit, updateHabit, deleteHabit } = useHabits(user?.id);
  const { goals, addGoal } = useGoals(user?.id);
  const [newName, setNewName] = useState('');
  const [newEmoji, setNewEmoji] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [goalInputs, setGoalInputs] = useState<Record<string, string>>({});
  const [reminderInputs, setReminderInputs] = useState<Record<string, string>>({});

  const firstDayOfMonth = (() => {
    const d = new Date();
    d.setDate(1);
    return d.toISOString().slice(0, 10);
  })();

  const setMonthlyGoal = async (habitId: string, value: string) => {
    const n = parseInt(value, 10);
    if (isNaN(n) || n < 1 || n > 100) return;
    try {
      await addGoal(habitId, n, 'monthly', firstDayOfMonth);
      setGoalInputs((prev) => ({ ...prev, [habitId]: '' }));
    } catch (e) {
      Alert.alert('Error', (e as Error).message);
    }
  };

  const setReminder = async (habitId: string, habitName: string, value: string) => {
    const match = value.trim().match(/^(\d{1,2}):(\d{2})$/);
    if (!match) {
      Alert.alert('Invalid time', 'Use HH:mm (e.g. 09:00)');
      return;
    }
    const [, h, m] = match;
    const hour = parseInt(h, 10);
    const min = parseInt(m, 10);
    if (hour < 0 || hour > 23 || min < 0 || min > 59) {
      Alert.alert('Invalid time', 'Hour 0–23, minute 0–59');
      return;
    }
    const timeStr = `${hour.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}`;
    try {
      await updateHabit(habitId, { target_time: timeStr });
      await scheduleHabitReminder(habitId, habitName, timeStr);
      setReminderInputs((prev) => ({ ...prev, [habitId]: timeStr }));
    } catch (e) {
      Alert.alert('Error', (e as Error).message);
    }
  };

  const clearReminder = async (habitId: string) => {
    try {
      await updateHabit(habitId, { target_time: null });
      await cancelHabitReminder(habitId);
      setReminderInputs((prev) => ({ ...prev, [habitId]: '' }));
    } catch (e) {
      Alert.alert('Error', (e as Error).message);
    }
  };

  const handleAdd = async () => {
    const name = newName.trim();
    if (!name || adding) return;
    setAdding(true);
    try {
      await addHabit(name, newEmoji ?? undefined);
      setNewName('');
      setNewEmoji(null);
    } catch (e) {
      Alert.alert('Error', (e as Error).message);
    } finally {
      setAdding(false);
    }
  };

  const handleEdit = (id: string, name: string) => {
    setEditingId(id);
    setEditName(name);
  };

  const handleSaveEdit = async () => {
    if (!editingId) return;
    try {
      await updateHabit(editingId, { name: editName.trim() || undefined });
      setEditingId(null);
      setEditName('');
    } catch (e) {
      Alert.alert('Error', (e as Error).message);
    }
  };

  const handleDelete = (id: string, name: string) => {
    Alert.alert('Delete habit', `Delete "${name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteHabit(id) },
    ]);
  };

  const handleSignOut = () => {
    Alert.alert('Sign out', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: async () => {
        await signOut();
        router.replace('/login');
      }},
    ]);
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: c.background }]} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Text style={[styles.sectionTitle, { color: c.text }]}>Profile</Text>
      <Card>
        <Text style={[styles.email, { color: c.text }]}>{user?.email ?? '—'}</Text>
        <Pressable style={({ pressed }) => [styles.button, styles.buttonOutline, { borderColor: c.tint }, pressed && { opacity: 0.9 }]} onPress={handleSignOut}>
          <Text style={[styles.buttonTextOutline, { color: c.tint }]}>Sign out</Text>
        </Pressable>
      </Card>

      <Text style={[styles.sectionTitle, { color: c.text }]}>My Habits</Text>
      <Card>
        <Text style={[styles.inputLabel, { color: c.textSecondary }]}>Habit name</Text>
        <TextInput
          style={[styles.input, { color: c.text, borderColor: c.border, backgroundColor: c.background }]}
          placeholder="e.g. Morning run, Read 30 min"
          placeholderTextColor={c.textSecondary}
          value={newName}
          onChangeText={setNewName}
          editable={!adding}
        />
        <Text style={[styles.inputLabel, { color: c.textSecondary }]}>Choose icon</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.emojiRowContent}
          style={styles.emojiRow}
        >
          {HABIT_ICONS.map((em) => {
            const isNone = em === '•';
            const isSelected = isNone ? newEmoji === null : newEmoji === em;
            return (
              <Pressable
                key={em}
                onPress={() => setNewEmoji(isNone ? null : (isSelected ? null : em))}
                style={[
                  styles.emojiBtn,
                  { borderColor: c.border },
                  isSelected && { backgroundColor: c.tint, borderColor: c.tint },
                ]}
              >
                <Text style={[isNone ? styles.emojiNoneText : styles.emojiText, { color: isNone ? c.textSecondary : undefined }, isSelected && !isNone && { opacity: 1 }]}>
                  {isNone ? '—' : em}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
        <Pressable
          style={({ pressed }) => [styles.addBtn, { backgroundColor: c.tint }, pressed && { opacity: 0.9 }]}
          onPress={handleAdd}
          disabled={adding || !newName.trim()}
        >
          <Text style={styles.addBtnText}>{adding ? '...' : 'Add habit'}</Text>
        </Pressable>
      </Card>

      {loading ? (
        <ActivityIndicator size="small" color={c.tint} style={styles.loader} />
      ) : habits.length === 0 ? (
        <Card>
          <Text style={[styles.muted, { color: c.textSecondary }]}>No habits yet. Add one above.</Text>
        </Card>
      ) : (
        habits.map((habit) => (
          <Card key={habit.id} style={styles.habitCard}>
            {editingId === habit.id ? (
              <>
                <TextInput
                  style={[styles.inputSmall, { color: c.text, borderColor: c.border }]}
                  value={editName}
                  onChangeText={setEditName}
                  autoFocus
                />
                <Pressable onPress={handleSaveEdit} style={[styles.iconBtn, { backgroundColor: c.progress }]}>
                  <Text style={styles.iconText}>✓</Text>
                </Pressable>
                <Pressable onPress={() => setEditingId(null)} style={[styles.iconBtn, { backgroundColor: c.textSecondary }]}>
                  <Text style={styles.iconText}>✕</Text>
                </Pressable>
              </>
            ) : (
              <>
                <Text style={styles.habitEmoji}>{habit.emoji ?? '•'}</Text>
                <Text style={[styles.habitName, { color: c.text }]} numberOfLines={1}>
                  {habit.name}
                </Text>
                <Pressable onPress={() => handleEdit(habit.id, habit.name)}>
                  <Text style={[styles.link, { color: c.tint }]}>Edit</Text>
                </Pressable>
                <Pressable onPress={() => handleDelete(habit.id, habit.name)}>
                  <Text style={[styles.link, { color: c.error }]}>Delete</Text>
                </Pressable>
                <View style={[styles.goalRow, { borderTopColor: c.cardBorder }]}>
                  <Text style={[styles.goalLabel, { color: c.textSecondary }]}>Monthly goal:</Text>
                  <TextInput
                    style={[styles.goalInput, { color: c.text, borderColor: c.border }]}
                    placeholder="e.g. 30"
                    placeholderTextColor={c.textSecondary}
                    keyboardType="number-pad"
                    value={goalInputs[habit.id] ?? ''}
                    onChangeText={(t) => setGoalInputs((prev) => ({ ...prev, [habit.id]: t }))}
                  />
                  <Pressable
                    style={[styles.goalBtn, { backgroundColor: c.tint }]}
                    onPress={() => setMonthlyGoal(habit.id, goalInputs[habit.id] ?? '')}
                  >
                    <Text style={styles.goalBtnText}>Set</Text>
                  </Pressable>
                </View>
                <View style={[styles.goalRow, { borderTopColor: c.cardBorder }]}>
                  <Text style={[styles.goalLabel, { color: c.textSecondary }]}>Remind at:</Text>
                  <TextInput
                    style={[styles.goalInput, { color: c.text, borderColor: c.border }]}
                    placeholder="09:00"
                    placeholderTextColor={c.textSecondary}
                    value={reminderInputs[habit.id] ?? habit.target_time ?? ''}
                    onChangeText={(t) => setReminderInputs((prev) => ({ ...prev, [habit.id]: t }))}
                  />
                  <Pressable
                    style={[styles.goalBtn, { backgroundColor: c.tint }]}
                    onPress={() => setReminder(habit.id, habit.name, reminderInputs[habit.id] ?? habit.target_time ?? '')}
                  >
                    <Text style={styles.goalBtnText}>Set</Text>
                  </Pressable>
                  {habit.target_time && (
                    <Pressable style={[styles.goalBtn, { backgroundColor: c.textSecondary, marginLeft: 4 }]} onPress={() => clearReminder(habit.id)}>
                      <Text style={styles.goalBtnText}>Clear</Text>
                    </Pressable>
                  )}
                </View>
              </>
            )}
          </Card>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 12, marginTop: 8 },
  email: { fontSize: 16, marginBottom: 14 },
  button: { paddingVertical: 12, borderRadius: 12, alignItems: 'center' },
  buttonOutline: { borderWidth: 2 },
  buttonTextOutline: { fontSize: 16, fontWeight: '600' },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
  },
  emojiRowContent: { paddingVertical: 4 },
  emojiRow: { marginBottom: 16, maxHeight: 52 },
  emojiBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  emojiText: { fontSize: 22 },
  emojiNoneText: { fontSize: 14, fontWeight: '600' },
  inputSmall: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    marginRight: 8,
  },
  addBtn: {
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  addBtnText: { color: '#fff', fontWeight: '600', fontSize: 15 },
  loader: { marginVertical: 24 },
  muted: { fontSize: 15 },
  habitCard: { marginBottom: 12 },
  habitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 8,
  },
  habitEmoji: { fontSize: 20, marginRight: 10 },
  habitName: { flex: 1, fontSize: 16, fontWeight: '500' },
  link: { fontSize: 14, marginLeft: 12, fontWeight: '500' },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  iconText: { color: '#fff', fontSize: 14 },
  goalRow: { flexDirection: 'row', alignItems: 'center', marginTop: 12, paddingTop: 12, borderTopWidth: 1 },
  goalLabel: { fontSize: 13, marginRight: 8 },
  goalInput: { width: 60, borderWidth: 1, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6, fontSize: 14 },
  goalBtn: { marginLeft: 8, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  goalBtnText: { color: '#fff', fontSize: 12, fontWeight: '600' },
});

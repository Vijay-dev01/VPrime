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
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';

const EMOJI_OPTIONS = ['⏰', '🏃', '🚫', '🌱', '❌', '🎯', '🚿', '📖', '💪', '📝', '•'];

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
    <ScrollView style={[styles.container, { backgroundColor: c.background }]} contentContainerStyle={styles.content}>
      <Text style={[styles.sectionTitle, { color: c.text }]}>Profile</Text>
      <View style={[styles.card, { backgroundColor: c.card, borderColor: c.border }]}>
        <Text style={[styles.email, { color: c.text }]}>{user?.email ?? '—'}</Text>
        <Pressable style={[styles.button, styles.buttonOutline, { borderColor: c.tint }]} onPress={handleSignOut}>
          <Text style={[styles.buttonTextOutline, { color: c.tint }]}>Sign out</Text>
        </Pressable>
      </View>

      <Text style={[styles.sectionTitle, { color: c.text }]}>My Habits</Text>
      <View style={[styles.addRow, { borderColor: c.border }]}>
        <TextInput
          style={[styles.input, { color: c.text, borderColor: c.border, backgroundColor: c.card }]}
          placeholder="Habit name"
          placeholderTextColor={c.tabIconDefault}
          value={newName}
          onChangeText={setNewName}
          editable={!adding}
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.emojiRow}>
          {EMOJI_OPTIONS.map((em) => (
            <Pressable
              key={em}
              onPress={() => setNewEmoji(newEmoji === em ? null : em)}
              style={[styles.emojiBtn, newEmoji === em && { backgroundColor: c.tint }]}
            >
              <Text style={styles.emojiText}>{em}</Text>
            </Pressable>
          ))}
        </ScrollView>
        <Pressable
          style={[styles.addBtn, { backgroundColor: c.tint }]}
          onPress={handleAdd}
          disabled={adding || !newName.trim()}
        >
          <Text style={styles.addBtnText}>{adding ? '...' : 'Add'}</Text>
        </Pressable>
      </View>

      {loading ? (
        <ActivityIndicator size="small" color={c.tint} style={styles.loader} />
      ) : habits.length === 0 ? (
        <Text style={[styles.muted, { color: c.tabIconDefault }]}>No habits yet. Add one above.</Text>
      ) : (
        habits.map((habit) => (
          <View key={habit.id} style={[styles.habitRow, { backgroundColor: c.card, borderColor: c.border }]}>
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
                <Pressable onPress={() => setEditingId(null)} style={[styles.iconBtn, { backgroundColor: c.tabIconDefault }]}>
                  <Text style={styles.iconText}>✕</Text>
                </Pressable>
              </>
            ) : (
              <>
                <Text style={[styles.habitEmoji, { color: c.text }]}>{habit.emoji ?? '•'}</Text>
                <Text style={[styles.habitName, { color: c.text }]} numberOfLines={1}>
                  {habit.name}
                </Text>
                <Pressable onPress={() => handleEdit(habit.id, habit.name)}>
                  <Text style={[styles.link, { color: c.tint }]}>Edit</Text>
                </Pressable>
                <Pressable onPress={() => handleDelete(habit.id, habit.name)}>
                  <Text style={[styles.link, { color: '#dc2626' }]}>Delete</Text>
                </Pressable>
                <View style={[styles.goalRow, { borderTopColor: c.border }]}>
                  <Text style={[styles.goalLabel, { color: c.tabIconDefault }]}>Monthly goal:</Text>
                  <TextInput
                    style={[styles.goalInput, { color: c.text, borderColor: c.border }]}
                    placeholder="e.g. 30"
                    placeholderTextColor={c.tabIconDefault}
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
                <View style={[styles.goalRow, { borderTopColor: c.border }]}>
                  <Text style={[styles.goalLabel, { color: c.tabIconDefault }]}>Remind at:</Text>
                  <TextInput
                    style={[styles.goalInput, { color: c.text, borderColor: c.border }]}
                    placeholder="09:00"
                    placeholderTextColor={c.tabIconDefault}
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
                    <Pressable style={[styles.goalBtn, { backgroundColor: c.tabIconDefault, marginLeft: 4 }]} onPress={() => clearReminder(habit.id)}>
                      <Text style={styles.goalBtnText}>Clear</Text>
                    </Pressable>
                  )}
                </View>
              </>
            )}
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 32 },
  sectionTitle: { fontSize: 18, fontWeight: '600', marginBottom: 10 },
  card: { padding: 16, borderRadius: 12, borderWidth: 1, marginBottom: 16 },
  email: { fontSize: 16, marginBottom: 12 },
  button: { paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  buttonOutline: { borderWidth: 1 },
  buttonTextOutline: { fontSize: 16, fontWeight: '600' },
  addRow: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    marginBottom: 10,
  },
  inputSmall: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
    marginRight: 8,
  },
  emojiRow: { marginBottom: 10, maxHeight: 44 },
  emojiBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  emojiText: { fontSize: 18 },
  addBtn: {
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  addBtnText: { color: '#fff', fontWeight: '600' },
  loader: { marginVertical: 24 },
  muted: { fontSize: 14, marginBottom: 16 },
  habitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 8,
  },
  habitEmoji: { fontSize: 18, marginRight: 8 },
  habitName: { flex: 1, fontSize: 16 },
  link: { fontSize: 14, marginLeft: 12 },
  iconBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  iconText: { color: '#fff', fontSize: 14 },
  goalRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8, paddingTop: 8, borderTopWidth: 1 },
  goalLabel: { fontSize: 12, marginRight: 8 },
  goalInput: { width: 56, borderWidth: 1, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4, fontSize: 14 },
  goalBtn: { marginLeft: 8, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6 },
  goalBtnText: { color: '#fff', fontSize: 12, fontWeight: '600' },
});

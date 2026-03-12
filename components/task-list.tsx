import { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { Task } from '@/lib/database.types';
import { Card } from '@/components/Card';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';

interface TaskListProps {
  tasks: Task[];
  loading: boolean;
  onToggle: (id: string, completed: boolean) => void;
  onDelete: (id: string) => void;
  onAdd: (title: string) => Promise<unknown>;
}

export function TaskList({ tasks, loading, onToggle, onDelete, onAdd }: TaskListProps) {
  const scheme = useColorScheme();
  const c = Colors[scheme];
  const [newTitle, setNewTitle] = useState('');
  const [adding, setAdding] = useState(false);

  const handleAdd = async () => {
    const t = newTitle.trim();
    if (!t || adding) return;
    setAdding(true);
    try {
      await onAdd(t);
      setNewTitle('');
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="small" color={c.tint} />
      </View>
    );
  }

  return (
    <Card>
      <View style={styles.addRow}>
        <TextInput
          style={[styles.input, { color: c.text, borderColor: c.border, backgroundColor: c.background }]}
          placeholder="New task..."
          placeholderTextColor={c.textSecondary}
          value={newTitle}
          onChangeText={setNewTitle}
          onSubmitEditing={handleAdd}
          editable={!adding}
        />
        <Pressable
          onPress={handleAdd}
          style={({ pressed }) => [styles.addBtn, { backgroundColor: c.tint }, pressed && { opacity: 0.9 }]}
          disabled={adding || !newTitle.trim()}
        >
          <Text style={styles.addBtnText}>Add</Text>
        </Pressable>
      </View>
      <FlatList
        data={tasks}
        scrollEnabled={false}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => onToggle(item.id, !item.completed)}
            style={({ pressed }) => [styles.taskRow, pressed && { opacity: 0.8 }]}
          >
            <View style={[styles.checkboxOuter, { borderColor: item.completed ? c.tint : c.border }]}>
              <View style={[styles.checkboxInner, item.completed && { backgroundColor: c.tint }]}>
                {item.completed && <Text style={styles.check}>✓</Text>}
              </View>
            </View>
            <Text
              style={[
                styles.taskTitle,
                { color: c.text },
                item.completed && styles.taskTitleDone,
              ]}
              numberOfLines={1}
            >
              {item.title}
            </Text>
            <Pressable onPress={() => onDelete(item.id)} hitSlop={8} style={styles.deleteWrap}>
              <Text style={[styles.delete, { color: c.textSecondary }]}>✕</Text>
            </Pressable>
          </Pressable>
        )}
        ListEmptyComponent={
          <Text style={[styles.empty, { color: c.textSecondary }]}>No tasks for this day</Text>
        }
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { padding: 24, alignItems: 'center' },
  addRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  input: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
  addBtn: {
    justifyContent: 'center',
    paddingHorizontal: 18,
    borderRadius: 12,
  },
  addBtnText: { color: '#fff', fontWeight: '600', fontSize: 15 },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(128,128,128,0.2)',
  },
  checkboxOuter: {
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 2,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxInner: {
    width: 16,
    height: 16,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  check: { color: '#fff', fontSize: 11, fontWeight: '700' },
  taskTitle: { flex: 1, fontSize: 16 },
  taskTitleDone: { textDecorationLine: 'line-through', opacity: 0.6 },
  deleteWrap: { padding: 6 },
  delete: { fontSize: 16 },
  empty: { paddingVertical: 20, textAlign: 'center', fontSize: 15 },
});

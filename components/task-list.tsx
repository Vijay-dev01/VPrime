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
    <View style={styles.container}>
      <View style={styles.addRow}>
        <TextInput
          style={[styles.input, { color: c.text, borderColor: c.border, backgroundColor: c.card }]}
          placeholder="New task..."
          placeholderTextColor={c.tabIconDefault}
          value={newTitle}
          onChangeText={setNewTitle}
          onSubmitEditing={handleAdd}
          editable={!adding}
        />
        <Pressable
          onPress={handleAdd}
          style={[styles.addBtn, { backgroundColor: c.tint }]}
          disabled={adding || !newTitle.trim()}
        >
          <Text style={styles.addBtnText}>Add</Text>
        </Pressable>
      </View>
      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={[styles.taskRow, { borderColor: c.border }]}>
            <Pressable
              onPress={() => onToggle(item.id, !item.completed)}
              style={styles.checkbox}
            >
              <View style={[styles.checkboxInner, item.completed && { backgroundColor: c.tint }]}>
                {item.completed && <Text style={styles.check}>✓</Text>}
              </View>
            </Pressable>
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
            <Pressable onPress={() => onDelete(item.id)} hitSlop={8}>
              <Text style={[styles.delete, { color: c.tabIconDefault }]}>✕</Text>
            </Pressable>
          </View>
        )}
        ListEmptyComponent={
          <Text style={[styles.empty, { color: c.tabIconDefault }]}>No tasks for this day</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { padding: 24, alignItems: 'center' },
  addRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  input: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
  addBtn: {
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  addBtnText: { color: '#fff', fontWeight: '600' },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  checkbox: { marginRight: 10 },
  checkboxInner: {
    width: 22,
    height: 22,
    borderWidth: 2,
    borderColor: '#94a3b8',
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  check: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
  taskTitle: { flex: 1, fontSize: 16 },
  taskTitleDone: { textDecorationLine: 'line-through', opacity: 0.7 },
  delete: { fontSize: 18, padding: 4 },
  empty: { paddingVertical: 16, textAlign: 'center' },
});

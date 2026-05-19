import { useState, useEffect } from 'react'
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet } from 'react-native'
import { colors } from '../theme/colors'
import { typography } from '../theme/typography'
import { Subtask } from '../types'
import * as database from '../services/database'

interface SubtaskListProps {
  taskId: string
}

export default function SubtaskList({ taskId }: SubtaskListProps) {
  const [subtasks, setSubtasks] = useState<Subtask[]>([])
  const [newTitle, setNewTitle] = useState('')

  useEffect(() => {
    database.getSubtasks(taskId).then(setSubtasks)
  }, [taskId])

  const handleAdd = async () => {
    if (!newTitle.trim()) return
    const subtask: Subtask = {
      id: crypto.randomUUID(),
      taskId,
      title: newTitle.trim(),
      completed: false,
      sortOrder: subtasks.length,
    }
    await database.createSubtask(subtask)
    setSubtasks((prev) => [...prev, subtask])
    setNewTitle('')
  }

  const handleToggle = async (subtask: Subtask) => {
    await database.toggleSubtask(subtask.id, !subtask.completed)
    setSubtasks((prev) =>
      prev.map((s) =>
        s.id === subtask.id ? { ...s, completed: !s.completed } : s
      )
    )
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Sous-tâches</Text>

      {subtasks.map((subtask) => (
        <TouchableOpacity
          key={subtask.id}
          style={styles.row}
          onPress={() => handleToggle(subtask)}
        >
          <View style={[styles.checkbox, subtask.completed && styles.checkboxDone]}>
            {subtask.completed && <Text style={styles.checkmark}>✓</Text>}
          </View>
          <Text style={[styles.title, subtask.completed && styles.titleDone]}>
            {subtask.title}
          </Text>
        </TouchableOpacity>
      ))}

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Ajouter une sous-tâche..."
          placeholderTextColor={colors.textSecondary}
          value={newTitle}
          onChangeText={setNewTitle}
          onSubmitEditing={handleAdd}
        />
        <TouchableOpacity style={styles.addBtn} onPress={handleAdd}>
          <Text style={styles.addBtnText}>+</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    marginTop: 8,
    gap: 4,
  },
  label: {
    ...typography.overline,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: colors.textSecondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxDone: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  checkmark: {
    color: colors.white,
    fontSize: 10,
    fontWeight: '700',
  },
  title: {
    ...typography.body,
    color: colors.textPrimary,
    flex: 1,
  },
  titleDone: {
    textDecorationLine: 'line-through',
    color: colors.textSecondary,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  input: {
    ...typography.body,
    color: colors.textPrimary,
    backgroundColor: colors.background,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flex: 1,
  },
  addBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addBtnText: {
    color: colors.white,
    fontSize: 18,
    fontWeight: '700',
  },
})

import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { colors } from '../theme/colors'
import { typography } from '../theme/typography'
import { Task } from '../types'

interface TaskCardProps {
  task: Task
  onPress: (task: Task) => void
  onToggle: (task: Task) => void
}

const priorityColors: Record<string, string> = {
  urgent: colors.danger,
  important: colors.warning,
  later: colors.success,
}

export default function TaskCard({ task, onPress, onToggle }: TaskCardProps) {
  return (
    <TouchableOpacity
      style={[styles.card, { borderLeftColor: priorityColors[task.priority] || colors.textSecondary }]}
      onPress={() => onPress(task)}
      activeOpacity={0.7}
    >
      <TouchableOpacity style={styles.checkbox} onPress={() => onToggle(task)}>
        <View style={[styles.checkboxInner, task.status === 'done' && styles.checkboxDone]}>
          {task.status === 'done' && <Text style={styles.checkmark}>✓</Text>}
        </View>
      </TouchableOpacity>
      <View style={styles.content}>
        <Text style={[styles.title, task.status === 'done' && styles.titleDone]} numberOfLines={2}>
          {task.title}
        </Text>
        {task.dueDate && (
          <Text style={styles.meta}>{task.dueDate}</Text>
        )}
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 8,
    borderLeftWidth: 3,
  },
  checkbox: {
    marginRight: 12,
  },
  checkboxInner: {
    width: 22,
    height: 22,
    borderRadius: 11,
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
    fontSize: 12,
    fontWeight: '700',
  },
  content: {
    flex: 1,
  },
  title: {
    ...typography.bodyBold,
    color: colors.textPrimary,
  },
  titleDone: {
    textDecorationLine: 'line-through',
    color: colors.textSecondary,
  },
  meta: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 4,
  },
})

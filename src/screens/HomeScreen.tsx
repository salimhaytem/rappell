import { useState, useMemo } from 'react'
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from 'react-native'
import { colors } from '../theme/colors'
import { typography } from '../theme/typography'
import { Task } from '../types'
import { useTasks } from '../hooks/useTasks'
import TaskCard from '../components/TaskCard'
import TaskModal from '../components/TaskModal'

type FilterKey = 'today' | 'week' | 'all'

const filters: { key: FilterKey; label: string }[] = [
  { key: 'today', label: "Aujourd'hui" },
  { key: 'week', label: 'Semaine' },
  { key: 'all', label: 'Toutes' },
]

const USER_ID = 'local-user'

export default function HomeScreen() {
  const [activeFilter, setActiveFilter] = useState<FilterKey>('today')
  const [modalVisible, setModalVisible] = useState(false)
  const { tasks, loading, createTask, toggleTask, getFilteredTasks, refresh } =
    useTasks(USER_ID)

  const filteredTasks = useMemo(
    () => getFilteredTasks(activeFilter),
    [activeFilter, getFilteredTasks]
  )

  const handleCreate = async (task: Omit<Task, 'createdAt' | 'updatedAt'>) => {
    await createTask(task)
    setModalVisible(false)
  }

  const renderHeader = () => (
    <View style={styles.header}>
      <Text style={styles.title}>
        {activeFilter === 'today'
          ? "Aujourd'hui"
          : activeFilter === 'week'
          ? 'Cette semaine'
          : 'Toutes les tâches'}
      </Text>

      <View style={styles.filterRow}>
        {filters.map((f) => (
          <TouchableOpacity
            key={f.key}
            style={[styles.filterChip, activeFilter === f.key && styles.filterChipActive]}
            onPress={() => setActiveFilter(f.key)}
          >
            <Text
              style={[
                styles.filterLabel,
                activeFilter === f.key && styles.filterLabelActive,
              ]}
            >
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  )

  if (loading) {
    return (
      <View style={styles.container}>
        {renderHeader()}
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>Chargement...</Text>
        </View>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      {renderHeader()}

      <FlatList
        data={filteredTasks}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TaskCard task={item} onPress={() => {}} onToggle={toggleTask} />
        )}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>Aucune tâche</Text>
            <Text style={styles.emptySubtext}>
              Appuyez sur le bouton + pour en créer une
            </Text>
          </View>
        }
      />

      <TaskModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onCreate={handleCreate}
        userId={USER_ID}
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => setModalVisible(true)}
        activeOpacity={0.8}
      >
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingTop: 60,
  },
  header: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  title: {
    ...typography.h1,
    color: colors.textPrimary,
    marginBottom: 16,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.surface,
  },
  filterChipActive: {
    backgroundColor: colors.primary,
  },
  filterLabel: {
    ...typography.bodyBold,
    color: colors.textSecondary,
  },
  filterLabelActive: {
    color: colors.white,
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 80,
  },
  emptyText: {
    ...typography.bodyBold,
    color: colors.textSecondary,
    marginBottom: 8,
  },
  emptySubtext: {
    ...typography.body,
    color: colors.textSecondary,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  fabIcon: {
    fontSize: 28,
    color: colors.white,
    fontWeight: '700',
    marginTop: -2,
  },
})

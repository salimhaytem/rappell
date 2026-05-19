import { View, Text, StyleSheet } from 'react-native'
import { colors } from '../theme/colors'
import { typography } from '../theme/typography'

export default function TasksScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Tâches</Text>
      <View style={styles.emptyState}>
        <Text style={styles.emptyText}>Toutes les tâches</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingTop: 60,
    paddingHorizontal: 16,
  },
  title: {
    ...typography.h1,
    color: colors.textPrimary,
    marginBottom: 24,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    ...typography.bodyBold,
    color: colors.textSecondary,
  },
})

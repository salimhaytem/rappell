import { View, Text, StyleSheet } from 'react-native'
import { colors } from '../theme/colors'
import { typography } from '../theme/typography'

export default function SettingsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Réglages</Text>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Compte</Text>
        <Text style={styles.row}>Se connecter</Text>
      </View>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Préférences</Text>
        <Text style={styles.row}>Notifications</Text>
        <Text style={styles.row}>Thème</Text>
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
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    ...typography.overline,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    marginBottom: 12,
    letterSpacing: 1,
  },
  row: {
    ...typography.body,
    color: colors.textPrimary,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
})

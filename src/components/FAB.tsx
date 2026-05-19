import { TouchableOpacity, StyleSheet, View, Text } from 'react-native'
import { colors } from '../theme/colors'

interface FABProps {
  onPress: () => void
  isRecording?: boolean
}

export default function FAB({ onPress, isRecording }: FABProps) {
  return (
    <TouchableOpacity
      style={[styles.fab, isRecording && styles.recording]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={styles.iconContainer}>
        {isRecording ? (
          <View style={styles.stopIcon} />
        ) : (
          <Text style={styles.micIcon}>🎤</Text>
        )}
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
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
    zIndex: 100,
  },
  recording: {
    backgroundColor: colors.danger,
  },
  iconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  micIcon: {
    fontSize: 24,
  },
  stopIcon: {
    width: 20,
    height: 20,
    borderRadius: 4,
    backgroundColor: colors.white,
  },
})

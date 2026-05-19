import { useState } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native'
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker'
import { colors } from '../theme/colors'
import { typography } from '../theme/typography'
import { Task, TaskPriority } from '../types'
import Waveform from './Waveform'
import { useRecording } from '../hooks/useRecording'

interface TaskModalProps {
  visible: boolean
  onClose: () => void
  onCreate: (task: Omit<Task, 'createdAt' | 'updatedAt'>) => Promise<void>
  userId: string
}

const priorities: { key: TaskPriority; label: string; color: string }[] = [
  { key: 'urgent', label: 'Urgent', color: colors.danger },
  { key: 'important', label: 'Important', color: colors.warning },
  { key: 'later', label: 'Plus tard', color: colors.success },
]

function formatDate(date: Date): string {
  const today = new Date()
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  const isToday = date.toDateString() === today.toDateString()
  const isTomorrow = date.toDateString() === tomorrow.toDateString()

  const day = date.getDate().toString().padStart(2, '0')
  const month = (date.getMonth() + 1).toString().padStart(2, '0')

  if (isToday) return `Aujourd'hui, ${day}/${month}`
  if (isTomorrow) return `Demain, ${day}/${month}`
  return `${day}/${month}/${date.getFullYear()}`
}

function getQuickDates(): { label: string; date: Date }[] {
  const today = new Date()
  today.setHours(23, 59, 0, 0)

  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  const nextWeek = new Date(today)
  nextWeek.setDate(nextWeek.getDate() + 7)

  return [
    { label: "Aujourd'hui", date: today },
    { label: 'Demain', date: tomorrow },
    { label: 'Semaine proch.', date: nextWeek },
  ]
}

export default function TaskModal({ visible, onClose, onCreate, userId }: TaskModalProps) {
  const [title, setTitle] = useState('')
  const [priority, setPriority] = useState<TaskPriority>('later')
  const [category, setCategory] = useState('')
  const [showInput, setShowInput] = useState(false)
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [showPicker, setShowPicker] = useState(false)

  const { isRecording, duration, audioUri, startRecording, stopRecording } = useRecording()

  const handleCreate = async () => {
    if (!title.trim() && !audioUri) return

    await onCreate({
      id: crypto.randomUUID(),
      userId,
      title: title.trim() || 'Tâche vocale',
      priority,
      category: category || undefined,
      status: 'pending',
      dueDate: selectedDate?.toISOString(),
    })

    setTitle('')
    setPriority('later')
    setCategory('')
    setShowInput(false)
    setSelectedDate(null)
    onClose()
  }

  const handleRecordPress = async () => {
    if (isRecording) {
      await stopRecording()
      setShowInput(true)
    } else {
      await startRecording()
    }
  }

  const handleDateChange = (_event: DateTimePickerEvent, date?: Date) => {
    setShowPicker(false)
    if (date) setSelectedDate(date)
  }

  return (
    <Modal visible={visible} transparent animationType="slide">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.overlay}
      >
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.title}>Nouvelle tâche</Text>

            {!showInput ? (
              <View style={styles.voiceSection}>
                <TouchableOpacity
                  style={[styles.recordButton, isRecording && styles.recording]}
                  onPress={handleRecordPress}
                >
                  <Text style={styles.recordIcon}>
                    {isRecording ? '⬛' : '🎤'}
                  </Text>
                </TouchableOpacity>
                <Text style={styles.recordLabel}>
                  {isRecording
                    ? `Enregistrement... ${Math.floor(duration / 1000)}s`
                    : 'Appuyez pour dicter'}
                </Text>
                <Waveform isRecording={isRecording} />
                <TouchableOpacity
                  style={styles.textToggle}
                  onPress={() => setShowInput(true)}
                >
                  <Text style={styles.textToggleLabel}>Ou saisir du texte</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.inputSection}>
                <TextInput
                  style={styles.textInput}
                  placeholder="Que devez-vous faire ?"
                  placeholderTextColor={colors.textSecondary}
                  value={title}
                  onChangeText={setTitle}
                  autoFocus
                  multiline
                />

                {audioUri && (
                  <TouchableOpacity style={styles.audioChip}>
                    <Text style={styles.audioChipText}>🎤 Audio joint</Text>
                  </TouchableOpacity>
                )}

                <Text style={styles.sectionLabel}>Date d'échéance</Text>
                <View style={styles.quickDates}>
                  {getQuickDates().map((qd) => (
                    <TouchableOpacity
                      key={qd.label}
                      style={[
                        styles.dateChip,
                        selectedDate?.toDateString() === qd.date.toDateString() && styles.dateChipActive,
                      ]}
                      onPress={() => setSelectedDate(qd.date)}
                    >
                      <Text
                        style={[
                          styles.dateChipLabel,
                          selectedDate?.toDateString() === qd.date.toDateString() && styles.dateChipLabelActive,
                        ]}
                      >
                        {qd.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                  <TouchableOpacity
                    style={[
                      styles.dateChip,
                      showPicker && styles.dateChipActive,
                    ]}
                    onPress={() => setShowPicker(true)}
                  >
                    <Text style={[styles.dateChipLabel, showPicker && styles.dateChipLabelActive]}>
                      📅
                    </Text>
                  </TouchableOpacity>
                </View>

                {selectedDate && (
                  <Text style={styles.selectedDate}>{formatDate(selectedDate)}</Text>
                )}

                {showPicker && (
                  <DateTimePicker
                    value={selectedDate || new Date()}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={handleDateChange}
                    minimumDate={new Date()}
                  />
                )}

                <Text style={styles.sectionLabel}>Priorité</Text>
                <View style={styles.priorityRow}>
                  {priorities.map((p) => (
                    <TouchableOpacity
                      key={p.key}
                      style={[
                        styles.pill,
                        priority === p.key && { backgroundColor: p.color },
                      ]}
                      onPress={() => setPriority(p.key)}
                    >
                      <Text
                        style={[
                          styles.pillLabel,
                          priority === p.key && styles.pillLabelActive,
                        ]}
                      >
                        {p.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <TextInput
                  style={styles.categoryInput}
                  placeholder="Catégorie (optionnelle)"
                  placeholderTextColor={colors.textSecondary}
                  value={category}
                  onChangeText={setCategory}
                />

                <View style={styles.actions}>
                  <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
                    <Text style={styles.cancelLabel}>Annuler</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.createBtn, !title.trim() && styles.createBtnDisabled]}
                    onPress={handleCreate}
                    disabled={!title.trim()}
                  >
                    <Text style={styles.createLabel}>Créer</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  )
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingBottom: 40,
    maxHeight: '85%',
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.textSecondary,
    alignSelf: 'center',
    marginTop: 12,
    marginBottom: 20,
  },
  title: {
    ...typography.h2,
    color: colors.textPrimary,
    marginBottom: 24,
  },
  voiceSection: {
    alignItems: 'center',
    gap: 16,
    paddingBottom: 24,
  },
  recordButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  recording: {
    backgroundColor: colors.danger,
  },
  recordIcon: {
    fontSize: 32,
  },
  recordLabel: {
    ...typography.body,
    color: colors.textSecondary,
  },
  textToggle: {
    paddingVertical: 12,
  },
  textToggleLabel: {
    ...typography.bodyBold,
    color: colors.primary,
  },
  inputSection: {
    gap: 16,
  },
  textInput: {
    ...typography.body,
    color: colors.textPrimary,
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 16,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  audioChip: {
    backgroundColor: colors.background,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignSelf: 'flex-start',
  },
  audioChipText: {
    ...typography.caption,
    color: colors.primary,
  },
  sectionLabel: {
    ...typography.overline,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  quickDates: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  dateChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.background,
  },
  dateChipActive: {
    backgroundColor: colors.primary,
  },
  dateChipLabel: {
    ...typography.bodyBold,
    color: colors.textSecondary,
  },
  dateChipLabelActive: {
    color: colors.white,
  },
  selectedDate: {
    ...typography.caption,
    color: colors.primary,
  },
  priorityRow: {
    flexDirection: 'row',
    gap: 8,
  },
  pill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.background,
  },
  pillLabel: {
    ...typography.bodyBold,
    color: colors.textSecondary,
  },
  pillLabelActive: {
    color: colors.white,
  },
  categoryInput: {
    ...typography.body,
    color: colors.textPrimary,
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 14,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: colors.background,
    alignItems: 'center',
  },
  cancelLabel: {
    ...typography.bodyBold,
    color: colors.textSecondary,
  },
  createBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: 'center',
  },
  createBtnDisabled: {
    opacity: 0.4,
  },
  createLabel: {
    ...typography.bodyBold,
    color: colors.white,
  },
})

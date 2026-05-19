import { Audio, InterruptionModeAndroid, InterruptionModeIOS } from 'expo-av'

export interface RecordingStatus {
  isRecording: boolean
  durationMs: number
  uri?: string
}

let recording: Audio.Recording | null = null
let onStatusUpdate: ((status: RecordingStatus) => void) | null = null

export async function requestAudioPermission(): Promise<boolean> {
  const { granted } = await Audio.requestPermissionsAsync()
  return granted
}

export async function startRecording(onStatus?: (status: RecordingStatus) => void): Promise<void> {
  await Audio.setAudioModeAsync({
    allowsRecordingIOS: true,
    playsInSilentModeIOS: true,
    interruptionModeIOS: InterruptionModeIOS.DuckOthers,
    interruptionModeAndroid: InterruptionModeAndroid.DuckOthers,
    shouldDuckAndroid: true,
  })

  const { recording: newRecording } = await Audio.Recording.createAsync(
    Audio.RecordingOptionsPresets.HIGH_QUALITY
  )

  recording = newRecording
  onStatusUpdate = onStatus ?? null

  if (onStatusUpdate) {
    recording.setOnRecordingStatusUpdate((status) => {
      onStatusUpdate?.({
        isRecording: status.isRecording,
        durationMs: status.durationMillis ?? 0,
      })
    })
  }
}

export async function stopRecording(): Promise<string | undefined> {
  if (!recording) return undefined

  await recording.stopAndUnloadAsync()
  const uri = recording.getURI()
  recording = null
  onStatusUpdate = null
  return uri ?? undefined
}

export async function playRecording(uri: string): Promise<void> {
  const { sound } = await Audio.Sound.createAsync({ uri })
  await sound.playAsync()
  sound.setOnPlaybackStatusUpdate((status) => {
    if (status.isLoaded && status.didJustFinish) {
      sound.unloadAsync()
    }
  })
}

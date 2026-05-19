import { useState, useCallback, useRef } from 'react'
import * as audioService from '../services/audio'
import { RecordingStatus } from '../services/audio'

export function useRecording() {
  const [isRecording, setIsRecording] = useState(false)
  const [duration, setDuration] = useState(0)
  const [audioUri, setAudioUri] = useState<string | undefined>()
  const statusRef = useRef<RecordingStatus | null>(null)

  const start = useCallback(async () => {
    const granted = await audioService.requestAudioPermission()
    if (!granted) return

    setIsRecording(true)
    setDuration(0)
    setAudioUri(undefined)

    await audioService.startRecording((status) => {
      statusRef.current = status
      setDuration(status.durationMs)
    })
  }, [])

  const stop = useCallback(async () => {
    setIsRecording(false)
    const uri = await audioService.stopRecording()
    if (uri) setAudioUri(uri)
    return uri
  }, [])

  const play = useCallback(async (uri: string) => {
    await audioService.playRecording(uri)
  }, [])

  return {
    isRecording,
    duration,
    audioUri,
    startRecording: start,
    stopRecording: stop,
    playRecording: play,
  }
}

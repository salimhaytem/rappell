import { useEffect, useRef } from 'react'
import { View, Animated, StyleSheet } from 'react-native'
import { colors } from '../theme/colors'

interface WaveformProps {
  isRecording: boolean
  barCount?: number
}

export default function Waveform({ isRecording, barCount = 40 }: WaveformProps) {
  const animValues = useRef(
    Array.from({ length: barCount }, () => new Animated.Value(0.2))
  ).current

  useEffect(() => {
    if (!isRecording) {
      animValues.forEach((anim) => anim.setValue(0.2))
      return
    }

    const animations = animValues.map((anim, i) =>
      Animated.sequence([
        Animated.timing(anim, {
          toValue: 0.4 + Math.random() * 0.8,
          duration: 200 + Math.random() * 150,
          useNativeDriver: true,
        }),
        Animated.timing(anim, {
          toValue: 0.2,
          duration: 200 + Math.random() * 150,
          useNativeDriver: true,
        }),
      ])
    )

    const loop = Animated.loop(Animated.stagger(40, animations))
    loop.start()
    return () => loop.stop()
  }, [isRecording])

  return (
    <View style={styles.container}>
      {animValues.map((anim, i) => (
        <Animated.View
          key={i}
          style={[
            styles.bar,
            {
              height: anim.interpolate({
                inputRange: [0.2, 1],
                outputRange: [8, 48],
              }),
              backgroundColor: isRecording ? colors.primary : colors.textSecondary,
            },
          ]}
        />
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    height: 56,
    paddingHorizontal: 16,
  },
  bar: {
    width: 4,
    borderRadius: 2,
    opacity: 0.8,
  },
})

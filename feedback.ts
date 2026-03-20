// Haptic feedback — Android only (iOS blocks web haptics)
export function haptic(type: 'light' | 'medium' | 'heavy' = 'light') {
  if (typeof window === 'undefined') return
  try {
    if (navigator.vibrate) {
      const patterns = { light: [10], medium: [25], heavy: [40, 15, 40] }
      navigator.vibrate(patterns[type])
    }
  } catch {
    // silently fail
  }
}

// Shared AudioContext — reuse across calls, iOS requires resume() after user gesture
let audioCtx: AudioContext | null = null

function getAudioContext(): AudioContext | null {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext
    if (!AudioCtx) return null
    if (!audioCtx || audioCtx.state === 'closed') {
      audioCtx = new AudioCtx()
    }
    return audioCtx
  } catch {
    return null
  }
}

// Reset sound — smooth descending tone like iOS mail swipe-to-delete
export function playResetSound() {
  try {
    if (typeof window === 'undefined') return
    const ctx = getAudioContext()
    if (!ctx) return

    const play = () => {
      const now = ctx.currentTime

      // Two oscillators slightly detuned for warmth
      const osc1 = ctx.createOscillator()
      const osc2 = ctx.createOscillator()
      const gain = ctx.createGain()
      const filter = ctx.createBiquadFilter()

      osc1.type = 'triangle'
      osc2.type = 'triangle'

      // Smooth descending pitch — starts mid, falls off gently
      osc1.frequency.setValueAtTime(320, now)
      osc1.frequency.exponentialRampToValueAtTime(120, now + 0.35)
      osc2.frequency.setValueAtTime(325, now) // slight detune for warmth
      osc2.frequency.exponentialRampToValueAtTime(122, now + 0.35)

      // Soft lowpass to remove harshness
      filter.type = 'lowpass'
      filter.frequency.value = 800
      filter.Q.value = 0.5

      // Gentle volume — soft attack, smooth long decay
      gain.gain.setValueAtTime(0.0001, now)
      gain.gain.exponentialRampToValueAtTime(0.12, now + 0.04)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.4)

      osc1.connect(filter)
      osc2.connect(filter)
      filter.connect(gain)
      gain.connect(ctx.destination)

      osc1.start(now)
      osc2.start(now)
      osc1.stop(now + 0.4)
      osc2.stop(now + 0.4)
    }

    if (ctx.state === 'suspended') {
      ctx.resume().then(play).catch(() => {})
    } else {
      play()
    }
  } catch {
    // silently fail
  }
}

export function resetFeedback() {
  haptic('medium')
  playResetSound()
}

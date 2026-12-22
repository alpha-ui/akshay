let audioContext = null

const PRESETS = {
  hover: { from: 1900, to: 1700, duration: 0.035, gain: 0.012, wave: 'square' },
  click: { from: 620, to: 980, duration: 0.07, gain: 0.035, wave: 'triangle' },
  open: { from: 420, to: 880, duration: 0.14, gain: 0.03, wave: 'sine' },
  close: { from: 880, to: 360, duration: 0.12, gain: 0.03, wave: 'sine' },
  success: { from: 660, to: 1320, duration: 0.18, gain: 0.03, wave: 'triangle' },
}

export function unlockAudio() {
  if (typeof window === 'undefined') return null
  const AudioCtor = window.AudioContext || window.webkitAudioContext
  if (!AudioCtor) return null
  if (!audioContext) audioContext = new AudioCtor()
  if (audioContext.state === 'suspended') audioContext.resume()
  return audioContext
}

export function playTone(type = 'click') {
  if (!audioContext) return
  const preset = PRESETS[type] ?? PRESETS.click
  const now = audioContext.currentTime
  const osc = audioContext.createOscillator()
  const gain = audioContext.createGain()

  osc.type = preset.wave
  osc.frequency.setValueAtTime(preset.from, now)
  osc.frequency.exponentialRampToValueAtTime(preset.to, now + preset.duration)
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(preset.gain, now + 0.008)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + preset.duration)

  osc.connect(gain).connect(audioContext.destination)
  osc.start(now)
  osc.stop(now + preset.duration + 0.02)
}

let audioContext

function context() {
  if (typeof window === 'undefined') return null
  const AudioContextClass = window.AudioContext || window.webkitAudioContext
  if (!AudioContextClass) return null
  if (!audioContext) audioContext = new AudioContextClass()
  if (audioContext.state === 'suspended') audioContext.resume().catch(() => {})
  return audioContext
}

export function wakeAudio() {
  context()
}

function gainEnvelope(ctx, start, peak, end) {
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(Math.max(peak, 0.001), start)
  gain.gain.exponentialRampToValueAtTime(0.001, end)
  gain.connect(ctx.destination)
  return gain
}

export function playPegClick(speedFactor = 1) {
  const ctx = context()
  if (!ctx) return
  const now = ctx.currentTime
  const oscillator = ctx.createOscillator()
  const filter = ctx.createBiquadFilter()
  const gain = gainEnvelope(ctx, now, 0.35, now + 0.035)
  oscillator.type = 'triangle'
  oscillator.frequency.setValueAtTime(800 + Math.min(speedFactor * 350, 600), now)
  oscillator.frequency.exponentialRampToValueAtTime(140, now + 0.028)
  filter.type = 'bandpass'
  filter.frequency.value = 1200
  filter.Q.value = 3
  oscillator.connect(filter)
  filter.connect(gain)
  oscillator.start(now)
  oscillator.stop(now + 0.04)
}

export function playSwoosh(direction) {
  const ctx = context()
  if (!ctx) return
  const now = ctx.currentTime
  const duration = 0.45
  const length = Math.ceil(ctx.sampleRate * duration)
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
  const samples = buffer.getChannelData(0)
  for (let index = 0; index < length; index += 1) samples[index] = Math.random() * 2 - 1
  const source = ctx.createBufferSource()
  const filter = ctx.createBiquadFilter()
  const gain = ctx.createGain()
  source.buffer = buffer
  filter.type = 'bandpass'
  filter.Q.value = 4
  filter.frequency.setValueAtTime(direction === 'in' ? 300 : 1400, now)
  filter.frequency.exponentialRampToValueAtTime(direction === 'in' ? 1400 : 250, now + duration)
  gain.gain.setValueAtTime(0.001, now)
  gain.gain.linearRampToValueAtTime(0.32, now + duration * 0.4)
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration)
  source.connect(filter)
  filter.connect(gain)
  gain.connect(ctx.destination)
  source.start(now)
  source.stop(now + duration)
}

export function playBankruptWhistle() {
  const ctx = context()
  if (!ctx) return
  const now = ctx.currentTime
  const oscillator = ctx.createOscillator()
  oscillator.type = 'sine'
  oscillator.frequency.setValueAtTime(1200, now)
  oscillator.frequency.exponentialRampToValueAtTime(1800, now + 0.2)
  oscillator.frequency.exponentialRampToValueAtTime(220, now + 1.2)
  oscillator.connect(gainEnvelope(ctx, now, 0.22, now + 1.2))
  oscillator.start(now)
  oscillator.stop(now + 1.21)
}

export function playBuzzer() {
  const ctx = context()
  if (!ctx) return
  const now = ctx.currentTime
  for (const detune of [-8, 8]) {
    const oscillator = ctx.createOscillator()
    oscillator.type = 'sawtooth'
    oscillator.frequency.value = 170
    oscillator.detune.value = detune
    oscillator.connect(gainEnvelope(ctx, now, 0.08, now + 0.32))
    oscillator.start(now)
    oscillator.stop(now + 0.33)
  }
}

export function playWinChime() {
  const ctx = context()
  if (!ctx) return
  const now = ctx.currentTime
  for (const [index, frequency] of [1046.5, 1318.5, 1568].entries()) {
    const oscillator = ctx.createOscillator()
    const start = now + index * 0.085
    oscillator.type = 'sine'
    oscillator.frequency.value = frequency
    oscillator.connect(gainEnvelope(ctx, start, 0.12, start + 0.55))
    oscillator.start(start)
    oscillator.stop(start + 0.56)
  }
}

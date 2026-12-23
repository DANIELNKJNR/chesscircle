// Sounds are synthesized with the Web Audio API: no audio files, nothing to license.
let audioCtx = null
let enabled = true

try {
  enabled = localStorage.getItem('cc_sound') !== 'off'
} catch {
  // storage unavailable: keep sounds on
}

function getCtx() {
  if (typeof window === 'undefined') return null
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext
    if (!AudioContextClass) return null
    audioCtx = new AudioContextClass()
  }
  if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {})
  return audioCtx
}

// Browsers only allow audio after a tap, so unlock it on the first one.
if (typeof window !== 'undefined') {
  window.addEventListener('pointerdown', getCtx, { once: true })
}

function tone({ freq, endFreq = freq, duration = 0.08, type = 'sine', gain = 0.2, delay = 0 }) {
  const c = getCtx()
  if (!c || !enabled) return
  const t0 = c.currentTime + delay
  const osc = c.createOscillator()
  const amp = c.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, t0)
  osc.frequency.exponentialRampToValueAtTime(Math.max(endFreq, 1), t0 + duration)
  amp.gain.setValueAtTime(0.0001, t0)
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.006)
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + duration)
  osc.connect(amp).connect(c.destination)
  osc.start(t0)
  osc.stop(t0 + duration + 0.03)
}

// A short burst of filtered noise: the "wood on wood" part of a piece landing.
function knock({ duration = 0.05, gain = 0.2, delay = 0 }) {
  const c = getCtx()
  if (!c || !enabled) return
  const length = Math.max(1, Math.floor(c.sampleRate * duration))
  const buffer = c.createBuffer(1, length, c.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length)
  const src = c.createBufferSource()
  src.buffer = buffer
  const filter = c.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.value = 1500
  const amp = c.createGain()
  amp.gain.value = gain
  src.connect(filter).connect(amp).connect(c.destination)
  src.start(c.currentTime + delay)
}

export const isSoundEnabled = () => enabled

export function setSoundEnabled(on) {
  enabled = on
  try {
    localStorage.setItem('cc_sound', on ? 'on' : 'off')
  } catch {
    // ignore
  }
}

export function vibrate(ms = 10) {
  if (enabled && typeof navigator !== 'undefined') navigator.vibrate?.(ms)
}

export function playMove() {
  knock({ duration: 0.05, gain: 0.18 })
  tone({ freq: 190, endFreq: 95, duration: 0.07, type: 'triangle', gain: 0.18 })
}

export function playCapture() {
  knock({ duration: 0.08, gain: 0.3 })
  tone({ freq: 150, endFreq: 70, duration: 0.1, type: 'triangle', gain: 0.26 })
}

export function playCastle() {
  playMove()
  knock({ duration: 0.05, gain: 0.18, delay: 0.12 })
  tone({ freq: 190, endFreq: 95, duration: 0.07, type: 'triangle', gain: 0.18, delay: 0.12 })
}

export function playCheck() {
  tone({ freq: 740, duration: 0.12, gain: 0.14 })
  tone({ freq: 988, duration: 0.14, gain: 0.14, delay: 0.1 })
}

export function playGameStart() {
  tone({ freq: 392, duration: 0.12, gain: 0.16 })
  tone({ freq: 523, duration: 0.18, gain: 0.16, delay: 0.11 })
}

export function playGameEnd() {
  tone({ freq: 523, duration: 0.14, gain: 0.16 })
  tone({ freq: 392, duration: 0.16, gain: 0.16, delay: 0.14 })
  tone({ freq: 294, duration: 0.28, gain: 0.16, delay: 0.3 })
}

export function playLowTime() {
  tone({ freq: 1200, duration: 0.05, gain: 0.08 })
}

// Picks the right sound for a move written in standard notation (SAN).
export function playForSan(san) {
  if (/[+#]/.test(san)) playCheck()
  else if (san.startsWith('O-O')) playCastle()
  else if (san.includes('x')) playCapture()
  else playMove()
}
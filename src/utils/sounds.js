// Sounds: recorded files from /public/sounds when present, otherwise generated with the Web Audio API.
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

// ----- Recorded samples (optional) -----
// /sounds/manifest.json lists the files that exist. Names like move.mp3, move2.mp3, move3.mp3
// are variations of the same sound, picked at random.
const samples = {}
let loadingStarted = false

async function fetchBuffer(url) {
  const c = getCtx()
  if (!c) return null
  try {
    const res = await fetch(url)
    if (!res.ok) return null
    if ((res.headers.get('content-type') || '').includes('text/html')) return null
    return await c.decodeAudioData(await res.arrayBuffer())
  } catch {
    return null
  }
}

async function loadSamples() {
  let files = []
  try {
    const res = await fetch('/sounds/manifest.json')
    if (res.ok) files = await res.json()
  } catch {
    return
  }
  if (!Array.isArray(files)) return

  await Promise.all(
    files.map(async (file) => {
      const m = /^([a-z]+)([2-9])?\.(mp3|ogg|wav)$/i.exec(file)
      if (!m) return
      const buffer = await fetchBuffer(`/sounds/${file}`)
      if (!buffer) return
      const name = m[1].toLowerCase()
      samples[name] = [...(samples[name] ?? []), buffer]
    }),
  )
}

function playSample(name, gain = 0.9) {
  const c = getCtx()
  const list = samples[name]
  if (!c || !enabled || !list || list.length === 0) return false
  const src = c.createBufferSource()
  src.buffer = list[Math.floor(Math.random() * list.length)]
  src.playbackRate.value = 1 + (Math.random() * 2 - 1) * 0.04
  const amp = c.createGain()
  amp.gain.value = gain
  src.connect(amp).connect(c.destination)
  src.start()
  return true
}

// Browsers only allow audio after a tap, so unlock it (and start loading samples) on the first one.
if (typeof window !== 'undefined') {
  window.addEventListener(
    'pointerdown',
    () => {
      getCtx()
      if (!loadingStarted) {
        loadingStarted = true
        loadSamples()
      }
    },
    { once: true },
  )
}

// ----- Generated sounds (fallback) -----
const jit = (freq, amount = 0.03) => freq * (1 + (Math.random() * 2 - 1) * amount)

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

// ms or a pattern like [60, 40, 60]
export function vibrate(pattern = 10) {
  if (enabled && typeof navigator !== 'undefined') navigator.vibrate?.(pattern)
}

// Each sound plays its recorded file when there is one, and the generated version otherwise.
const withSample = (name, synth, gain) => () => {
  if (!playSample(name, gain)) synth()
}

// ----- Moves -----
export const playMove = withSample('move', () => {
  knock({ duration: 0.05, gain: 0.18 })
  tone({ freq: jit(190), endFreq: 95, duration: 0.07, type: 'triangle', gain: 0.18 })
})

export const playCapture = withSample('capture', () => {
  knock({ duration: 0.09, gain: 0.32 })
  tone({ freq: jit(150), endFreq: 65, duration: 0.12, type: 'triangle', gain: 0.28 })
  tone({ freq: jit(300), endFreq: 120, duration: 0.06, type: 'square', gain: 0.05 })
})

export const playCastle = withSample('castle', () => {
  knock({ duration: 0.05, gain: 0.18 })
  tone({ freq: 190, endFreq: 95, duration: 0.07, type: 'triangle', gain: 0.18 })
  knock({ duration: 0.05, gain: 0.18, delay: 0.12 })
  tone({ freq: 190, endFreq: 95, duration: 0.07, type: 'triangle', gain: 0.18, delay: 0.12 })
})

export const playPromote = withSample('promote', () => {
  knock({ duration: 0.05, gain: 0.18 })
  tone({ freq: 190, endFreq: 95, duration: 0.07, type: 'triangle', gain: 0.18 })
  tone({ freq: 660, duration: 0.1, gain: 0.12, delay: 0.08 })
  tone({ freq: 880, duration: 0.1, gain: 0.12, delay: 0.16 })
  tone({ freq: 1320, duration: 0.22, gain: 0.12, delay: 0.24 })
})

export const playCheck = withSample('check', () => {
  knock({ duration: 0.05, gain: 0.18 })
  tone({ freq: 190, endFreq: 95, duration: 0.07, type: 'triangle', gain: 0.18 })
  tone({ freq: 740, duration: 0.12, gain: 0.14, delay: 0.05 })
  tone({ freq: 988, duration: 0.16, gain: 0.14, delay: 0.15 })
})

export const playMate = withSample('mate', () => {
  knock({ duration: 0.2, gain: 0.36 })
  tone({ freq: 110, endFreq: 45, duration: 0.5, gain: 0.36 })
  tone({ freq: 196, duration: 0.3, type: 'triangle', gain: 0.15, delay: 0.05 })
})

export const playIllegal = withSample(
  'illegal',
  () => {
    tone({ freq: 140, endFreq: 90, duration: 0.14, type: 'square', gain: 0.1 })
  },
  0.7,
)

// ----- Game flow -----
export const playGameStart = withSample('start', () => {
  tone({ freq: 392, duration: 0.12, gain: 0.16 })
  tone({ freq: 523, duration: 0.18, gain: 0.16, delay: 0.11 })
})

export const playGameEnd = withSample('end', () => {
  tone({ freq: 523, duration: 0.14, gain: 0.16 })
  tone({ freq: 392, duration: 0.16, gain: 0.16, delay: 0.14 })
  tone({ freq: 294, duration: 0.28, gain: 0.16, delay: 0.3 })
})

// A rising arpeggio with a sparkle on top.
export const playWin = withSample('win', () => {
  const notes = [523.25, 659.25, 783.99, 1046.5]
  notes.forEach((freq, i) => tone({ freq, duration: 0.16, type: 'triangle', gain: 0.17, delay: i * 0.11 }))
  tone({ freq: 1046.5, duration: 0.7, gain: 0.14, delay: 0.44 })
  tone({ freq: 1318.5, duration: 0.6, gain: 0.1, delay: 0.5 })
  tone({ freq: 1568, duration: 0.5, gain: 0.07, delay: 0.62 })
})

export const playLoss = withSample('loss', () => {
  const notes = [392, 349.23, 311.13, 261.63]
  notes.forEach((freq, i) => tone({ freq, duration: 0.22, type: 'triangle', gain: 0.15, delay: i * 0.18 }))
  tone({ freq: 196, duration: 0.5, type: 'triangle', gain: 0.12, delay: 0.6 })
})

export const playDraw = withSample('draw', () => {
  tone({ freq: 523, duration: 0.15, type: 'triangle', gain: 0.15 })
  tone({ freq: 392, duration: 0.28, type: 'triangle', gain: 0.15, delay: 0.15 })
})

// Called once per second in the last 10 seconds: higher and louder as time runs out.
export function playLowTime(seconds = 10) {
  if (playSample('lowtime', seconds <= 3 ? 1 : 0.6)) return
  tone({
    freq: 900 + (10 - seconds) * 70,
    duration: 0.06,
    gain: seconds <= 3 ? 0.14 : 0.08,
  })
}

// ----- Notifications and voice -----
export const playNotify = withSample('notify', () => {
  tone({ freq: 880, duration: 0.1, gain: 0.12 })
  tone({ freq: 1175, duration: 0.14, gain: 0.12, delay: 0.1 })
})

export const playChime = withSample('chime', () => {
  tone({ freq: 659, duration: 0.1, gain: 0.12 })
  tone({ freq: 880, duration: 0.12, gain: 0.12, delay: 0.09 })
  tone({ freq: 1175, duration: 0.2, gain: 0.12, delay: 0.2 })
})

// Rings until stopped. Returns the function that stops it.
export function startRingtone() {
  const ring = () => {
    if (!playSample('ring', 0.8)) {
      tone({ freq: 880, duration: 0.18, gain: 0.12 })
      tone({ freq: 660, duration: 0.18, gain: 0.12, delay: 0.22 })
      tone({ freq: 880, duration: 0.18, gain: 0.12, delay: 0.5 })
      tone({ freq: 660, duration: 0.18, gain: 0.12, delay: 0.72 })
    }
    vibrate([200, 100, 200])
  }
  ring()
  const id = setInterval(ring, 2200)
  return () => clearInterval(id)
}

// Picks the right sound for a move written in standard notation (SAN).
export function playForSan(san) {
  if (san.includes('#')) playMate()
  else if (san.includes('+')) playCheck()
  else if (san.includes('=')) playPromote()
  else if (san.startsWith('O-O')) playCastle()
  else if (san.includes('x')) playCapture()
  else playMove()
}

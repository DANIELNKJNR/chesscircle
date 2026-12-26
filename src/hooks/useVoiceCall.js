import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchIceServers, openSignalChannel } from '../services/voiceService'

const RING_MS = 30000
const CONNECT_MS = 20000

function micErrorCode(err) {
  if (!navigator.mediaDevices?.getUserMedia) return 'mic_unsupported'
  if (err?.name === 'NotAllowedError' || err?.name === 'SecurityError') return 'mic_denied'
  if (err?.name === 'NotFoundError' || err?.name === 'OverconstrainedError') return 'no_mic'
  return 'mic_error'
}

// phase: idle | calling | ringing | connecting | connected
export function useVoiceCall({ gameId, userId, enabled }) {
  const [phase, setPhaseState] = useState('idle')
  const [error, setError] = useState(null)
  const [ready, setReady] = useState(false)
  const [muted, setMuted] = useState(false)
  const [remoteMuted, setRemoteMuted] = useState(false)
  const [audioBlocked, setAudioBlocked] = useState(false)

  const phaseRef = useRef('idle')
  const sigRef = useRef(null)
  const pcRef = useRef(null)
  const streamRef = useRef(null)
  const audioRef = useRef(null)
  const pendingIce = useRef([])
  const remoteSet = useRef(false)
  const queue = useRef(Promise.resolve())
  const timer = useRef(null)
  const handlersRef = useRef({ handleSignal: async () => {}, fail: () => {} })

  const setPhase = useCallback((p) => {
    phaseRef.current = p
    setPhaseState(p)
  }, [])

  const send = useCallback(
    (msg) => {
      sigRef.current?.send({ ...msg, from: userId })
    },
    [userId],
  )

  // Releases the microphone and the connection. Touches no React state, so it is safe in cleanups.
  const teardown = useCallback(() => {
    clearTimeout(timer.current)
    timer.current = null
    const pc = pcRef.current
    if (pc) {
      pc.ontrack = null
      pc.onicecandidate = null
      pc.onconnectionstatechange = null
      pc.close()
    }
    pcRef.current = null
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
    pendingIce.current = []
    remoteSet.current = false
    if (audioRef.current) audioRef.current.srcObject = null
  }, [])

  const endCall = useCallback(
    (reason = null) => {
      teardown()
      phaseRef.current = 'idle'
      setPhaseState('idle')
      setMuted(false)
      setRemoteMuted(false)
      setAudioBlocked(false)
      setError(reason)
    },
    [teardown],
  )

  const getMic = useCallback(async () => {
    if (streamRef.current) return streamRef.current
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      video: false,
    })
    streamRef.current = stream
    return stream
  }, [])

  const armConnectTimer = useCallback(() => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      if (phaseRef.current === 'connecting') {
        send({ type: 'hangup' })
        endCall('connection_failed')
      }
    }, CONNECT_MS)
  }, [send, endCall])

  const createPeer = useCallback(async () => {
    const stream = streamRef.current
    if (!stream) throw new Error('no_stream')
    const { iceServers } = await fetchIceServers(gameId)
    const pc = new RTCPeerConnection({ iceServers })
    pcRef.current = pc
    stream.getTracks().forEach((t) => pc.addTrack(t, stream))

    pc.onicecandidate = (e) => {
      if (e.candidate) send({ type: 'ice', candidate: e.candidate.toJSON() })
    }
    pc.ontrack = (e) => {
      const el = audioRef.current
      if (!el) return
      el.srcObject = e.streams[0]
      el.play().then(() => setAudioBlocked(false)).catch(() => setAudioBlocked(true))
    }
    pc.onconnectionstatechange = () => {
      if (pcRef.current !== pc) return
      if (pc.connectionState === 'connected') {
        clearTimeout(timer.current)
        setPhase('connected')
      } else if (pc.connectionState === 'failed') {
        send({ type: 'hangup' })
        endCall('connection_failed')
      }
    }
    return pc
  }, [gameId, send, setPhase, endCall])

  const flushIce = async (pc) => {
    const list = pendingIce.current
    pendingIce.current = []
    for (const c of list) await pc.addIceCandidate(c).catch(() => {})
  }

  // Handles one message from the other player. Messages are processed strictly in order.
  const handleSignal = async (msg) => {
    const current = phaseRef.current
    switch (msg.type) {
      case 'call':
        if (current === 'idle') {
          setError(null)
          setPhase('ringing')
          clearTimeout(timer.current)
          timer.current = setTimeout(() => {
            if (phaseRef.current === 'ringing') endCall(null)
          }, RING_MS + 5000)
        } else if (current === 'calling' && userId > msg.from) {
          // both pressed "call" at the same moment: the player with the larger id answers
          clearTimeout(timer.current)
          setPhase('connecting')
          send({ type: 'accept' })
          armConnectTimer()
        }
        break
      case 'cancel':
        if (current === 'ringing') endCall(null)
        break
      case 'decline':
        if (current === 'calling') endCall('declined')
        break
      case 'accept':
        if (current === 'calling') {
          setPhase('connecting')
          armConnectTimer()
          const pc = await createPeer()
          const offer = await pc.createOffer()
          await pc.setLocalDescription(offer)
          send({ type: 'offer', sdp: pc.localDescription.toJSON() })
        }
        break
      case 'offer':
        if (current === 'connecting' && !pcRef.current) {
          const pc = await createPeer()
          await pc.setRemoteDescription(msg.sdp)
          remoteSet.current = true
          await flushIce(pc)
          const answer = await pc.createAnswer()
          await pc.setLocalDescription(answer)
          send({ type: 'answer', sdp: pc.localDescription.toJSON() })
        }
        break
      case 'answer':
        if (current === 'connecting' && pcRef.current && !remoteSet.current) {
          await pcRef.current.setRemoteDescription(msg.sdp)
          remoteSet.current = true
          await flushIce(pcRef.current)
        }
        break
      case 'ice':
        if (pcRef.current && remoteSet.current) await pcRef.current.addIceCandidate(msg.candidate).catch(() => {})
        else pendingIce.current.push(msg.candidate)
        break
      case 'mute':
        setRemoteMuted(!!msg.muted)
        break
      case 'hangup':
        if (current === 'calling' || current === 'connecting' || current === 'connected') endCall('ended')
        break
      default:
        break
    }
  }

  const fail = () => {
    const current = phaseRef.current
    if (current === 'calling' || current === 'connecting' || current === 'connected') {
      send({ type: 'hangup' })
      endCall('connection_failed')
    }
  }

  // Always give the open channel the newest versions of the handlers.
  useEffect(() => {
    handlersRef.current = { handleSignal, fail }
  })

  // Join this game's private voice channel (so we can hear incoming calls, too).
  useEffect(() => {
    if (!enabled || !userId) return
    let closed = false
    let handle = null

    openSignalChannel({
      gameId,
      onSignal: (msg) => {
        if (!msg || msg.from === userId) return
        queue.current = queue.current
          .then(() => handlersRef.current.handleSignal(msg))
          .catch(() => handlersRef.current.fail())
      },
      onStatus: (status) => {
        if (!closed) setReady(status === 'SUBSCRIBED')
      },
    })
      .then((h) => {
        if (closed) h.close()
        else {
          handle = h
          sigRef.current = h
        }
      })
      .catch(() => {})

    return () => {
      closed = true
      if (phaseRef.current !== 'idle') handle?.send({ type: 'hangup', from: userId })
      handle?.close()
      sigRef.current = null
      teardown()
    }
  }, [gameId, userId, enabled, teardown])

  const start = useCallback(async () => {
    if (phaseRef.current !== 'idle') return
    setError(null)
    if (!sigRef.current || !ready) {
      setError('not_ready')
      return
    }
    try {
      await getMic()
    } catch (err) {
      setError(micErrorCode(err))
      return
    }
    if (phaseRef.current !== 'idle') return // a call came in while the permission prompt was open
    setPhase('calling')
    send({ type: 'call' })
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      if (phaseRef.current === 'calling') {
        send({ type: 'cancel' })
        endCall('no_answer')
      }
    }, RING_MS)
  }, [ready, getMic, send, setPhase, endCall])

  const accept = useCallback(async () => {
    if (phaseRef.current !== 'ringing') return
    try {
      await getMic()
    } catch (err) {
      send({ type: 'decline' })
      endCall(micErrorCode(err))
      return
    }
    if (phaseRef.current !== 'ringing') return
    setPhase('connecting')
    send({ type: 'accept' })
    armConnectTimer()
  }, [getMic, send, setPhase, endCall, armConnectTimer])

  const decline = useCallback(() => {
    send({ type: 'decline' })
    endCall(null)
  }, [send, endCall])

  const hangup = useCallback(() => {
    send({ type: phaseRef.current === 'calling' ? 'cancel' : 'hangup' })
    endCall(null)
  }, [send, endCall])

  const toggleMute = useCallback(() => {
    const next = !muted
    streamRef.current?.getAudioTracks().forEach((t) => {
      t.enabled = !next
    })
    setMuted(next)
    send({ type: 'mute', muted: next })
  }, [muted, send])

  const resumeAudio = useCallback(() => {
    audioRef.current
      ?.play()
      .then(() => setAudioBlocked(false))
      .catch(() => {})
  }, [])

  // A function (not a ref object) so the page can attach the <audio> element.
  const attachAudio = useCallback((el) => {
    audioRef.current = el
  }, [])

  return {
    phase,
    error,
    ready,
    muted,
    remoteMuted,
    audioBlocked,
    attachAudio,
    start,
    accept,
    decline,
    hangup,
    toggleMute,
    resumeAudio,
  }
}

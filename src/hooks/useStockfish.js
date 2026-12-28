import { useEffect, useState } from 'react'
import { StockfishEngine } from '../chess/stockfishEngine'

const IDLE = { engine: null, failed: false }

// Runs the engine on `fen` while `enabled`. Pausing keeps the engine loaded but stops analysing.
// status: off | loading | ready | error. Scores are from White's point of view.
export function useStockfish({ fen, enabled, paused = false, lines = 3, depth = 14 }) {
  const [state, setState] = useState(IDLE)
  const [result, setResult] = useState({ fen: null, lines: [], depth: 0, done: false })

  // Start the engine while enabled; stop it when switched off or when the page closes.
  useEffect(() => {
    if (!enabled) return
    const engine = new StockfishEngine()
    let cancelled = false
    engine
      .start()
      .then(() => !cancelled && setState({ engine, failed: false }))
      .catch(() => !cancelled && setState({ engine: null, failed: true }))
    return () => {
      cancelled = true
      engine.terminate()
      setState(IDLE)
    }
  }, [enabled])

  const engine = enabled ? state.engine : null

  // Analyse the current position (after a short pause, so fast stepping doesn't thrash the engine).
  useEffect(() => {
    if (!engine || paused) return
    let cancelled = false
    const byLine = new Map()

    const timer = setTimeout(() => {
      engine
        .analyze(fen, {
          depth,
          multiPv: lines,
          onInfo: (info) => {
            if (cancelled) return
            byLine.set(info.multipv, info)
            const sorted = [...byLine.values()].sort((a, b) => a.multipv - b.multipv)
            setResult({ fen, lines: sorted, depth: sorted[0].depth, done: false })
          },
        })
        .then(() => {
          if (!cancelled) setResult((r) => (r.fen === fen ? { ...r, done: true } : r))
        })
        .catch(() => {})
    }, 200)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [engine, fen, paused, lines, depth])

  let status = 'off'
  if (enabled) status = state.failed ? 'error' : engine ? 'ready' : 'loading'

  const current = result.fen === fen
  return {
    status,
    lines: current ? result.lines : [],
    depth: current ? result.depth : 0,
    done: current && result.done,
  }
}

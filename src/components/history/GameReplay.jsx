import { useCallback, useEffect, useMemo, useState } from 'react'
import ChessBoard from '../board/ChessBoard'
import MoveList from '../board/MoveList'
import EmptyState from '../ui/EmptyState'
import { buildReplay } from '../../chess/replay'
import { buildSquareStyles } from '../../chess/highlights'

const STEP_MS = 400 // time between moves while auto-playing. Raise it to slow down, lower it to speed up.
const noop = () => {}

function ControlButton({ children, primary = false, ...props }) {
  return (
    <button
      type="button"
      className={`min-h-11 rounded-lg border text-sm font-semibold transition-colors disabled:opacity-40 ${
        primary
          ? 'border-transparent bg-accent text-bg hover:brightness-110'
          : 'border-white/10 text-ink hover:bg-elevated'
      }`}
      {...props}
    >
      {children}
    </button>
  )
}

export default function GameReplay({ pgn }) {
  const replay = useMemo(() => buildReplay(pgn), [pgn])
  const total = replay ? replay.sans.length : 0

  // `ply` is what the board shows. `target` is where we're heading.
  // When they differ, the effect below walks toward the target one move at a time.
  const [ply, setPly] = useState(total)
  const [target, setTarget] = useState(total)
  const [orientation, setOrientation] = useState('white')

  const animating = ply !== target

  useEffect(() => {
    if (ply === target) return
    const id = setTimeout(() => setPly((p) => p + Math.sign(target - p)), STEP_MS)
    return () => clearTimeout(id)
  }, [ply, target])

  const clamp = useCallback((n) => Math.max(0, Math.min(total, n)), [total])

  // Jump immediately (also stops any playback).
  const goDirect = useCallback(
    (n) => {
      const v = clamp(n)
      setPly(v)
      setTarget(v)
    },
    [clamp],
  )

  // Walk to an end. Pressing the same button again while walking skips straight there.
  const run = useCallback(
    (n) => {
      if (animating && target === n) goDirect(n)
      else setTarget(n)
    },
    [animating, target, goDirect],
  )

  const togglePlay = () => {
    if (animating) setTarget(ply) // pause
    else if (ply === total) {
      setPly(0) // restart from the beginning
      setTarget(total)
    } else setTarget(total)
  }

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest?.('input, textarea')) return
      if (e.key === 'ArrowLeft') goDirect(ply - 1)
      else if (e.key === 'ArrowRight') goDirect(ply + 1)
      else if (e.key === 'Home') run(0)
      else if (e.key === 'End') run(total)
      else if (e.key === ' ') {
        e.preventDefault()
        togglePlay()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const squareStyles = useMemo(
    () =>
      buildSquareStyles({
        lastMove: replay && ply > 0 ? replay.squares[ply - 1] : null,
        selected: null,
        legalTargets: [],
        checkSquare: replay?.checks[ply] ?? null,
        hasPieceAt: () => false,
      }),
    [replay, ply],
  )

  if (!replay) {
    return <EmptyState title="This game can’t be displayed" message="Its move record couldn’t be read." />
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,640px)_minmax(0,1fr)] xl:items-start">
      <section aria-label="Game replay" className="mx-auto w-full max-w-[640px]">
        <ChessBoard
          fen={replay.fens[ply]}
          orientation={orientation}
          squareStyles={squareStyles}
          interactive={false}
          onSquareClick={noop}
          onMove={() => false}
        />
      </section>

      <aside className="mx-auto w-full max-w-[640px] space-y-5 xl:max-w-none">
        <p className="text-sm text-muted" aria-live="off">
          {ply === 0 ? 'Starting position' : `After move ${ply} of ${total}`}
        </p>

        <div className="grid grid-cols-5 gap-2">
          <ControlButton onClick={() => run(0)} disabled={ply === 0}>Start</ControlButton>
          <ControlButton onClick={() => goDirect(ply - 1)} disabled={ply === 0}>Back</ControlButton>
          <ControlButton primary onClick={togglePlay}>{animating ? 'Pause' : 'Play'}</ControlButton>
          <ControlButton onClick={() => goDirect(ply + 1)} disabled={ply === total}>Next</ControlButton>
          <ControlButton onClick={() => run(total)} disabled={ply === total}>End</ControlButton>
        </div>

        <ControlButton onClick={() => setOrientation((o) => (o === 'white' ? 'black' : 'white'))}>
          Flip board
        </ControlButton>

        <div>
          <h2 className="mb-2 font-display text-lg font-semibold">Moves</h2>
          <MoveList moves={replay.sans} activePly={ply} onSelect={goDirect} />
        </div>
      </aside>
    </div>
  )
}
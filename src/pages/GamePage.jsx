import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { selectUser } from '../features/auth/authSlice'
import { useOnlineGame } from '../hooks/useOnlineGame'
import { useServerClock } from '../hooks/useServerClock'
import { useGamePlayers } from '../hooks/useGamePlayers'
import { getMaterial } from '../chess/material'
import { formatTimeControl } from '../chess/timeControls'
import { parseTs } from '../utils/time'
import {
  playForSan,
  playGameStart,
  playGameEnd,
  playLowTime,
  isSoundEnabled,
  setSoundEnabled,
  vibrate,
} from '../utils/sounds'
import {
  claimTimeout,
  offerDraw,
  respondDraw,
  resignGame,
  offerRematch,
  declineRematch,
  friendlyError,
} from '../services/onlineGameService'
import ChessBoard from '../components/board/ChessBoard'
import PlayerCard from '../components/board/PlayerCard'
import Clock from '../components/board/Clock'
import PromotionDialog from '../components/board/PromotionDialog'
import GameResultDialog from '../components/board/GameResultDialog'
import GameStatusBanner from '../components/board/GameStatusBanner'
import OnlineControls from '../components/board/OnlineControls'
import ReviewNav from '../components/board/ReviewNav'
import MoveList from '../components/board/MoveList'
import MoveStrip from '../components/board/MoveStrip'
import Button from '../components/ui/Button'
import Skeleton from '../components/ui/Skeleton'
import EmptyState from '../components/ui/EmptyState'

export default function GamePage() {
  const { gameId } = useParams()
  // key: a rematch navigates to a new game id and must start with fresh state
  return <LiveGame key={gameId} gameId={gameId} />
}

function LiveGame({ gameId }) {
  const navigate = useNavigate()
  const userId = useSelector(selectUser)?.id
  const offsetMs = useServerClock()

  const playedPly = useRef(null)
  const flagging = useRef(false)
  const prevGameStatus = useRef(null)

  const [flipped, setFlipped] = useState(false)
  const [soundOn, setSoundOn] = useState(isSoundEnabled)
  const [dismissedResult, setDismissedResult] = useState(false)
  const [actionError, setActionError] = useState('')
  const [busy, setBusy] = useState(false)

  const handleOwnMove = useCallback(({ san, ply }) => {
    playedPly.current = ply
    playForSan(san)
    vibrate(10)
  }, [])

  const g = useOnlineGame({ gameId, userId, onOwnMove: handleOwnMove })
  const { game, moves, status, myColor, refetch } = g
  const { players, ratings } = useGamePlayers(gameId, game?.white_id, game?.black_id, game?.category)

  const movesCount = moves.length
  const gameStatus = game?.status
  const plyCount = game?.ply_count
  const lastMoveAt = game?.last_move_at
  const startedAt = game?.started_at
  const rematchGameId = game?.rematch_game_id

  // Sound for the opponent's moves (our own are played the instant we move).
  useEffect(() => {
    if (status !== 'ready') return
    if (playedPly.current === null) {
      playedPly.current = movesCount // first load: stay silent
      return
    }
    if (movesCount > playedPly.current) {
      playedPly.current = movesCount
      playForSan(moves[movesCount - 1].san)
    }
  }, [status, moves, movesCount])

  // Start and end sounds.
  useEffect(() => {
    if (!gameStatus) return
    const prev = prevGameStatus.current
    prevGameStatus.current = gameStatus
    if (prev === 'active' && gameStatus !== 'active') playGameEnd()
    if (prev === null && gameStatus === 'active' && movesCount === 0) playGameStart()
  }, [gameStatus, movesCount])

  // A clock reached zero (ours or the opponent's): ask the server to confirm. It uses its own time.
  const handleFlag = useCallback(async () => {
    if (flagging.current) return
    flagging.current = true
    try {
      for (let i = 0; i < 6; i++) {
        const res = await claimTimeout(gameId)
        if (res !== 'none') break
        await new Promise((resolve) => setTimeout(resolve, 700))
      }
    } catch {
      // the server's cleanup job will finish the game if this fails
    } finally {
      flagging.current = false
      refetch()
    }
  }, [gameId, refetch])

  // Nobody moved within 30 seconds of the start: the server aborts the game.
  useEffect(() => {
    if (gameStatus !== 'active' || plyCount === undefined || plyCount >= 2) return
    const base = parseTs(lastMoveAt ?? startedAt)
    if (!Number.isFinite(base)) return
    const wait = base + 31000 - (Date.now() + offsetMs)
    const t = setTimeout(handleFlag, Math.max(wait, 500))
    return () => clearTimeout(t)
  }, [gameStatus, plyCount, lastMoveAt, startedAt, offsetMs, handleFlag])

  // The opponent accepted a rematch: follow the new game.
  useEffect(() => {
    if (rematchGameId) navigate(`/game/${rematchGameId}`)
  }, [rematchGameId, navigate])

  async function run(action) {
    setBusy(true)
    setActionError('')
    try {
      await action()
    } catch (err) {
      setActionError(friendlyError(err))
    } finally {
      setBusy(false)
      refetch()
    }
  }

  function toggleSound() {
    const next = !soundOn
    setSoundEnabled(next)
    setSoundOn(next)
  }

  if (status === 'loading') {
    return (
      <div className="flex h-full flex-col gap-2">
        <Skeleton className="h-12 w-full" />
        <div className="min-h-0 flex-1" style={{ containerType: 'size' }}>
          <div
            className="mx-auto animate-pulse rounded-lg bg-elevated"
            style={{ width: 'min(100cqw, 100cqh)', height: 'min(100cqw, 100cqh)' }}
          />
        </div>
        <Skeleton className="h-12 w-full" />
      </div>
    )
  }

  if (status !== 'ready' || !game || game.mode !== 'online' || !myColor) {
    return (
      <EmptyState title="Game not found" message="It may not exist, or it isn’t yours to view.">
        <Link to="/play" className="text-accent hover:underline">Back to the lobby</Link>
      </EmptyState>
    )
  }

  const opponentColor = myColor === 'white' ? 'black' : 'white'
  const bottomColor = flipped ? opponentColor : myColor
  const topColor = bottomColor === 'white' ? 'black' : 'white'

  const active = game.status === 'active'
  const finished = game.status === 'finished'
  const aborted = game.status === 'aborted'
  const sideToMove = game.ply_count % 2 === 0 ? 'white' : 'black'
  const clocksRunning = active && !g.optimisticActive && game.ply_count >= 2
  const flaggedColor = finished && game.termination === 'timeout' ? sideToMove : null
  const sinceMs = parseTs(game.last_move_at)
  const material = getMaterial(g.displayFen)
  const opponentId = myColor === 'white' ? game.black_id : game.white_id
  const opponentOnline = g.presenceReady ? g.onlineIds.includes(opponentId) : null

  const idOf = (color) => (color === 'white' ? game.white_id : game.black_id)
  const ratingOf = (color) => {
    const r = ratings[idOf(color)]
    return r ? Math.round(r.rating) : null
  }

  const renderCard = (color) => {
    const isMine = color === myColor
    const id = idOf(color)
    return (
      <PlayerCard
        profile={players[id]}
        rating={ratingOf(color)}
        isYou={isMine}
        online={isMine ? null : opponentOnline}
        captured={color === 'white' ? material.capturedByWhite : material.capturedByBlack}
        tone={color === 'white' ? 'dark' : 'light'}
        lead={color === 'white' ? material.advantage : -material.advantage}
        active={active && sideToMove === color}
      >
        <Clock
          baseMs={color === 'white' ? game.white_time_ms : game.black_time_ms}
          since={sinceMs}
          running={clocksRunning && sideToMove === color}
          offsetMs={offsetMs}
          forceZero={flaggedColor === color}
          onFlag={handleFlag}
          onLowTime={isMine ? playLowTime : undefined}
        />
      </PlayerCard>
    )
  }

  // ----- Draw offers and rematches -----
  const drawFromThem = active && !!game.draw_offered_by && game.draw_offered_by !== myColor
  const drawFromMe = active && game.draw_offered_by === myColor
  const canOfferDraw = active && game.ply_count >= 2 && !game.draw_offered_by && !busy

  const rematchByMe = game.rematch_offered_by === myColor
  const rematchByThem = !!game.rematch_offered_by && !rematchByMe

  const bannerStatus = finished
    ? { over: true, result: game.result, termination: game.termination, check: false }
    : { over: false, result: null, termination: null, check: !!g.checkSquare && g.isLive }
  const turnLetter = sideToMove === 'white' ? 'w' : 'b'

  const errorText = actionError || (g.error ? friendlyError(g.error) : '')

  const drawBar = drawFromThem ? (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-accent/40 bg-accent/10 p-3">
      <p className="mr-auto text-sm font-semibold">Opponent offers a draw</p>
      <Button className="min-h-10 px-4 text-sm" disabled={busy} onClick={() => run(() => respondDraw(gameId, true))}>
        Accept
      </Button>
      <Button variant="ghost" className="min-h-10 px-4 text-sm" disabled={busy} onClick={() => run(() => respondDraw(gameId, false))}>
        Decline
      </Button>
    </div>
  ) : drawFromMe ? (
    <p className="text-sm text-muted">Draw offer sent. Waiting for your opponent…</p>
  ) : null

  const afterGameActions = []
  if (finished) {
    afterGameActions.push({
      label: rematchByThem ? 'Accept rematch' : rematchByMe ? 'Waiting for opponent…' : 'Rematch',
      variant: 'primary',
      disabled: busy || rematchByMe,
      onClick: () =>
        run(async () => {
          const id = await offerRematch(gameId)
          if (id) navigate(`/game/${id}`)
        }),
    })
    if (rematchByThem) {
      afterGameActions.push({
        label: 'Decline rematch',
        variant: 'ghost',
        disabled: busy,
        onClick: () => run(() => declineRematch(gameId)),
      })
    }
    afterGameActions.push(
      { label: 'New opponent', variant: 'ghost', onClick: () => navigate('/play') },
      { label: 'Review game', variant: 'ghost', onClick: () => navigate(`/history/${gameId}`) },
    )
  } else if (aborted) {
    afterGameActions.push({ label: 'Back to the lobby', variant: 'primary', onClick: () => navigate('/play') })
  }

  const afterGame = (
    <div className="space-y-2.5">
      {aborted && <p className="text-sm text-muted">This game was aborted. No rating change.</p>}
      {afterGameActions.map((a) => (
        <Button key={a.label} variant={a.variant} className="w-full" disabled={a.disabled} onClick={a.onClick}>
          {a.label}
        </Button>
      ))}
    </div>
  )

  // ----- Result popup extras -----
  const ratingChange = game[`${myColor}_rating_change`]
  const ratingBefore = game[`${myColor}_rating_before`]
  let resultExtra
  if (!game.rated) {
    resultExtra = <p className="mt-3 text-sm text-muted">Casual game · no rating change</p>
  } else if (ratingChange != null && ratingBefore != null) {
    resultExtra = (
      <div className="mt-4">
        <p className={`font-display text-3xl font-bold ${ratingChange >= 0 ? 'text-success' : 'text-highlight'}`}>
          {ratingChange > 0 ? '+' : ''}
          {ratingChange}
        </p>
        <p className="text-sm text-muted">New rating {ratingBefore + ratingChange}</p>
      </div>
    )
  } else {
    resultExtra = <p className="mt-3 text-sm text-muted">Updating rating…</p>
  }

  const resignLabel = game.ply_count < 2 ? 'Abort' : 'Resign'
  const controlProps = {
    canOfferDraw,
    resignLabel,
    onFlip: () => setFlipped((f) => !f),
    onOfferDraw: () => run(() => offerDraw(gameId)),
    onResign: () => run(() => resignGame(gameId)),
    soundOn,
    onToggleSound: toggleSound,
  }

  return (
    <div className="flex h-full flex-col gap-2 xl:grid xl:grid-cols-[minmax(0,1fr)_22rem] xl:grid-rows-[minmax(0,1fr)] xl:gap-6">
      {/* Board column: takes all the height that's left */}
      <section aria-label="Chessboard" className="flex min-h-0 flex-1 flex-col">
        {renderCard(topColor)}

        <div className="min-h-0 flex-1" style={{ containerType: 'size' }}>
          <div className="mx-auto" style={{ width: 'min(100cqw, 100cqh)' }}>
            <div className="rounded-lg ring-1 ring-white/10 shadow-[0_0_60px_-24px_rgba(137,115,255,0.4)]">
              <ChessBoard
                fen={g.displayFen}
                orientation={bottomColor}
                squareStyles={g.squareStyles}
                interactive={g.canMove}
                onSquareClick={g.selectSquare}
                onMove={g.requestMove}
              />
            </div>
          </div>
        </div>

        {renderCard(bottomColor)}
      </section>

      {/* Phones and tablets */}
      <div className="space-y-1 xl:hidden">
        <div className="flex h-9 items-center justify-between gap-3">
          {aborted ? (
            <p className="text-sm font-semibold">Game aborted</p>
          ) : (
            <GameStatusBanner compact status={bannerStatus} turn={turnLetter} />
          )}
          <ReviewNav compact ply={g.shownPly} total={moves.length} onChange={g.goToPly} />
        </div>
        {active && opponentOnline === false && (
          <p className="text-xs text-muted">Opponent disconnected. The clock keeps running.</p>
        )}
        {drawBar}
        {errorText && <p role="alert" className="text-sm text-highlight">{errorText}</p>}
        <MoveStrip moves={g.sanMoves} />
        {active ? (
          <OnlineControls compact {...controlProps} />
        ) : (
          <div className="grid grid-cols-2 gap-2 pb-1">
            {afterGameActions.map((a, i) => (
              <Button
                key={a.label}
                variant={a.variant}
                className={i === 0 ? 'col-span-2' : ''}
                disabled={a.disabled}
                onClick={a.onClick}
              >
                {a.label}
              </Button>
            ))}
          </div>
        )}
      </div>

      {/* Large screens: side panel */}
      <aside className="hidden min-h-0 flex-col gap-4 xl:flex">
        {aborted ? (
          <div className="rounded-xl border border-white/10 bg-surface p-4">
            <p className="font-display text-xl font-bold">Game aborted</p>
          </div>
        ) : (
          <GameStatusBanner status={bannerStatus} turn={turnLetter} />
        )}
        <p className="text-sm text-muted">
          {formatTimeControl(game.time_control)} · {game.rated ? 'Rated' : 'Casual'}
          {active && opponentOnline === false && ' · Opponent disconnected'}
        </p>
        {active && game.ply_count < 2 && (
          <p className="text-xs text-muted">Both players must move within 30 seconds, or the game is aborted.</p>
        )}
        {drawBar}
        {errorText && <p role="alert" className="text-sm text-highlight">{errorText}</p>}
        {active ? <OnlineControls {...controlProps} /> : afterGame}
        <ReviewNav enableKeys ply={g.shownPly} total={moves.length} onChange={g.goToPly} />
        <div className="flex min-h-0 flex-1 flex-col">
          <h2 className="mb-2 font-display text-lg font-semibold">Moves</h2>
          <MoveList
            moves={g.sanMoves}
            activePly={g.isLive ? null : g.shownPly}
            onSelect={g.goToPly}
            className="min-h-0 flex-1"
          />
        </div>
      </aside>

      <PromotionDialog
        open={!!g.pendingPromotion}
        onSelect={g.choosePromotion}
        onCancel={g.cancelPromotion}
      />

      <GameResultDialog
        open={finished && !dismissedResult}
        result={game.result}
        termination={game.termination}
        viewerColor={myColor}
        extra={resultExtra}
        actions={afterGameActions}
        onClose={() => setDismissedResult(true)}
      />
    </div>
  )
}
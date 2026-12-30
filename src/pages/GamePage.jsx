import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { selectUser } from '../features/auth/authSlice'
import { useOnlineGame } from '../hooks/useOnlineGame'
import { useServerClock } from '../hooks/useServerClock'
import { useGamePlayers } from '../hooks/useGamePlayers'
import { useVoiceCall } from '../hooks/useVoiceCall'
import { useGameChat } from '../hooks/useGameChat'
import { useGameToasts } from '../hooks/useGameToasts'
import { getMaterial } from '../chess/material'
import { formatTimeControl } from '../chess/timeControls'
import { parseTs } from '../utils/time'
import {
  playForSan,
  playGameStart,
  playGameEnd,
  playWin,
  playLoss,
  playDraw,
  playLowTime,
  playNotify,
  playChime,
  playIllegal,
  startRingtone,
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
import VoiceBar from '../components/voice/VoiceBar'
import VoiceAudio from '../components/voice/VoiceAudio'
import ChatPanel from '../components/chat/ChatPanel'
import ChatSheet from '../components/chat/ChatSheet'
import ChatButton from '../components/chat/ChatButton'
import Button from '../components/ui/Button'
import Skeleton from '../components/ui/Skeleton'
import EmptyState from '../components/ui/EmptyState'

export default function GamePage() {
  const { gameId } = useParams()
  // key: a rematch navigates to a new game id and must start with fresh state
  return <LiveGame key={gameId} gameId={gameId} />
}

function readChatMuted() {
  try {
    return localStorage.getItem('cc_chat_muted') === '1'
  } catch {
    return false
  }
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
  const [chatOpen, setChatOpen] = useState(false) // the sheet on phones and tablets
  const [sideTab, setSideTab] = useState('moves') // the tabs on large screens
  const [chatMuted, setChatMuted] = useState(readChatMuted)

  const handleOwnMove = useCallback(({ san, ply }) => {
    playedPly.current = ply
    playForSan(san)
    vibrate(san.includes('+') || san.includes('#') ? [30, 40, 30] : 10)
  }, [])

  const handleRejected = useCallback(() => playIllegal(), [])

  const g = useOnlineGame({
    gameId,
    userId,
    offsetMs,
    onOwnMove: handleOwnMove,
    onRejected: handleRejected,
  })
  const { game, moves, status, myColor, refetch } = g
  const { players, ratings } = useGamePlayers(gameId, game?.white_id, game?.black_id, game?.category)

  // Voice and chat work in every online game, rated or casual.
  const online = !!game && game.mode === 'online' && !!myColor
  const voice = useVoiceCall({ gameId, userId, enabled: online })
  const voicePhase = voice.phase

  useGameToasts({
    opponentId: game ? (myColor === 'white' ? game.black_id : game.white_id) : null,
    onlineIds: g.onlineIds,
    presenceReady: g.presenceReady,
    active: game?.status === 'active',
  })

  // A soft ping when the opponent writes while the chat is closed.
  const chatVisible = chatOpen || sideTab === 'chat'
  const handleIncomingChat = useCallback(() => {
    if (!chatMuted && !chatVisible) playNotify()
  }, [chatMuted, chatVisible])
  const chat = useGameChat({ gameId, userId, enabled: online, onIncoming: handleIncomingChat })

  const movesCount = moves.length
  const gameStatus = game?.status
  const gameResult = game?.result
  const plyCount = game?.ply_count
  const lastMoveAt = game?.last_move_at
  const startedAt = game?.started_at
  const rematchGameId = game?.rematch_game_id
  const drawOfferedBy = game?.draw_offered_by
  const rematchOfferedBy = game?.rematch_offered_by

  // Sound for the opponent's moves (our own are played the instant we move).
  useEffect(() => {
    if (status !== 'ready') return
    if (playedPly.current === null) {
      playedPly.current = movesCount // first load: stay silent
      return
    }
    if (movesCount > playedPly.current) {
      playedPly.current = movesCount
      const san = moves[movesCount - 1].san
      playForSan(san)
      if (san.includes('+') || san.includes('#')) vibrate([30, 40, 30])
    }
  }, [status, moves, movesCount])

  // Start and end sounds: the end jingle waits a moment so it lines up with the result card.
  useEffect(() => {
    if (!gameStatus) return
    const prev = prevGameStatus.current
    prevGameStatus.current = gameStatus
    if (prev === 'active' && gameStatus !== 'active') {
      if (gameStatus === 'finished') {
        if (gameResult === 'draw') setTimeout(playDraw, 600)
        else if (gameResult === myColor) {
          setTimeout(playWin, 600)
          vibrate([60, 40, 60, 40, 120])
        } else setTimeout(playLoss, 600)
      } else {
        playGameEnd()
      }
    }
    if (prev === null && gameStatus === 'active' && movesCount === 0) playGameStart()
  }, [gameStatus, gameResult, myColor, movesCount])

  // A soft ping when the opponent offers a draw or a rematch.
  useEffect(() => {
    if (gameStatus === 'active' && drawOfferedBy && drawOfferedBy !== myColor) playNotify()
  }, [gameStatus, drawOfferedBy, myColor])

  useEffect(() => {
    if (gameStatus === 'finished' && rematchOfferedBy && rematchOfferedBy !== myColor) playNotify()
  }, [gameStatus, rematchOfferedBy, myColor])

  // Voice: ring while a call is coming in, chime when it connects.
  useEffect(() => {
    if (voicePhase !== 'ringing') return
    return startRingtone()
  }, [voicePhase])

  useEffect(() => {
    if (voicePhase === 'connected') playChime()
  }, [voicePhase])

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

  // White did not make a first move within 30 seconds: the server aborts the game.
  useEffect(() => {
    if (gameStatus !== 'active' || plyCount === undefined || plyCount >= 1) return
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

  function toggleChatMuted() {
    const next = !chatMuted
    try {
      localStorage.setItem('cc_chat_muted', next ? '1' : '0')
    } catch {
      // ignore
    }
    setChatMuted(next)
  }

  function closeChat() {
    setChatOpen(false)
    chat.markSeen()
  }

  function switchTab(tab) {
    if (sideTab === 'chat' && tab !== 'chat') chat.markSeen()
    setSideTab(tab)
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
  const sinceMs = parseTs(game.last_move_at)

  // Clocks run from White's first move on (that move itself is untimed).
  // While our own move is waiting for the server we already treat it as played, so the
  // opponent's clock starts ticking on our screen at once.
  const optimistic = g.optimisticActive ? g.optimistic : null
  const effectivePly = game.ply_count + (optimistic ? 1 : 0)
  const effectiveSide = effectivePly % 2 === 0 ? 'white' : 'black'
  const clocksRunning = active && effectivePly >= 1
  const flaggedColor = finished && game.termination === 'timeout' ? sideToMove : null

  let myClockMs = myColor === 'white' ? game.white_time_ms : game.black_time_ms
  if (optimistic && game.ply_count >= 1 && Number.isFinite(sinceMs)) {
    myClockMs = Math.max(0, myClockMs - Math.max(0, optimistic.at - sinceMs)) + (game.increment_ms ?? 0)
  }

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

    let baseMs = color === 'white' ? game.white_time_ms : game.black_time_ms
    let since = sinceMs
    let running = clocksRunning && effectiveSide === color
    if (optimistic) {
      since = optimistic.at
      if (isMine) {
        baseMs = myClockMs
        running = false
      }
    }

    return (
      <PlayerCard
        profile={players[id]}
        rating={ratingOf(color)}
        isYou={isMine}
        online={isMine ? null : opponentOnline}
        captured={color === 'white' ? material.capturedByWhite : material.capturedByBlack}
        tone={color === 'white' ? 'dark' : 'light'}
        lead={color === 'white' ? material.advantage : -material.advantage}
        active={active && effectiveSide === color}
      >
        <Clock
          baseMs={baseMs}
          since={since}
          running={running}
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

  // ----- Chat -----
  const shownMessages = chatMuted ? chat.messages.filter((m) => m.sender_id === userId) : chat.messages
  const unread =
    chatMuted || chatVisible
      ? 0
      : chat.messages.filter((m) => m.sender_id !== userId && m.id > chat.seenId).length

  const chatPanel = (autoFocus) => (
    <ChatPanel
      messages={shownMessages}
      myId={userId}
      status={chat.status}
      onSend={chat.send}
      muted={chatMuted}
      onToggleMuted={toggleChatMuted}
      autoFocus={autoFocus}
      className="min-h-0 flex-1"
    />
  )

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

  const tabClass = (tab) =>
    `-mb-px min-h-10 border-b-2 px-3 text-sm font-semibold transition-colors ${
      sideTab === tab ? 'border-flame text-ink' : 'border-transparent text-muted hover:text-ink'
    }`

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
        <div className="flex h-10 items-center justify-between gap-2">
          {aborted ? (
            <p className="min-w-0 truncate text-sm font-semibold">Game aborted</p>
          ) : (
            <GameStatusBanner compact status={bannerStatus} turn={turnLetter} />
          )}
          <div className="flex shrink-0 items-center gap-1.5">
            <VoiceBar mode="button" voice={voice} allowed={online} />
            <ChatButton unread={unread} onClick={() => setChatOpen(true)} />
            <ReviewNav compact ply={g.shownPly} total={moves.length} onChange={g.goToPly} />
          </div>
        </div>
        {active && opponentOnline === false && (
          <p className="text-xs text-muted">Opponent disconnected. The clock keeps running.</p>
        )}
        {drawBar}
        {errorText && <p role="alert" className="text-sm text-highlight">{errorText}</p>}
        <VoiceBar mode="active" voice={voice} allowed={online} />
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
        {active && game.ply_count < 1 && (
          <p className="text-xs text-muted">White must move within 30 seconds, or the game is aborted.</p>
        )}
        {drawBar}
        {errorText && <p role="alert" className="text-sm text-highlight">{errorText}</p>}
        {active ? <OnlineControls {...controlProps} /> : afterGame}
        <VoiceBar voice={voice} allowed={online} />
        <ReviewNav enableKeys ply={g.shownPly} total={moves.length} onChange={g.goToPly} />

        <div className="flex min-h-0 flex-1 flex-col">
          <div role="tablist" className="mb-2 flex gap-1 border-b border-white/10">
            <button type="button" role="tab" aria-selected={sideTab === 'moves'} onClick={() => switchTab('moves')} className={tabClass('moves')}>
              Moves
            </button>
            <button type="button" role="tab" aria-selected={sideTab === 'chat'} onClick={() => switchTab('chat')} className={tabClass('chat')}>
              Chat
              {unread > 0 && (
                <span className="ml-1.5 rounded-full bg-flame px-1.5 py-0.5 text-[10px] font-bold text-bg">
                  {unread > 9 ? '9+' : unread}
                </span>
              )}
            </button>
          </div>
          {sideTab === 'moves' ? (
            <MoveList
              moves={g.sanMoves}
              activePly={g.isLive ? null : g.shownPly}
              onSelect={g.goToPly}
              className="min-h-0 flex-1"
            />
          ) : (
            chatPanel(false)
          )}
        </div>
      </aside>

      <ChatSheet open={chatOpen} onClose={closeChat}>
        {chatPanel(true)}
      </ChatSheet>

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

      {/* The one place the opponent's voice plays from */}
      <VoiceAudio attach={voice.attachAudio} />
    </div>
  )
}

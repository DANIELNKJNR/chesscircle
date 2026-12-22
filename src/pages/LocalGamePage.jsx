import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useChessGame } from '../chess/useChessGame'
import { useSaveFinishedGame } from '../hooks/useSaveFinishedGame'
import ChessBoard from '../components/board/ChessBoard'
import PlayerBar from '../components/board/PlayerBar'
import PromotionDialog from '../components/board/PromotionDialog'
import GameResultDialog from '../components/board/GameResultDialog'
import MoveList from '../components/board/MoveList'
import MoveStrip from '../components/board/MoveStrip'
import GameStatusBanner from '../components/board/GameStatusBanner'
import GameControls from '../components/board/GameControls'
import SaveStatus from '../components/board/SaveStatus'

export default function LocalGamePage() {
  const navigate = useNavigate()
  const game = useChessGame()
  const [orientation, setOrientation] = useState('white')
  const [gameNumber, setGameNumber] = useState(0) // bumps on every new game
  const [dismissedKey, setDismissedKey] = useState(null)

  const save = useSaveFinishedGame({
    status: game.status,
    pgn: game.pgn,
    fen: game.fen,
    moveCount: game.sanMoves.length,
  })

  // The result popup shows once per finished game; closing it keeps it closed for that game.
  const resultKey = `${gameNumber}|${game.pgn}|${game.status.termination}`
  const showResult = game.status.over && dismissedKey !== resultKey

  function startNewGame() {
    game.reset()
    setGameNumber((n) => n + 1)
  }

  const top = orientation === 'white' ? 'black' : 'white'
  const bottom = orientation === 'white' ? 'white' : 'black'
  const activeColor = game.status.over ? null : game.turn === 'w' ? 'white' : 'black'

  const controlProps = {
    gameOver: game.status.over,
    canUndo: game.sanMoves.length > 0 && !game.status.over,
    inProgress: game.sanMoves.length > 0 && !game.status.over,
    onNewGame: startNewGame,
    onUndo: game.undo,
    onFlip: () => setOrientation((o) => (o === 'white' ? 'black' : 'white')),
    onResign: game.resign,
    onDraw: game.agreeDraw,
  }

  return (
    <div className="flex h-full flex-col gap-2 xl:grid xl:grid-cols-[minmax(0,1fr)_22rem] xl:grid-rows-[minmax(0,1fr)] xl:gap-6">
      <section aria-label="Chessboard" className="flex min-h-0 flex-1 flex-col">
        <PlayerBar color={top} active={activeColor === top} />

        <div className="min-h-0 flex-1" style={{ containerType: 'size' }}>
          <div className="mx-auto" style={{ width: 'min(100cqw, 100cqh)' }}>
            <ChessBoard
              fen={game.fen}
              orientation={orientation}
              squareStyles={game.squareStyles}
              interactive={!game.status.over}
              onSquareClick={game.selectSquare}
              onMove={game.requestMove}
            />
          </div>
        </div>

        <PlayerBar color={bottom} active={activeColor === bottom} />
      </section>

      <div className="space-y-1 xl:hidden">
        <div className="flex h-7 items-center justify-between gap-3">
          <GameStatusBanner compact status={game.status} turn={game.turn} />
          <SaveStatus compact saveState={save.saveState} onRetry={save.retry} />
        </div>
        <MoveStrip moves={game.sanMoves} />
        <GameControls compact {...controlProps} />
      </div>

      <aside className="hidden min-h-0 flex-col gap-4 xl:flex">
        <GameStatusBanner status={game.status} turn={game.turn} />
        <SaveStatus saveState={save.saveState} onRetry={save.retry} />
        <GameControls {...controlProps} />
        <div className="flex min-h-0 flex-1 flex-col">
          <h2 className="mb-2 font-display text-lg font-semibold">Moves</h2>
          <MoveList moves={game.sanMoves} className="min-h-0 flex-1" />
        </div>
      </aside>

      <PromotionDialog
        open={!!game.pendingPromotion}
        onSelect={game.choosePromotion}
        onCancel={game.cancelPromotion}
      />

      <GameResultDialog
        open={showResult}
        result={game.status.result}
        termination={game.status.termination}
        saveState={save.saveState}
        onRetry={save.retry}
        canReview={!!save.savedGameId}
        onReview={() => navigate(`/history/${save.savedGameId}`)}
        onNewGame={startNewGame}
        onClose={() => setDismissedKey(resultKey)}
      />
    </div>
  )
}
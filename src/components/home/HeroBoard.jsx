import ChessBoard from '../board/ChessBoard'

// A decorative position, tilted in perspective with an orange glow behind it. Not interactive.
const FEN = 'r1bq1rk1/pp2bppp/2n1pn2/3p4/3P4/2NBPN2/PP3PPP/R1BQ1RK1 w - - 0 9'
const NO_STYLES = {}
const noop = () => {}

export default function HeroBoard() {
  return (
    <div aria-hidden="true" className="pointer-events-none relative mx-auto w-[17rem] lg:w-[19rem]">
      <div className="absolute -inset-10 -z-10 rounded-full bg-[radial-gradient(closest-side,rgba(255,122,47,0.3),transparent)] blur-2xl" />
      <div className="[transform:perspective(1100px)_rotateX(20deg)_rotateZ(-7deg)] drop-shadow-[0_30px_30px_rgba(0,0,0,0.55)]">
        <ChessBoard
          boardId="hero-board"
          fen={FEN}
          interactive={false}
          lockTouch={false}
          squareStyles={NO_STYLES}
          onSquareClick={noop}
          onMove={() => false}
        />
      </div>
    </div>
  )
}

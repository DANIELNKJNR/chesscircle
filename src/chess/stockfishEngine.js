// A small wrapper around the Stockfish web worker. It speaks UCI, the standard chess-engine language.
// No React in this file.

async function resolveWorkerUrl() {
  const res = await fetch('/stockfish/engine.json')
  if (!res.ok) throw new Error('engine_missing')
  let info
  try {
    info = await res.json()
  } catch {
    throw new Error('engine_missing')
  }
  if (!info?.worker) throw new Error('engine_missing')
  return `/stockfish/${info.worker}`
}

// "info depth 12 multipv 1 score cp 25 ... pv e2e4 e7e5" -> an object, from White's point of view.
function parseInfo(line, whiteToMove) {
  if (!line.includes(' score ') || !line.includes(' pv ')) return null
  if (line.includes(' lowerbound') || line.includes(' upperbound')) return null
  const depth = Number((/ depth (\d+)/.exec(line) || [])[1])
  const multipv = Number((/ multipv (\d+)/.exec(line) || [])[1] || 1)
  const score = / score (cp|mate) (-?\d+)/.exec(line)
  const pv = / pv (.+)$/.exec(line)
  if (!depth || !score || !pv) return null
  const sign = whiteToMove ? 1 : -1
  return {
    depth,
    multipv,
    type: score[1],
    value: Number(score[2]) * sign,
    pv: pv[1].trim().split(/\s+/),
  }
}

export class StockfishEngine {
  constructor() {
    this.worker = null
    this.waiters = []
    this.job = null
    this.multiPv = 1
    this.dead = false
    this.chain = Promise.resolve()
  }

  send(command) {
    this.worker?.postMessage(command)
  }

  waitFor(test, ms = 20000) {
    return new Promise((resolve, reject) => {
      const waiter = { test, resolve, reject, timer: null }
      waiter.timer = setTimeout(() => {
        this.waiters = this.waiters.filter((w) => w !== waiter)
        reject(new Error('engine_timeout'))
      }, ms)
      this.waiters.push(waiter)
    })
  }

  async start() {
    const url = await resolveWorkerUrl()
    if (this.dead) throw new Error('engine_stopped')

    this.worker = new Worker(url)
    this.worker.onmessage = (e) => this.onLine(typeof e.data === 'string' ? e.data : '')
    this.worker.onerror = () => this.terminate()

    const uciOk = this.waitFor((l) => l === 'uciok')
    this.send('uci')
    await uciOk

    this.send('setoption name Hash value 16') // modest memory use, friendly to phones
    const readyOk = this.waitFor((l) => l === 'readyok')
    this.send('isready')
    await readyOk
  }

  onLine(raw) {
    const line = raw.trim()
    if (!line) return

    for (const waiter of [...this.waiters]) {
      if (waiter.test(line)) {
        this.waiters = this.waiters.filter((w) => w !== waiter)
        clearTimeout(waiter.timer)
        waiter.resolve(line)
      }
    }

    const job = this.job
    if (!job) return
    if (line.startsWith('info')) {
      const info = parseInfo(line, job.whiteToMove)
      if (info) job.onInfo?.(info)
    } else if (line.startsWith('bestmove')) {
      const best = line.split(' ')[1]
      this.job = null
      job.done(best && best !== '(none)' ? best : null)
    }
  }

  // Stops the current search and waits until the engine confirms it has stopped.
  async stop() {
    const job = this.job
    if (!job) return
    const finished = new Promise((resolve) => {
      const previous = job.done
      job.done = (best) => {
        previous(best)
        resolve()
      }
    })
    this.send('stop')
    await Promise.race([finished, new Promise((resolve) => setTimeout(resolve, 3000))])
    if (this.job === job) {
      this.job = null
      job.done(null)
    }
  }

  // Analyses one position. Calls onInfo as the engine improves its answer.
  // Resolves with the best move (or null) when the search ends or is replaced by a newer one.
  analyze(fen, { depth = 14, multiPv = 1, onInfo } = {}) {
    return new Promise((resolve, reject) => {
      this.chain = this.chain
        .then(async () => {
          if (this.dead) throw new Error('engine_stopped')
          await this.stop()
          if (this.dead) throw new Error('engine_stopped')
          if (multiPv !== this.multiPv) {
            this.send(`setoption name MultiPV value ${multiPv}`)
            this.multiPv = multiPv
          }
          this.job = { whiteToMove: fen.split(' ')[1] !== 'b', onInfo, done: resolve }
          this.send(`position fen ${fen}`)
          this.send(`go depth ${depth}`)
        })
        .catch(reject)
    })
  }

  terminate() {
    this.dead = true
    this.worker?.terminate()
    this.worker = null
    for (const waiter of this.waiters) {
      clearTimeout(waiter.timer)
      waiter.reject(new Error('engine_stopped'))
    }
    this.waiters = []
    const job = this.job
    this.job = null
    job?.done(null)
  }
}

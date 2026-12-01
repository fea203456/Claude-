import { Chess, DEFAULT_POSITION, type Move } from 'chess.js'
import { ChevronLeft, Copy, Eraser, RefreshCw, RotateCcw, Upload } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Board } from '../components/Board'
import { figurine } from '../lib/notation'

function safeChess(fen?: string): Chess {
  try {
    return new Chess(fen || DEFAULT_POSITION)
  } catch {
    return new Chess()
  }
}

export function SandboxPage({ initialFen }: { initialFen?: string }) {
  const [startFen, setStartFen] = useState(() => safeChess(initialFen).fen())
  const [history, setHistory] = useState<Move[]>([])
  const [orientation, setOrientation] = useState<'white' | 'black'>(() => (safeChess(initialFen).turn() === 'b' ? 'black' : 'white'))
  const [fenInput, setFenInput] = useState('')
  const [message, setMessage] = useState<string | null>(null)

  const game = useMemo(() => {
    const c = new Chess(startFen)
    for (const m of history) c.move(m.san)
    return c
  }, [startFen, history])

  const fen = game.fen()
  const last = history.at(-1)

  const onMove = (from: string, to: string) => {
    const c = new Chess(fen)
    try {
      const m = c.move({ from, to, promotion: 'q' })
      setHistory((h) => [...h, m])
      setMessage(null)
      return true
    } catch {
      return false
    }
  }

  const loadFen = () => {
    const value = fenInput.trim()
    try {
      const c = new Chess(value)
      setStartFen(c.fen())
      setHistory([])
      setMessage('Позиция загружена.')
      setFenInput('')
    } catch (e) {
      setMessage(`Некорректный FEN: ${(e as Error).message}`)
    }
  }

  const copy = async (text: string, what: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setMessage(`${what} скопирован.`)
    } catch {
      setMessage(text)
    }
  }

  const pgn = useMemo(() => {
    const c = new Chess(startFen)
    if (startFen !== DEFAULT_POSITION) {
      c.setHeader('SetUp', '1')
      c.setHeader('FEN', startFen)
    }
    for (const m of history) c.move(m.san)
    return c.pgn()
  }, [startFen, history])

  let status = game.turn() === 'w' ? 'Ход белых' : 'Ход черных'
  if (game.isCheckmate()) status = `Мат. Победили ${game.turn() === 'w' ? 'черные' : 'белые'}`
  else if (game.isStalemate()) status = 'Пат — ничья'
  else if (game.isDraw()) status = 'Ничья'
  else if (game.isCheck()) status += ' — шах!'

  // Группировка ходов по номерам.
  const startNumber = new Chess(startFen).moveNumber()
  const blackFirst = new Chess(startFen).turn() === 'b'
  const rows: { num: number; w?: string; b?: string }[] = []
  history.forEach((m, i) => {
    const idx = i + (blackFirst ? 1 : 0)
    const num = startNumber + Math.floor(idx / 2)
    if (m.color === 'w' || rows.length === 0) rows.push({ num })
    rows[rows.length - 1][m.color] = figurine(m.san)
  })

  const btn = 'inline-flex items-center justify-center gap-2 rounded-md bg-panel-2 px-3 py-2 text-sm hover:bg-white/15 disabled:opacity-40'

  return (
    <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:py-6">
      <header className="mb-4">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Свободная доска</h1>
        <p className="mt-1 text-muted">Двигайте фигуры за обе стороны, проверяйте варианты, загружайте позиции по FEN.</p>
      </header>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="mobile-sticky-board z-30 -mx-4 min-w-0 bg-bg px-4 pt-2 pb-2 sm:-mx-6 sm:px-6 lg:static lg:mx-0 lg:bg-transparent lg:p-0">
          <div className="mx-auto w-full max-w-[min(100%,46svh)] lg:mx-0 lg:max-w-[min(100%,calc(100vh-150px))]">
          <Board id="sandbox-board" fen={fen} orientation={orientation} lastMove={last} movable="both" onMove={onMove} />
          </div>
        </div>
        <aside className="flex min-w-0 flex-col gap-3 rounded-lg border border-line bg-panel p-3">
          <div className="rounded-md bg-bg/60 px-3 py-2 text-center font-semibold">{status}</div>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" className={btn} disabled={!history.length} onClick={() => setHistory((h) => h.slice(0, -1))}>
              <ChevronLeft size={16} /> Отменить
            </button>
            <button type="button" className={btn} onClick={() => setOrientation((o) => (o === 'white' ? 'black' : 'white'))}>
              <RefreshCw size={15} /> Перевернуть
            </button>
            <button type="button" className={btn} disabled={!history.length} onClick={() => setHistory([])}>
              <RotateCcw size={15} /> К началу
            </button>
            <button
              type="button"
              className={btn}
              onClick={() => {
                setStartFen(DEFAULT_POSITION)
                setHistory([])
                setOrientation('white')
              }}
            >
              <Eraser size={15} /> Новая партия
            </button>
          </div>
          <div className="min-h-[8rem] flex-1 overflow-y-auto rounded-md bg-bg/40 p-2 text-sm lg:max-h-[40vh]">
            {rows.length ? (
              <div className="grid grid-cols-[2.5rem_1fr_1fr] gap-y-0.5">
                {rows.map((r) => (
                  <div key={r.num} className="contents">
                    <span className="px-2 py-0.5 text-right text-white/35">{r.num}.</span>
                    <span className="px-2 py-0.5 font-medium">{r.w ?? '…'}</span>
                    <span className="px-2 py-0.5 font-medium">{r.b ?? ''}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="p-2 text-muted">Сделайте ход на доске — перетащите фигуру или кликните по ней и по полю.</p>
            )}
          </div>
          <div className="space-y-2">
            <div className="flex gap-2">
              <input
                value={fenInput}
                onChange={(e) => setFenInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && loadFen()}
                placeholder="Вставьте FEN…"
                className="min-w-0 flex-1 rounded-md border border-line bg-bg px-2.5 py-2 text-sm outline-none focus:border-accent/60"
              />
              <button type="button" className={btn} onClick={loadFen} disabled={!fenInput.trim()}>
                <Upload size={15} />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" className={btn} onClick={() => copy(fen, 'FEN')}>
                <Copy size={14} /> FEN
              </button>
              <button type="button" className={btn} onClick={() => copy(pgn, 'PGN')}>
                <Copy size={14} /> PGN
              </button>
            </div>
            <code className="block break-all rounded bg-bg/60 px-2 py-1.5 text-[11px] text-muted">{fen}</code>
            {message && <p className="text-sm text-muted">{message}</p>}
          </div>
        </aside>
      </div>
    </div>
  )
}

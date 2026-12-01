import { Chess, type Square } from 'chess.js'
import { useMemo, useState, type CSSProperties } from 'react'
import { Chessboard, type Arrow } from 'react-chessboard'
import { parseArrow } from '../lib/lines'
import type { ArrowSpec } from '../types'

export interface BoardProps {
  id: string
  fen: string
  orientation: 'white' | 'black'
  lastMove?: { from: string; to: string } | null
  arrows?: ArrowSpec[]
  /** Подсветка поля-подсказки (например, откуда ходить). */
  hintSquares?: string[]
  /** Поле с ошибочным ходом (красная вспышка). */
  errorSquare?: string | null
  /** Каким цветом можно ходить: 'w', 'b', 'both' или null — доска только для просмотра. */
  movable?: 'w' | 'b' | 'both' | null
  /** Вернуть true, если ход принят. */
  onMove?: (from: string, to: string) => boolean
}

const LAST_MOVE: CSSProperties = { backgroundColor: 'rgba(155, 199, 0, 0.41)' }
const SELECTED: CSSProperties = { backgroundColor: 'rgba(20, 85, 30, 0.5)' }
const HINT: CSSProperties = { boxShadow: 'inset 0 0 0 4px rgba(60, 140, 230, 0.95)' }
const ERROR: CSSProperties = { backgroundColor: 'rgba(224, 90, 79, 0.6)' }
const CHECK: CSSProperties = {
  background: 'radial-gradient(ellipse at center, rgba(255,0,0,0.9) 0%, rgba(231,0,0,0.6) 30%, rgba(169,0,0,0) 75%)',
}
const TARGET: CSSProperties = {
  background: 'radial-gradient(circle, rgba(20,85,30,0.5) 22%, transparent 24%)',
}
const CAPTURE: CSSProperties = {
  background: 'radial-gradient(circle, transparent 58%, rgba(20,85,30,0.5) 60%)',
}

export function Board({
  id,
  fen,
  orientation,
  lastMove,
  arrows = [],
  hintSquares = [],
  errorSquare,
  movable = null,
  onMove,
}: BoardProps) {
  const [selection, setSelection] = useState<{ fen: string; square: string } | null>(null)
  // Выделение сбрасывается само, когда меняется позиция.
  const selected = selection && selection.fen === fen ? selection.square : null

  const chess = useMemo(() => {
    try {
      return new Chess(fen)
    } catch {
      return null
    }
  }, [fen])

  const canMoveColor = (color: string) =>
    movable === 'both' ? color === chess?.turn() : movable !== null && color === movable && color === chess?.turn()

  const targets = useMemo(() => {
    if (!chess || !selected) return []
    return chess.moves({ square: selected as Square, verbose: true })
  }, [chess, selected])

  const squareStyles = useMemo(() => {
    const s: Record<string, CSSProperties> = {}
    const add = (sq: string, style: CSSProperties) => {
      s[sq] = { ...s[sq], ...style }
    }
    if (lastMove) {
      add(lastMove.from, LAST_MOVE)
      add(lastMove.to, LAST_MOVE)
    }
    if (chess?.isCheck()) {
      const kingSq = chess
        .board()
        .flat()
        .find((p) => p && p.type === 'k' && p.color === chess.turn())?.square
      if (kingSq) add(kingSq, CHECK)
    }
    if (selected) add(selected, SELECTED)
    for (const m of targets) add(m.to, m.captured ? CAPTURE : TARGET)
    for (const sq of hintSquares) add(sq, HINT)
    if (errorSquare) add(errorSquare, ERROR)
    return s
  }, [lastMove, chess, selected, targets, hintSquares, errorSquare])

  const boardArrows = useMemo(
    () => arrows.map(parseArrow).filter((a): a is Arrow => a !== null),
    [arrows],
  )

  const tryMove = (from: string, to: string): boolean => {
    if (!onMove || from === to) return false
    const ok = onMove(from, to)
    setSelection(null)
    return ok
  }

  const handleSquareClick = (square: string) => {
    if (!chess || !movable) return
    const piece = chess.get(square as Square)
    if (selected) {
      if (targets.some((m) => m.to === square)) {
        tryMove(selected, square)
        return
      }
      if (piece && canMoveColor(piece.color) && square !== selected) {
        setSelection({ fen, square })
        return
      }
      // Нелегальный клик — даем родителю шанс показать ошибку, если это была попытка хода.
      if (selected !== square && onMove) onMove(selected, square)
      setSelection(null)
      return
    }
    if (piece && canMoveColor(piece.color)) setSelection({ fen, square })
  }

  return (
    <div className="w-full select-none overflow-hidden rounded-md shadow-2xl shadow-black/40">
      <Chessboard
        options={{
          id,
          position: fen,
          boardOrientation: orientation,
          squareStyles,
          // Доска всегда квадратная: иначе на узких экранах между рядами появляются щели.
          boardStyle: { height: 'auto', aspectRatio: '1 / 1', gridTemplateRows: 'repeat(8, minmax(0, 1fr))' },
          arrows: boardArrows,
          allowDrawingArrows: true,
          clearArrowsOnPositionChange: true,
          animationDurationInMs: 220,
          darkSquareStyle: { backgroundColor: '#b58863' },
          lightSquareStyle: { backgroundColor: '#f0d9b5' },
          darkSquareNotationStyle: { color: '#f0d9b5', fontWeight: 600 },
          lightSquareNotationStyle: { color: '#b58863', fontWeight: 600 },
          allowDragging: movable !== null,
          canDragPiece: ({ piece }) => canMoveColor(piece.pieceType[0]),
          onPieceDrag: ({ square }) => {
            if (square) setSelection({ fen, square })
          },
          onPieceDrop: ({ sourceSquare, targetSquare }) => {
            if (!targetSquare) {
              setSelection(null)
              return false
            }
            return tryMove(sourceSquare, targetSquare)
          },
          onSquareClick: ({ square }) => handleSquareClick(square),
        }}
      />
    </div>
  )
}

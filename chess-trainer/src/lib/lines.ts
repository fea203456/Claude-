import { Chess, DEFAULT_POSITION } from 'chess.js'
import type { Lesson, Line, MoveStep, ResolvedLine, ResolvedStep } from '../types'

/** Собирает полный список ходов ветки с учётом `extends`. */
export function collectMoves(lesson: Lesson, line: Line, depth = 0): MoveStep[] {
  if (!line.extends) return line.moves
  if (depth > 10) throw new Error(`Слишком глубокая цепочка extends в ${lesson.id}/${line.id}`)
  const parent = lesson.lines.find((l) => l.id === line.extends!.line)
  if (!parent) {
    throw new Error(`${lesson.id}/${line.id}: родительская ветка «${line.extends.line}» не найдена`)
  }
  const parentMoves = collectMoves(lesson, parent, depth + 1)
  if (line.extends.ply > parentMoves.length) {
    throw new Error(`${lesson.id}/${line.id}: в ветке «${parent.id}» только ${parentMoves.length} полуходов`)
  }
  return [...parentMoves.slice(0, line.extends.ply), ...line.moves]
}

export function startFenOf(lesson: Lesson, line: Line): string {
  if (line.fen) return line.fen
  if (line.extends) {
    const parent = lesson.lines.find((l) => l.id === line.extends!.line)
    if (parent) return startFenOf(lesson, parent)
  }
  return lesson.fen ?? DEFAULT_POSITION
}

/**
 * Проигрывает ветку через chess.js. Бросает ошибку на нелегальном ходе
 * или на SAN, записанном не так, как его нормализует chess.js.
 */
export function resolveLine(lesson: Lesson, line: Line): ResolvedLine {
  const startFen = startFenOf(lesson, line)
  const chess = new Chess(startFen)
  const moves = collectMoves(lesson, line)
  const steps: ResolvedStep[] = moves.map((step, i) => {
    const fenBefore = chess.fen()
    const moveNumber = chess.moveNumber()
    let made
    try {
      made = chess.move(step.san)
    } catch {
      throw new Error(
        `${lesson.id}/${line.id}: нелегальный ход «${step.san}» (полуход ${i + 1}) в позиции ${fenBefore}`,
      )
    }
    if (made.san !== step.san) {
      throw new Error(
        `${lesson.id}/${line.id}: ход «${step.san}» (полуход ${i + 1}) нужно записать как «${made.san}»`,
      )
    }
    return {
      ...step,
      from: made.from,
      to: made.to,
      promotion: made.promotion,
      color: made.color,
      moveNumber,
      fenBefore,
      fenAfter: chess.fen(),
    }
  })
  return {
    lesson,
    line,
    startFen,
    side: line.side ?? lesson.side,
    intro: line.description ?? lesson.summary,
    introArrows: line.introArrows ?? [],
    steps,
  }
}

const ARROW_COLORS: Record<string, string> = {
  g: 'rgba(21, 120, 27, 0.8)',
  r: 'rgba(200, 40, 40, 0.8)',
  y: 'rgba(230, 160, 0, 0.85)',
  b: 'rgba(0, 100, 200, 0.8)',
}

export const SQUARE_RE = /^[a-h][1-8]$/

export function parseArrow(spec: string): { startSquare: string; endSquare: string; color: string } | null {
  const [squares, colorKey = 'g'] = spec.split(':')
  const startSquare = squares.slice(0, 2)
  const endSquare = squares.slice(2, 4)
  if (squares.length !== 4 || !SQUARE_RE.test(startSquare) || !SQUARE_RE.test(endSquare)) return null
  const color = ARROW_COLORS[colorKey]
  if (!color) return null
  return { startSquare, endSquare, color }
}

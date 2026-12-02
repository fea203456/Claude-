/**
 * Проверка шахматной базы: каждый ход каждой ветки проигрывается через chess.js.
 * Запуск: npm run validate
 */
import { Chess, validateFen } from 'chess.js'
import { allLessons as lessons, categories } from '../src/data'
import { parseArrow, resolveLine, startFenOf } from '../src/lib/lines'

const errors: string[] = []
const err = (msg: string) => errors.push(msg)

function checkFen(where: string, fen: string) {
  const res = validateFen(fen)
  if (!res.ok) {
    err(`${where}: некорректный FEN (${res.error})`)
    return
  }
  // Сторона, которая НЕ ходит, не должна быть под шахом.
  const parts = fen.split(' ')
  parts[1] = parts[1] === 'w' ? 'b' : 'w'
  parts[3] = '-'
  try {
    if (new Chess(parts.join(' ')).isCheck()) err(`${where}: король стороны, которая не ходит, под шахом`)
  } catch (e) {
    err(`${where}: ${(e as Error).message}`)
  }
}

const ids = new Set<string>()
let plyCount = 0
let lineCount = 0

for (const lesson of lessons) {
  if (ids.has(lesson.id)) err(`Повторяющийся id материала: ${lesson.id}`)
  ids.add(lesson.id)
  if (!lesson.summary.trim()) err(`${lesson.id}: пустое описание`)
  if (lesson.lines.length === 0) err(`${lesson.id}: нет ни одной ветки`)
  const lineIds = new Set<string>()
  for (const line of lesson.lines) {
    const where = `${lesson.id}/${line.id}`
    if (lineIds.has(line.id)) err(`${where}: повторяющийся id ветки`)
    lineIds.add(line.id)
    checkFen(where, startFenOf(lesson, line))
    for (const a of line.introArrows ?? []) if (!parseArrow(a)) err(`${where}: некорректная стрелка «${a}»`)
    let resolved
    try {
      resolved = resolveLine(lesson, line)
    } catch (e) {
      err((e as Error).message)
      continue
    }
    lineCount++
    if (resolved.steps.length === 0) err(`${where}: пустая ветка`)
    resolved.steps.forEach((s, i) => {
      plyCount++
      if (!s.comment.trim()) err(`${where}: пустой комментарий к ходу ${i + 1} (${s.san})`)
      for (const a of s.arrows ?? []) {
        const p = parseArrow(a)
        if (!p) err(`${where}: некорректная стрелка «${a}» у хода ${s.san}`)
        else if (p.startSquare === p.endSquare) err(`${where}: стрелка «${a}» в то же поле`)
      }
    })
    const side = resolved.side === 'white' ? 'w' : 'b'
    if (!resolved.steps.some((s) => s.color === side)) err(`${where}: в ветке нет ходов изучаемой стороны`)
    const last = resolved.steps.at(-1)
    if (line.expect && last) {
      const end = new Chess(last.fenAfter)
      if (line.expect === 'checkmate' && !end.isCheckmate()) err(`${where}: ожидался мат в конце ветки`)
      if (line.expect === 'stalemate' && !end.isStalemate()) err(`${where}: ожидался пат в конце ветки`)
    }
    if (last && !line.expect && !lesson.generated) {
      const end = new Chess(last.fenAfter)
      if (end.isCheckmate() || end.isStalemate()) err(`${where}: ветка заканчивается матом/патом — укажите expect`)
    }
  }
}

for (const c of categories) {
  const n = lessons.filter((l) => l.category === c.id).length
  if (n < 4) err(`Категория «${c.title}»: всего ${n} материалов (нужно минимум 4)`)
  console.log(`  ${c.title.padEnd(22)} ${n} материалов`)
}

if (errors.length) {
  console.error(`\n✗ Найдено ошибок: ${errors.length}`)
  for (const e of errors) console.error('  - ' + e)
  process.exit(1)
}
console.log(`\n✓ База корректна: ${lessons.length} материалов, ${lineCount} веток, ${plyCount} полуходов проверено через chess.js`)

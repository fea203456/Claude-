import type { Difficulty, Lesson, MoveStep, Side, Tag } from '../types'
import raw from './encyclopedia.json'

/**
 * Энциклопедия дебютов: ~3900 именованных вариантов из каталога Lichess (CC0).
 * Данные собираются скриптом scripts/build-encyclopedia.ts в encyclopedia.json.
 * Комментарии к ходам генерируются автоматически: на каждом ходу показывается,
 * какой именованный дебют возник на доске.
 */
type Row = [eco: string, nameEn: string, nameRu: string, moves: string]
const rows = raw as Row[]

export interface EncyclopediaEntry {
  id: string
  eco: string
  name: string
  nameEn: string
  family: string
  familyEn: string
  moves: string[]
  side: Side
  gambit: boolean
}

function slug(s: string) {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

/** Дебют называют «защитой», если его выбирают черные. */
function sideOf(familyEn: string): Side {
  return /Defen[cs]e|Countergambit|Indian Accelerated|Benoni|Slav Indian/i.test(familyEn) ? 'black' : 'white'
}

export const encyclopediaEntries: EncyclopediaEntry[] = rows.map(([eco, nameEn, nameRu, moves], i) => {
  const familyEn = nameEn.split(': ')[0]
  return {
    id: `eco-${eco.toLowerCase()}-${slug(nameEn)}-${i}`,
    eco,
    name: nameRu,
    nameEn,
    family: nameRu.split(': ')[0],
    familyEn,
    moves: moves.split(' '),
    side: sideOf(familyEn),
    gambit: /gambit/i.test(nameEn),
  }
})

/** Позиция (как последовательность ходов) → самая первая запись с этой последовательностью. */
const byMoves = new Map<string, EncyclopediaEntry>()
for (const e of encyclopediaEntries) {
  const key = e.moves.join(' ')
  if (!byMoves.has(key)) byMoves.set(key, e)
}

export const encyclopediaById: Record<string, EncyclopediaEntry> = Object.fromEntries(
  encyclopediaEntries.map((e) => [e.id, e]),
)

/** Ближайший предок: самая длинная запись, чьи ходы — начало ходов этой записи. */
export function parentOf(entry: EncyclopediaEntry): EncyclopediaEntry | null {
  for (let n = entry.moves.length - 1; n > 0; n--) {
    const p = byMoves.get(entry.moves.slice(0, n).join(' '))
    if (p) return p
  }
  return null
}

/** Прямые продолжения: записи, для которых данная запись — ближайший предок. */
const childrenMap = new Map<string, EncyclopediaEntry[]>()
for (const e of encyclopediaEntries) {
  const p = parentOf(e)
  if (p && p.id !== e.id) {
    const list = childrenMap.get(p.id) ?? []
    list.push(e)
    childrenMap.set(p.id, list)
  }
}
export function childrenOf(entry: EncyclopediaEntry): EncyclopediaEntry[] {
  return childrenMap.get(entry.id) ?? []
}

function difficultyOf(plies: number): Difficulty {
  if (plies <= 6) return 'beginner'
  if (plies <= 14) return 'intermediate'
  return 'advanced'
}

function movesText(moves: string[]): string {
  return moves.map((m, i) => (i % 2 === 0 ? `${i / 2 + 1}.${m}` : m)).join(' ')
}

function commentFor(entry: EncyclopediaEntry, ply: number): string {
  const prefix = entry.moves.slice(0, ply + 1).join(' ')
  const named = byMoves.get(prefix)
  const isLast = ply === entry.moves.length - 1
  if (isLast) return `Итоговая позиция варианта «${entry.name}» (${entry.eco}).`
  if (named) return `На доске — «${named.name}» (${named.eco}).`
  return 'Ход теоретической линии.'
}

function toLesson(entry: EncyclopediaEntry): Lesson {
  const tags: Tag[] = []
  if (entry.gambit) tags.push('гамбит')
  if (/Trap|Mate/i.test(entry.nameEn)) tags.push('ловушка')
  const moves: MoveStep[] = entry.moves.map((san, ply) => ({ san, comment: commentFor(entry, ply) }))
  return {
    id: entry.id,
    category: 'encyclopedia',
    title: entry.name,
    nameEn: entry.nameEn,
    eco: entry.eco,
    summary: `${movesText(entry.moves)} — ${entry.nameEn}`,
    side: entry.side,
    difficulty: difficultyOf(entry.moves.length),
    tags,
    generated: true,
    lines: [
      {
        id: 'main',
        name: entry.name,
        description: `Вариант «${entry.name}» (${entry.eco}). Ходы: ${movesText(entry.moves)}. Комментарии в энциклопедии показывают, какой именованный дебют возникает на каждом ходу.`,
        moves,
      },
    ],
  }
}

export const encyclopediaLessons: Lesson[] = encyclopediaEntries.map(toLesson)

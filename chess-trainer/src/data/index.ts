import type { CategoryId, Lesson } from '../types'
import { blackOpenings } from './blackOpenings'
import { encyclopediaLessons } from './encyclopedia'
import { endgames } from './endgames'
import { gambits } from './gambits'
import { strategy } from './strategy'
import { tactics } from './tactics'
import { traps } from './traps'
import { whiteOpenings } from './whiteOpenings'

export { categories, categoryById } from './categories'

/** Вся база. Чтобы добавить материал — допишите его в файл нужной категории. */
export const lessons: Lesson[] = [
  ...whiteOpenings,
  ...blackOpenings,
  ...gambits,
  ...traps,
  ...tactics,
  ...endgames,
  ...strategy,
]

/** Вся база вместе с энциклопедией дебютов (≈3900 вариантов из каталога Lichess). */
export const allLessons: Lesson[] = [...lessons, ...encyclopediaLessons]

export const lessonById: Record<string, Lesson> = Object.fromEntries(allLessons.map((l) => [l.id, l]))

const byCategory = new Map<CategoryId, Lesson[]>()
for (const l of allLessons) {
  const list = byCategory.get(l.category)
  if (list) list.push(l)
  else byCategory.set(l.category, [l])
}

export function lessonsByCategory(id: CategoryId): Lesson[] {
  return byCategory.get(id) ?? []
}

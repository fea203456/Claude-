import type { CategoryId, Lesson } from '../types'
import { blackOpenings } from './blackOpenings'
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

export const lessonById: Record<string, Lesson> = Object.fromEntries(lessons.map((l) => [l.id, l]))

export function lessonsByCategory(id: CategoryId): Lesson[] {
  return lessons.filter((l) => l.category === id)
}

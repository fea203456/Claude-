import type { ArrowSpec, MoveStep } from '../types'

/** Короткая запись хода: mv('e4', 'Захватываем центр', ['e4d5']). */
export function mv(san: string, comment: string, arrows?: ArrowSpec[]): MoveStep {
  return arrows ? { san, comment, arrows } : { san, comment }
}

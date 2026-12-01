import type { Difficulty, Side } from '../types'

export const difficultyLabel: Record<Difficulty, string> = {
  beginner: 'Новичок',
  intermediate: 'Средний',
  advanced: 'Продвинутый',
}

export const sideLabel: Record<Side, string> = {
  white: 'За белых',
  black: 'За черных',
}

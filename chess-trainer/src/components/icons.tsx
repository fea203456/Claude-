import {
  BookOpen,
  Library,
  Brain,
  Castle,
  Crown,
  Flame,
  Skull,
  Swords,
  type LucideIcon,
} from 'lucide-react'
import type { CategoryId } from '../types'

export const categoryIcon: Record<CategoryId, LucideIcon> = {
  'white-openings': Crown,
  'black-openings': Castle,
  gambits: Flame,
  traps: Skull,
  tactics: Swords,
  endgame: Brain,
  strategy: BookOpen,
  encyclopedia: Library,
}

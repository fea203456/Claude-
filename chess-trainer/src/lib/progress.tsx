import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'

const FAV_KEY = 'chess-kb:favorites'
const STUDIED_KEY = 'chess-kb:studied'

function load(key: string): Set<string> {
  try {
    const raw = localStorage.getItem(key)
    const arr: unknown = raw ? JSON.parse(raw) : []
    return new Set(Array.isArray(arr) ? arr.filter((x): x is string => typeof x === 'string') : [])
  } catch {
    return new Set()
  }
}

function save(key: string, value: Set<string>) {
  try {
    localStorage.setItem(key, JSON.stringify([...value]))
  } catch {
    /* хранилище недоступно — работаем без сохранения */
  }
}

interface ProgressValue {
  favorites: Set<string>
  studied: Set<string>
  toggleFavorite: (id: string) => void
  toggleStudied: (id: string) => void
  setStudied: (id: string, value: boolean) => void
}

const ProgressContext = createContext<ProgressValue | null>(null)

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useState(() => load(FAV_KEY))
  const [studied, setStudiedSet] = useState(() => load(STUDIED_KEY))

  const toggleFavorite = useCallback((id: string) => {
    setFavorites((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      save(FAV_KEY, next)
      return next
    })
  }, [])

  const setStudied = useCallback((id: string, value: boolean) => {
    setStudiedSet((prev) => {
      if (prev.has(id) === value) return prev
      const next = new Set(prev)
      if (value) next.add(id)
      else next.delete(id)
      save(STUDIED_KEY, next)
      return next
    })
  }, [])

  const toggleStudied = useCallback(
    (id: string) => setStudiedSet((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      save(STUDIED_KEY, next)
      return next
    }),
    [],
  )

  const value = useMemo(
    () => ({ favorites, studied, toggleFavorite, toggleStudied, setStudied }),
    [favorites, studied, toggleFavorite, toggleStudied, setStudied],
  )
  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useProgress(): ProgressValue {
  const ctx = useContext(ProgressContext)
  if (!ctx) throw new Error('useProgress вне ProgressProvider')
  return ctx
}

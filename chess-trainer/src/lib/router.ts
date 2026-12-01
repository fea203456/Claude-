import { useSyncExternalStore } from 'react'

/**
 * Маршруты кодируются простыми именами в hash (#lesson-italian-game, #category-gambits),
 * без слэшей и параметров — так ссылки работают и на обычном хостинге, и внутри
 * встроенных страниц, где разрешен только вид «#имя».
 */
export type Route =
  | { name: 'home' }
  | { name: 'category'; id: string }
  | { name: 'lesson'; id: string; line?: string }
  | { name: 'sandbox'; fen?: string }

const LINE_SEP = '--'

// FEN нельзя положить в hash, поэтому позиция для песочницы передается через память.
let pendingSandboxFen: string | undefined

function parse(hash: string): Route {
  const h = decodeURIComponent(hash.replace(/^#\/?/, ''))
  if (h.startsWith('category-')) return { name: 'category', id: h.slice('category-'.length) }
  if (h.startsWith('lesson-')) {
    const [id, line] = h.slice('lesson-'.length).split(LINE_SEP)
    return { name: 'lesson', id, line: line || undefined }
  }
  if (h === 'sandbox') return { name: 'sandbox', fen: pendingSandboxFen }
  return { name: 'home' }
}

export function href(route: Route): string {
  switch (route.name) {
    case 'home':
      return '#home'
    case 'category':
      return `#category-${route.id}`
    case 'lesson':
      return `#lesson-${route.id}${route.line ? LINE_SEP + route.line : ''}`
    case 'sandbox':
      return '#sandbox'
  }
}

export function navigate(route: Route, replace = false) {
  const target = href(route)
  if (replace) {
    try {
      history.replaceState(null, '', target)
      window.dispatchEvent(new HashChangeEvent('hashchange'))
      return
    } catch {
      /* в некоторых встроенных окнах replaceState запрещен */
    }
  }
  location.hash = target
}

/** Открыть песочницу с заданной позицией. */
export function openSandbox(fen?: string) {
  pendingSandboxFen = fen
  if (location.hash === '#sandbox') window.dispatchEvent(new HashChangeEvent('hashchange'))
  else location.hash = '#sandbox'
}

let version = 0
function subscribe(cb: () => void) {
  const handler = () => {
    version++
    cb()
  }
  window.addEventListener('hashchange', handler)
  return () => window.removeEventListener('hashchange', handler)
}

export function useHash(): string {
  return useSyncExternalStore(subscribe, () => `${location.hash}|${version}`)
}

export function useRoute(): Route {
  const key = useHash()
  return parse(key.split('|')[0])
}

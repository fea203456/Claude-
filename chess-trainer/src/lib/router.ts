import { useSyncExternalStore } from 'react'

export type Route =
  | { name: 'home' }
  | { name: 'category'; id: string }
  | { name: 'lesson'; id: string; line?: string }
  | { name: 'sandbox'; fen?: string }

function parse(hash: string): Route {
  const [path, query = ''] = hash.replace(/^#/, '').split('?')
  const params = new URLSearchParams(query)
  const parts = path.split('/').filter(Boolean)
  if (parts[0] === 'category' && parts[1]) return { name: 'category', id: parts[1] }
  if (parts[0] === 'lesson' && parts[1]) return { name: 'lesson', id: parts[1], line: params.get('line') ?? undefined }
  if (parts[0] === 'sandbox') return { name: 'sandbox', fen: params.get('fen') ?? undefined }
  return { name: 'home' }
}

export function href(route: Route): string {
  switch (route.name) {
    case 'home':
      return '#/'
    case 'category':
      return `#/category/${route.id}`
    case 'lesson':
      return `#/lesson/${route.id}${route.line ? `?line=${encodeURIComponent(route.line)}` : ''}`
    case 'sandbox':
      return `#/sandbox${route.fen ? `?fen=${encodeURIComponent(route.fen)}` : ''}`
  }
}

export function navigate(route: Route, replace = false) {
  const target = href(route)
  if (replace) history.replaceState(null, '', target)
  else location.hash = target
  if (replace) window.dispatchEvent(new HashChangeEvent('hashchange'))
}

function subscribe(cb: () => void) {
  window.addEventListener('hashchange', cb)
  return () => window.removeEventListener('hashchange', cb)
}

export function useHash(): string {
  return useSyncExternalStore(subscribe, () => location.hash)
}

export function useRoute(): Route {
  return parse(useHash())
}

import { Menu } from 'lucide-react'
import { useEffect, useState } from 'react'
import { MobileDrawer, Sidebar } from './components/Sidebar'
import { ProgressProvider } from './lib/progress'
import { href, useRoute } from './lib/router'
import { CategoryPage } from './pages/CategoryPage'
import { HomePage } from './pages/HomePage'
import { LessonPage } from './pages/LessonPage'
import { SandboxPage } from './pages/SandboxPage'

export default function App() {
  const route = useRoute()
  const [drawer, setDrawer] = useState(false)
  const routeKey = JSON.stringify(route)

  const pageKey = route.name === 'lesson' || route.name === 'category' ? `${route.name}/${route.id}` : route.name

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pageKey])

  return (
    <ProgressProvider>
      <div className="flex min-h-screen">
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 overflow-y-auto border-r border-line bg-panel lg:block">
          <Sidebar route={route} />
        </aside>
        <div className="min-w-0 flex-1">
          <div className="sticky top-0 z-40 flex items-center gap-3 border-b border-line bg-panel/95 px-4 py-2.5 backdrop-blur lg:hidden">
            <button type="button" onClick={() => setDrawer(true)} className="rounded p-1.5 hover:bg-white/10" aria-label="Открыть меню">
              <Menu size={20} />
            </button>
            <a href={href({ name: 'home' })} className="font-bold">
              <span className="mr-1.5 text-accent">♞</span>Шахматная база
            </a>
          </div>
          <main>
            {route.name === 'home' && <HomePage />}
            {route.name === 'category' && <CategoryPage id={route.id} />}
            {route.name === 'lesson' && <LessonPage key={route.id} id={route.id} lineId={route.line} />}
            {route.name === 'sandbox' && <SandboxPage key={routeKey} initialFen={route.fen} />}
          </main>
        </div>
      </div>
      <MobileDrawer open={drawer} onClose={() => setDrawer(false)} route={route} />
    </ProgressProvider>
  )
}

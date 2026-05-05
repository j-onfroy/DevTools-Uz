import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'

// Sayt bo'ylab umumiy ko'rinish: yuqorida navbar, pastida footer.
// Har bir sahifa shu komponentga o'raladi.
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 text-slate-100">
      <header className="border-b border-white/5 bg-slate-950/40 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link to="/" className="group flex items-center gap-2">
            <span className="inline-block h-2 w-2 rounded-full bg-gradient-to-r from-brand-500 to-violet-400 transition group-hover:scale-125" />
            <span className="text-lg font-bold tracking-tight">
              <span className="bg-gradient-to-r from-brand-500 to-violet-400 bg-clip-text text-transparent">
                DevTools
              </span>
              <span className="text-slate-400">.uz</span>
            </span>
          </Link>
          <nav className="flex items-center gap-2 text-sm">
            <Link
              to="/"
              className="rounded-lg px-3 py-1.5 text-slate-300 transition hover:bg-white/5 hover:text-white"
            >
              Tool'lar
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">{children}</main>

      <footer className="mt-16 border-t border-white/5 bg-slate-950/40">
        <div className="mx-auto max-w-6xl px-6 py-6 text-center text-sm text-slate-400">
          Made with ❤️ in Uzbekistan
        </div>
      </footer>
    </div>
  )
}

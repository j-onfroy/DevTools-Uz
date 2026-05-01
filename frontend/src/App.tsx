import { useEffect, useState } from 'react'
import { API_BASE_URL } from './lib/config'

// Backend health endpoint javobining tipi
type HealthResponse = {
  status: string
  service: string
  timestamp: string
}

// 1-bosqich uchun vaqtinchalik bosh sahifa — backend bilan ulanishni ko'rsatadi.
// 3-bosqichda Router, Navbar, Hero va tool'lar grid bilan almashtiriladi.
function App() {
  const [health, setHealth] = useState<HealthResponse | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/health`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json() as Promise<HealthResponse>
      })
      .then(setHealth)
      .catch((err: Error) => setError(err.message))
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 text-slate-100">
      <div className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-6 py-16">
        <div className="rounded-3xl border border-white/10 bg-white/5 p-10 shadow-2xl backdrop-blur-sm">
          <p className="text-sm font-medium uppercase tracking-widest text-brand-500">
            DevTools.uz
          </p>
          <h1 className="mt-3 bg-gradient-to-r from-brand-500 to-violet-400 bg-clip-text text-4xl font-bold text-transparent sm:text-5xl">
            O'zbek dasturchilari uchun tool'lar
          </h1>
          <p className="mt-4 text-base text-slate-300 sm:text-lg">
            Loyiha skeleti tayyor. 1-bosqich — backend va frontend bir-birini ko'radi.
          </p>

          <div className="mt-8 rounded-2xl border border-white/10 bg-slate-950/50 p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Backend holati (/api/health)
            </p>
            {error && (
              <p className="mt-2 text-sm text-red-400">
                Xatolik: {error} — backend ishga tushganini tekshiring.
              </p>
            )}
            {!error && !health && (
              <p className="mt-2 text-sm text-slate-400">Yuklanmoqda...</p>
            )}
            {health && (
              <pre className="mt-2 overflow-x-auto text-sm text-emerald-300">
                {JSON.stringify(health, null, 2)}
              </pre>
            )}
          </div>

          <p className="mt-8 text-xs text-slate-500">
            Keyingi bosqich — JSON Formatter (namuna tool).
          </p>
        </div>
      </div>
    </div>
  )
}

export default App

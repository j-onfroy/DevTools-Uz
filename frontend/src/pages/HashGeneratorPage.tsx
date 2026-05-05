import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import ToolLayout from '../components/ToolLayout'
import { ApiError, apiPost } from '../lib/api'
import { useDebounce } from '../hooks/useDebounce'

// Backend DTO'lariga mos tiplar
type HashRequest = { text: string; algorithms: string[] }
type HashResponse = {
  valid: boolean
  hashes: Record<string, string>
  error: string | null
}

const ALGORITHMS = ['MD5', 'SHA-1', 'SHA-256', 'SHA-512'] as const
type Algorithm = (typeof ALGORITHMS)[number]
type AutoStatus = 'idle' | 'loading' | 'success' | 'error'

const SAMPLE = 'salom dunyo'

// Har bir algoritm uchun ko'rsatma rangi (badge fonida)
const ALGO_COLOR: Record<Algorithm, string> = {
  MD5: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  'SHA-1': 'border-orange-500/30 bg-orange-500/10 text-orange-300',
  'SHA-256': 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  'SHA-512': 'border-violet-500/30 bg-violet-500/10 text-violet-300',
}

export default function HashGeneratorPage() {
  const [input, setInput] = useState<string>(SAMPLE)
  const [selected, setSelected] = useState<Set<Algorithm>>(new Set(ALGORITHMS))
  const [hashes, setHashes] = useState<Record<string, string>>({})
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<AutoStatus>('idle')
  const [copiedAlgo, setCopiedAlgo] = useState<string | null>(null)

  const debouncedInput = useDebounce(input, 300)
  // Set'ni stable qiymatga aylantiramiz — useEffect dependency uchun
  const selectedKey = Array.from(selected).sort().join(',')

  function toggleAlgo(algo: Algorithm) {
    const next = new Set(selected)
    if (next.has(algo)) {
      next.delete(algo)
    } else {
      next.add(algo)
    }
    setSelected(next)
  }

  // Avto-rejim: input yoki tanlangan algoritmlar o'zgarsa qaytadan hisoblaymiz
  useEffect(() => {
    if (!debouncedInput.trim()) {
      setHashes({})
      setError(null)
      setStatus('idle')
      return
    }
    if (selected.size === 0) {
      setHashes({})
      setError('Kamida bitta algoritm tanlang')
      setStatus('error')
      return
    }

    let cancelled = false
    setStatus('loading')

    apiPost<HashRequest, HashResponse>('/api/tools/hash', {
      text: debouncedInput,
      algorithms: Array.from(selected),
    })
      .then((res) => {
        if (cancelled) return
        if (res.valid) {
          setHashes(res.hashes)
          setError(null)
          setStatus('success')
          window.setTimeout(() => {
            if (!cancelled) setStatus('idle')
          }, 1000)
        } else {
          setHashes({})
          setError(res.error ?? 'Noma\'lum xato')
          setStatus('error')
        }
      })
      .catch((err) => {
        if (cancelled) return
        const message =
          err instanceof ApiError
            ? err.message
            : err instanceof Error
              ? err.message
              : 'Server bilan bog\'lanib bo\'lmadi'
        setHashes({})
        setError(message)
        setStatus('error')
      })

    return () => {
      cancelled = true
    }
    // selectedKey orqali Set'ni track qilamiz (Set'ning o'zi har render'da yangi reference bo'ladi)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedInput, selectedKey])

  function clearAll() {
    setInput('')
    setHashes({})
    setError(null)
    setStatus('idle')
  }

  async function copyHash(algo: string, hash: string) {
    try {
      await navigator.clipboard.writeText(hash)
      setCopiedAlgo(algo)
      window.setTimeout(() => setCopiedAlgo(null), 1500)
    } catch {
      // Clipboard API yo'q bo'lsa, jim turamiz
    }
  }

  return (
    <ToolLayout
      title="Hash Generator"
      description="Matn uchun MD5, SHA-1, SHA-256 va SHA-512 hash'larini hisoblang."
      whatIsIt={
        <>
          <p>
            <strong>Cryptographic hash</strong> — istalgan uzunlikdagi ma'lumotni qat'iy
            uzunlikdagi belgi qatoriga aylantiradigan funksiya. Hash bir tomonlama:
            kiritilgan matndan hash hosil bo'ladi, ammo hash'dan matnni qaytarib bo'lmaydi.
          </p>
          <p>
            Bir xil matn — har doim bir xil hash beradi. Bitta belgi o'zgarsa ham, hash
            butunlay boshqacha bo'ladi (avalanche effect). Shuning uchun ular fayl yoki
            parolning o'zgarmaganligini tekshirishda ishlatiladi.
          </p>
        </>
      }
      whenToUse={
        <ol className="list-inside list-decimal space-y-1.5">
          <li>
            <strong>Parol saqlash</strong> — bazada tabiiy matn parol emas, hash saqlanadi
            (lekin amaliyotda bcrypt/argon2 yaxshiroq)
          </li>
          <li>
            <strong>Fayl integriyasi</strong> — yuklangan fayl buzilmaganligini tekshirish
            (checksum)
          </li>
          <li>
            <strong>Digital imzo</strong> — hujjatning hash'ini imzolash
          </li>
          <li>
            <strong>Cache key</strong> — uzun matnga qisqa kalit yasash
          </li>
          <li>
            <strong>Git commit ID</strong> — har bir commit'ning SHA-1 hash'i
          </li>
        </ol>
      }
    >
      <div className="space-y-4">
        {/* Input + algoritm tanlash */}
        <div className="space-y-3">
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-slate-950/60 backdrop-blur-md">
            <div className="border-b border-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Kirish (input)
            </div>
            <div className="bg-[#1e1e1e]">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                spellCheck={false}
                className="h-[160px] w-full resize-none bg-transparent p-4 font-mono text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
                placeholder="Hash hisoblash uchun matn kiriting..."
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-white/5 bg-white/5 px-4 py-3">
            <span className="text-sm text-slate-300">Algoritmlar:</span>
            {ALGORITHMS.map((algo) => (
              <label
                key={algo}
                className="flex cursor-pointer items-center gap-2 text-sm text-slate-200"
              >
                <input
                  type="checkbox"
                  checked={selected.has(algo)}
                  onChange={() => toggleAlgo(algo)}
                  className="h-4 w-4 rounded border-white/20 bg-slate-900 text-brand-500 focus:ring-brand-500 focus:ring-offset-0"
                />
                <span className="font-mono">{algo}</span>
              </label>
            ))}

            <StatusIndicator status={status} />

            <button
              type="button"
              onClick={clearAll}
              className="ml-auto rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-slate-200 transition hover:bg-white/10"
            >
              Tozalash
            </button>
          </div>
        </div>

        {/* Natijalar — har bir algoritm alohida qator */}
        {Object.keys(hashes).length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-2"
          >
            {Object.entries(hashes).map(([algo, hash]) => {
              const colorClass = ALGO_COLOR[algo as Algorithm] ?? ALGO_COLOR.MD5
              return (
                <div
                  key={algo}
                  className="flex flex-wrap items-center gap-3 rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 backdrop-blur-md"
                >
                  <span
                    className={`rounded-md border px-2 py-0.5 text-xs font-semibold ${colorClass}`}
                  >
                    {algo}
                  </span>
                  <code className="flex-1 break-all font-mono text-sm text-slate-200">
                    {hash}
                  </code>
                  <button
                    type="button"
                    onClick={() => copyHash(algo, hash)}
                    className="rounded-lg border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-200 transition hover:bg-white/10"
                  >
                    {copiedAlgo === algo ? '✓ Nusxalandi' : 'Nusxalash'}
                  </button>
                </div>
              )
            })}
          </motion.div>
        )}

        {status === 'error' && error && <ErrorBanner message={error} />}
      </div>
    </ToolLayout>
  )
}

function StatusIndicator({ status }: { status: AutoStatus }) {
  if (status === 'idle') return null
  if (status === 'loading') {
    return (
      <span className="flex items-center gap-1.5 text-xs text-slate-400">
        <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-slate-400" />
        Hisoblanmoqda…
      </span>
    )
  }
  if (status === 'success') {
    return (
      <motion.span
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex items-center gap-1.5 text-xs text-emerald-400"
      >
        ✓ Tayyor
      </motion.span>
    )
  }
  return <span className="flex items-center gap-1.5 text-xs text-red-400">✗ Xato</span>
}

function ErrorBanner({ message }: { message: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-300"
    >
      <span className="text-base">✗</span>
      <span>Xato: {message}</span>
    </motion.div>
  )
}

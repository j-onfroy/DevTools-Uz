import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import ToolLayout from '../components/ToolLayout'
import { ApiError, apiPost } from '../lib/api'
import { useDebounce } from '../hooks/useDebounce'

// Backend DTO'lariga mos tiplar
type PasswordRequest = {
  length: number
  uppercase: boolean
  lowercase: boolean
  numbers: boolean
  symbols: boolean
  excludeAmbiguous: boolean
  count: number
}
type Strength = 'weak' | 'medium' | 'strong' | 'very_strong'
type PasswordResponse = {
  valid: boolean
  passwords: string[]
  strength: Strength | null
  error: string | null
}

type Status = 'idle' | 'loading' | 'success' | 'error'

const STRENGTH_LABEL: Record<Strength, string> = {
  weak: 'Zaif',
  medium: "O'rtacha",
  strong: 'Kuchli',
  very_strong: 'Juda kuchli',
}

const STRENGTH_COLOR: Record<Strength, string> = {
  weak: 'border-red-500/30 bg-red-500/10 text-red-300',
  medium: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  strong: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  very_strong: 'border-violet-500/30 bg-violet-500/10 text-violet-300',
}

export default function PasswordGeneratorPage() {
  const [length, setLength] = useState<number>(16)
  const [uppercase, setUppercase] = useState<boolean>(true)
  const [lowercase, setLowercase] = useState<boolean>(true)
  const [numbers, setNumbers] = useState<boolean>(true)
  const [symbols, setSymbols] = useState<boolean>(true)
  const [excludeAmbiguous, setExcludeAmbiguous] = useState<boolean>(false)
  const [count, setCount] = useState<number>(3)
  const [passwords, setPasswords] = useState<string[]>([])
  const [strength, setStrength] = useState<Strength | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<Status>('idle')
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null)
  const [hidden, setHidden] = useState<Set<number>>(new Set())

  // Sozlamalar o'zgarsa, debounce'dan keyin auto-regenerate
  const debouncedLength = useDebounce(length, 250)
  const settingsKey = `${debouncedLength}|${uppercase}|${lowercase}|${numbers}|${symbols}|${excludeAmbiguous}|${count}`

  useEffect(() => {
    let cancelled = false
    setStatus('loading')

    apiPost<PasswordRequest, PasswordResponse>('/api/tools/password/generate', {
      length: debouncedLength,
      uppercase,
      lowercase,
      numbers,
      symbols,
      excludeAmbiguous,
      count,
    })
      .then((res) => {
        if (cancelled) return
        if (res.valid) {
          setPasswords(res.passwords)
          setStrength(res.strength)
          setError(null)
          setStatus('success')
          window.setTimeout(() => {
            if (!cancelled) setStatus('idle')
          }, 1000)
        } else {
          setPasswords([])
          setStrength(null)
          setError(res.error ?? "Noma'lum xato")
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
              : "Server bilan bog'lanib bo'lmadi"
        setPasswords([])
        setStrength(null)
        setError(message)
        setStatus('error')
      })

    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settingsKey])

  function regenerate() {
    // Settings'ni o'zgartirmasdan qayta generatsiya qilamiz — count'ni tinch o'zgartirib qaytaramiz
    // Trick: window timeout ichida API'ni qaytadan chaqiramiz
    setStatus('loading')
    apiPost<PasswordRequest, PasswordResponse>('/api/tools/password/generate', {
      length,
      uppercase,
      lowercase,
      numbers,
      symbols,
      excludeAmbiguous,
      count,
    })
      .then((res) => {
        if (res.valid) {
          setPasswords(res.passwords)
          setStrength(res.strength)
          setError(null)
          setStatus('success')
          window.setTimeout(() => setStatus('idle'), 1000)
        } else {
          setError(res.error ?? "Noma'lum xato")
          setStatus('error')
        }
      })
      .catch(() => setStatus('error'))
  }

  async function copyOne(idx: number, value: string) {
    try {
      await navigator.clipboard.writeText(value)
      setCopiedIdx(idx)
      window.setTimeout(() => setCopiedIdx(null), 1500)
    } catch {
      // jim turamiz
    }
  }

  function toggleHide(idx: number) {
    const next = new Set(hidden)
    if (next.has(idx)) next.delete(idx)
    else next.add(idx)
    setHidden(next)
  }

  return (
    <ToolLayout
      title="Password Generator"
      description="Kriptografik xavfsiz tasodifiy parol generatsiyasi (SecureRandom)."
      whatIsIt={
        <>
          <p>
            <strong>Password Generator</strong> — kriptografik mustahkam tasodifiy parolni hosil
            qiladi. Backend'da <code>SecureRandom</code> ishlatiladi: oddiy{' '}
            <code>Math.random()</code>'dan farqli o'laroq, uning chiqarayotgan ketma-ketligini
            bashorat qilib bo'lmaydi.
          </p>
          <p>
            <strong>Parol kuchi</strong> — uzunlik va belgi turlari xilma-xilligiga bog'liq. 16+
            uzunlik va 4 ta charset = juda kuchli parol.
          </p>
        </>
      }
      whenToUse={
        <ol className="list-inside list-decimal space-y-1.5">
          <li>
            <strong>Yangi akkaunt</strong> — har bir saytda alohida kuchli parol
          </li>
          <li>
            <strong>Server root parol</strong> — SSH, database, admin panellari
          </li>
          <li>
            <strong>API kalitlari va secret</strong> — JWT secret, encryption key
          </li>
          <li>
            <strong>Database parollari</strong> — production konfiguratsiyada
          </li>
          <li>
            <strong>OTP / temporary password</strong> — bir martalik foydalanish uchun
          </li>
        </ol>
      }
    >
      <div className="space-y-4">
        {/* Length slider */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm text-slate-300">Uzunlik</span>
            <span className="rounded-md border border-white/10 bg-slate-950/60 px-2 py-0.5 font-mono text-sm text-slate-200">
              {length}
            </span>
          </div>
          <input
            type="range"
            min={4}
            max={128}
            value={length}
            onChange={(e) => setLength(Number(e.target.value))}
            className="w-full accent-indigo-500"
          />

          {/* Toggle'lar */}
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
            <Toggle label="A–Z" checked={uppercase} onChange={setUppercase} />
            <Toggle label="a–z" checked={lowercase} onChange={setLowercase} />
            <Toggle label="0–9" checked={numbers} onChange={setNumbers} />
            <Toggle label="!@#$" checked={symbols} onChange={setSymbols} />
            <Toggle
              label="Adashtiruvchilarsiz"
              checked={excludeAmbiguous}
              onChange={setExcludeAmbiguous}
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-sm text-slate-300">
              <span>Soni:</span>
              <input
                type="number"
                min={1}
                max={20}
                value={count}
                onChange={(e) => setCount(Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
                className="w-20 rounded-lg border border-white/10 bg-slate-950/60 px-3 py-1.5 text-sm text-slate-100 focus:border-brand-500 focus:outline-none"
              />
            </label>

            {strength && (
              <span
                className={`rounded-md border px-2 py-0.5 text-xs font-semibold ${STRENGTH_COLOR[strength]}`}
              >
                {STRENGTH_LABEL[strength]}
              </span>
            )}

            <StatusIndicator status={status} />

            <button
              type="button"
              onClick={regenerate}
              className="ml-auto rounded-lg bg-gradient-to-r from-indigo-500 to-violet-500 px-4 py-1.5 text-sm font-medium text-white shadow-md transition hover:from-indigo-400 hover:to-violet-400"
            >
              ↻ Yangidan
            </button>
          </div>
        </div>

        {/* Parollar ro'yxati */}
        {passwords.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-2"
          >
            {passwords.map((p, idx) => {
              const masked = hidden.has(idx) ? '•'.repeat(p.length) : p
              return (
                <div
                  key={idx}
                  className="flex flex-wrap items-center gap-3 rounded-xl border border-white/10 bg-slate-950/60 px-4 py-2.5 backdrop-blur-md"
                >
                  <span className="w-8 text-right font-mono text-xs text-slate-500">
                    {idx + 1}.
                  </span>
                  <code className="flex-1 break-all font-mono text-sm text-slate-200">
                    {masked}
                  </code>
                  <button
                    type="button"
                    onClick={() => toggleHide(idx)}
                    className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-slate-200 transition hover:bg-white/10"
                  >
                    {hidden.has(idx) ? '👁 Ko\'rsat' : '🙈 Yashir'}
                  </button>
                  <button
                    type="button"
                    onClick={() => copyOne(idx, p)}
                    className="rounded-lg border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-200 transition hover:bg-white/10"
                  >
                    {copiedIdx === idx ? '✓' : 'Nusxa'}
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

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-200 transition hover:bg-white/10">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 rounded border-white/20 bg-slate-900 text-brand-500 focus:ring-brand-500 focus:ring-offset-0"
      />
      <span className="font-mono">{label}</span>
    </label>
  )
}

function StatusIndicator({ status }: { status: Status }) {
  if (status === 'idle') return null
  if (status === 'loading') {
    return (
      <span className="flex items-center gap-1.5 text-xs text-slate-400">
        <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-slate-400" />
        Generatsiya…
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

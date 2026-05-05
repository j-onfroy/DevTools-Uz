import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import ToolLayout from '../components/ToolLayout'
import { ApiError, apiPost } from '../lib/api'
import { useDebounce } from '../hooks/useDebounce'

// Backend DTO'lariga mos tiplar
type UrlRequest = { text: string }
type UrlResponse = {
  valid: boolean
  result: string | null
  error: string | null
}

type Mode = 'encode' | 'decode'
type AutoStatus = 'idle' | 'loading' | 'success' | 'error'

const SAMPLE = 'https://example.com/qidiruv?q=salom dunyo&page=1'

export default function UrlEncoderPage() {
  const [input, setInput] = useState<string>(SAMPLE)
  const [output, setOutput] = useState<string>('')
  const [mode, setMode] = useState<Mode>('encode')
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<AutoStatus>('idle')
  const [copied, setCopied] = useState(false)

  const debouncedInput = useDebounce(input, 300)

  // Avto-rejim: input/mode o'zgarganda debounce'dan so'ng so'rov yuboriladi
  useEffect(() => {
    if (!debouncedInput.trim()) {
      setOutput('')
      setError(null)
      setStatus('idle')
      return
    }

    let cancelled = false
    setStatus('loading')

    apiPost<UrlRequest, UrlResponse>(`/api/tools/url/${mode}`, { text: debouncedInput })
      .then((res) => {
        if (cancelled) return
        if (res.valid) {
          setOutput(res.result ?? '')
          setError(null)
          setStatus('success')
          window.setTimeout(() => {
            if (!cancelled) setStatus('idle')
          }, 1000)
        } else {
          setOutput('')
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
        setOutput('')
        setError(message)
        setStatus('error')
      })

    return () => {
      cancelled = true
    }
  }, [debouncedInput, mode])

  function clearAll() {
    setInput('')
    setOutput('')
    setError(null)
    setStatus('idle')
  }

  function swap() {
    if (!output) return
    setInput(output)
    setOutput('')
    setMode((m) => (m === 'encode' ? 'decode' : 'encode'))
    setError(null)
  }

  async function copyOutput() {
    if (!output) return
    try {
      await navigator.clipboard.writeText(output)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      // Clipboard API mavjud bo'lmasa, jim turamiz
    }
  }

  return (
    <ToolLayout
      title="URL Encoder / Decoder"
      description="URL ichidagi maxsus belgilarni kodlash va orqaga qaytarish."
      whatIsIt={
        <>
          <p>
            <strong>URL encoding</strong> (yoki <em>percent-encoding</em>) — URL'da maxsus
            belgilarni <code>%XX</code> formatiga o'girish jarayoni. Masalan, bo'sh joy{' '}
            <code>%20</code> ga, <code>&amp;</code> esa <code>%26</code> ga aylanadi.
          </p>
          <p>
            Bu kerak, chunki URL'da faqat ASCII harflar, raqamlar va bir nechta maxsus belgi
            ruxsat etilgan. Cyrillic harflar yoki bo'sh joy bo'lsa — ular kodlanmasa, brauzer
            URL'ni noto'g'ri tushunadi.
          </p>
        </>
      }
      whenToUse={
        <ol className="list-inside list-decimal space-y-1.5">
          <li>
            <strong>Query parametrlar</strong> — <code>?q=salom dunyo</code> kabi
            qiymatlarni xavfsiz uzatish
          </li>
          <li>
            <strong>Redirect URL</strong> — boshqa sayt URL'ini parametrga qo'yganda kodlash
            kerak
          </li>
          <li>
            <strong>Search parametrlari</strong> — qidiruv so'zlarini API'ga jo'natish
          </li>
          <li>
            <strong>OAuth callback</strong> — <code>redirect_uri</code> qiymati URL-encoded
            bo'ladi
          </li>
          <li>
            <strong>Log fayldan URL'ni o'qish</strong> — kodlangan URL'ni odam tushunadigan
            ko'rinishga keltirish
          </li>
        </ol>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <SegmentedControl
            value={mode}
            onChange={setMode}
            options={[
              { value: 'encode', label: 'Encode' },
              { value: 'decode', label: 'Decode' },
            ]}
          />

          <StatusIndicator status={status} />

          <div className="ml-auto flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={swap}
              disabled={!output}
              className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-slate-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
            >
              ↑↓ Almashtirish
            </button>
            <button
              type="button"
              onClick={clearAll}
              className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-slate-200 transition hover:bg-white/10"
            >
              Tozalash
            </button>
            <button
              type="button"
              onClick={copyOutput}
              disabled={!output}
              className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-slate-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {copied ? '✓ Nusxalandi' : 'Nusxalash'}
            </button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <TextPanel label={mode === 'encode' ? 'Kirish — URL/matn' : 'Kirish — encoded URL'}>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              spellCheck={false}
              className="h-[420px] w-full resize-none bg-transparent p-4 font-mono text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
              placeholder={
                mode === 'encode' ? 'URL yoki matn kiriting...' : 'Encoded URL kiriting...'
              }
            />
          </TextPanel>
          <TextPanel label={mode === 'encode' ? 'Natija — encoded' : 'Natija — decoded'}>
            <textarea
              value={output}
              readOnly
              spellCheck={false}
              className="h-[420px] w-full resize-none bg-transparent p-4 font-mono text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
              placeholder="Natija shu yerda paydo bo'ladi..."
            />
          </TextPanel>
        </div>

        {status === 'error' && error && <ErrorBanner message={error} />}
      </div>
    </ToolLayout>
  )
}

function SegmentedControl<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T
  onChange: (v: T) => void
  options: { value: T; label: string }[]
}) {
  return (
    <div className="inline-flex rounded-lg border border-white/10 bg-white/5 p-1">
      {options.map((opt) => {
        const active = opt.value === value
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={
              'rounded-md px-3 py-1.5 text-sm font-medium transition ' +
              (active
                ? 'bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200')
            }
          >
            {opt.label}
          </button>
        )
      })}
    </div>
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

function TextPanel({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-slate-950/60 backdrop-blur-md">
      <div className="border-b border-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
        {label}
      </div>
      <div className="bg-[#1e1e1e]">{children}</div>
    </div>
  )
}

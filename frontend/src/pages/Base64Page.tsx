import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import ToolLayout from '../components/ToolLayout'
import { ApiError, apiPost } from '../lib/api'
import { useDebounce } from '../hooks/useDebounce'

// Backend DTO'lariga mos tiplar
type Base64Request = { text: string }
type Base64Response = {
  valid: boolean
  result: string | null
  error: string | null
}

type Mode = 'encode' | 'decode'
type AutoStatus = 'idle' | 'loading' | 'success' | 'error'

const SAMPLE = 'Salom dunyo!'

export default function Base64Page() {
  const [input, setInput] = useState<string>(SAMPLE)
  const [output, setOutput] = useState<string>('')
  const [mode, setMode] = useState<Mode>('encode')
  const [urlSafe, setUrlSafe] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<AutoStatus>('idle')
  const [copied, setCopied] = useState(false)

  const debouncedInput = useDebounce(input, 300)

  // Avto-rejim: input/mode/urlSafe o'zgarsa, debounce'dan so'ng so'rov yuboriladi
  useEffect(() => {
    if (!debouncedInput.trim()) {
      setOutput('')
      setError(null)
      setStatus('idle')
      return
    }

    let cancelled = false
    setStatus('loading')

    const action: string =
      mode === 'encode' ? (urlSafe ? 'encode-url' : 'encode') : urlSafe ? 'decode-url' : 'decode'

    apiPost<Base64Request, Base64Response>(`/api/tools/base64/${action}`, {
      text: debouncedInput,
    })
      .then((res) => {
        if (cancelled) return
        if (res.valid) {
          setOutput(res.result ?? '')
          setError(null)
          setStatus('success')
          // 1 soniyadan keyin success belgisini olib tashlaymiz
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
  }, [debouncedInput, mode, urlSafe])

  function clearAll() {
    setInput('')
    setOutput('')
    setError(null)
    setStatus('idle')
  }

  // Output → input ga ko'chirish va mode'ni teskariga aylantirish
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
      title="Base64 Encoder / Decoder"
      description="Matn yoki ma'lumotni Base64 formatiga o'giring va orqaga qaytaring. URL-safe variant ham bor."
      whatIsIt={
        <>
          <p>
            <strong>Base64</strong> — binary ma'lumotlarni faqat 64 ta ASCII belgi bilan
            ifodalash usuli (A-Z, a-z, 0-9, +, /). Maqsadi — matn-only kanallar (email, URL,
            JSON) orqali rasm yoki boshqa baytlarni xavfsiz uzatish.
          </p>
          <p>
            <strong>URL-safe Base64</strong> esa <code>+</code> va <code>/</code> belgilarini{' '}
            <code>-</code> va <code>_</code> bilan almashtiradi, padding (<code>=</code>)
            olib tashlanadi — natijada URL'ga to'g'ridan-to'g'ri qo'yish mumkin.
          </p>
        </>
      }
      whenToUse={
        <ol className="list-inside list-decimal space-y-1.5">
          <li>
            <strong>JWT token</strong> — header va payload Base64URL formatida bo'ladi
          </li>
          <li>
            <strong>HTTP Basic Auth</strong> — <code>Authorization: Basic
            base64(user:pass)</code>
          </li>
          <li>
            <strong>Email attachment</strong> — MIME standartlari Base64'ni ishlatadi
          </li>
          <li>
            <strong>Data URL</strong> — rasmni HTML/CSS ichiga
            <code>data:image/png;base64,...</code> sifatida joylash
          </li>
          <li>
            <strong>API integratsiya</strong> — fayl yuborishda ko'pincha Base64 ishlatiladi
          </li>
        </ol>
      }
    >
      <div className="space-y-4">
        {/* Boshqaruv paneli — mode tanlash + url-safe + status + tugmalar */}
        <div className="flex flex-wrap items-center gap-3">
          <SegmentedControl
            value={mode}
            onChange={setMode}
            options={[
              { value: 'encode', label: 'Encode' },
              { value: 'decode', label: 'Decode' },
            ]}
          />

          <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-300">
            <input
              type="checkbox"
              checked={urlSafe}
              onChange={(e) => setUrlSafe(e.target.checked)}
              className="h-4 w-4 rounded border-white/20 bg-slate-900 text-brand-500 focus:ring-brand-500 focus:ring-offset-0"
            />
            URL-safe
          </label>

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

        {/* Ikki ustunli textarea — mobile'da ustma-ust */}
        <div className="grid gap-4 md:grid-cols-2">
          <TextPanel label={mode === 'encode' ? 'Kirish — matn' : 'Kirish — Base64'}>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              spellCheck={false}
              className="h-[420px] w-full resize-none bg-transparent p-4 font-mono text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
              placeholder={
                mode === 'encode'
                  ? 'Kodlash uchun matn kiriting...'
                  : 'Dekod qilish uchun Base64 kiriting...'
              }
            />
          </TextPanel>
          <TextPanel label={mode === 'encode' ? 'Natija — Base64' : 'Natija — matn'}>
            <textarea
              value={output}
              readOnly
              spellCheck={false}
              className="h-[420px] w-full resize-none bg-transparent p-4 font-mono text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
              placeholder="Natija shu yerda paydo bo'ladi..."
            />
          </TextPanel>
        </div>

        {/* Xato xabari — input bo'sh emas, ammo natija olinmadi */}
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
  if (status === 'idle') {
    return null
  }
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
  return (
    <span className="flex items-center gap-1.5 text-xs text-red-400">
      ✗ Xato
    </span>
  )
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

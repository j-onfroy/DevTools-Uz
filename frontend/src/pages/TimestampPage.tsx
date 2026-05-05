import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import ToolLayout from '../components/ToolLayout'
import { ApiError, apiPost } from '../lib/api'
import { useDebounce } from '../hooks/useDebounce'

// Backend DTO'lariga mos tiplar
type TimestampRequest = { value: string; mode: 'auto' | 'toUnix' | 'toHuman' }
type TimestampResponse = {
  valid: boolean
  unix: number
  unixMillis: number
  iso: string
  utc: string
  local: string
  tashkent: string
  relative: string
  dayOfWeek: string
  error: string | null
}

type Status = 'idle' | 'loading' | 'success' | 'error'

export default function TimestampPage() {
  const [input, setInput] = useState<string>('')
  const [data, setData] = useState<TimestampResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<Status>('idle')
  const [now, setNow] = useState<Date>(() => new Date())
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  const debouncedInput = useDebounce(input, 300)

  // Real-time soat — har soniya yangilanadi
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(id)
  }, [])

  // Input o'zgarsa server'ga yuboramiz; bo'sh bo'lsa hozirgi vaqt
  useEffect(() => {
    let cancelled = false
    setStatus('loading')

    apiPost<TimestampRequest, TimestampResponse>('/api/tools/timestamp/convert', {
      value: debouncedInput,
      mode: 'auto',
    })
      .then((res) => {
        if (cancelled) return
        if (res.valid) {
          setData(res)
          setError(null)
          setStatus('success')
          window.setTimeout(() => {
            if (!cancelled) setStatus('idle')
          }, 800)
        } else {
          setData(null)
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
        setData(null)
        setError(message)
        setStatus('error')
      })

    return () => {
      cancelled = true
    }
  }, [debouncedInput])

  function useNow() {
    setInput(String(Math.floor(Date.now() / 1000)))
  }

  async function copy(key: string, value: string) {
    try {
      await navigator.clipboard.writeText(value)
      setCopiedKey(key)
      window.setTimeout(() => setCopiedKey(null), 1500)
    } catch {
      // jim turamiz
    }
  }

  const liveUnix = Math.floor(now.getTime() / 1000)
  const liveMillis = now.getTime()
  const liveIso = now.toISOString()

  return (
    <ToolLayout
      title="Timestamp Converter"
      description="Unix epoch (sec/ms) ↔ ISO 8601 ↔ Toshkent vaqti."
      whatIsIt={
        <>
          <p>
            <strong>Unix timestamp</strong> — 1970-yil 1-yanvar 00:00:00 UTC dan beri o'tgan
            soniyalar (yoki millisekundlar) soni. POSIX standartining bir qismi.
          </p>
          <p>
            <strong>ISO 8601</strong> — sana va vaqt uchun xalqaro standart:{' '}
            <code>2026-05-01T07:30:00Z</code>. Z — UTC, yoki <code>+05:00</code> kabi offset
            ko'rsatiladi.
          </p>
        </>
      }
      whenToUse={
        <ol className="list-inside list-decimal space-y-1.5">
          <li>
            <strong>Database</strong> — <code>created_at</code>, <code>updated_at</code> ustunlari
          </li>
          <li>
            <strong>Log fayllar</strong> — har bir hodisa vaqti
          </li>
          <li>
            <strong>JWT exp claim</strong> — token muddati (Unix sec)
          </li>
          <li>
            <strong>Cache TTL</strong> — kalit qachon eskirishi
          </li>
          <li>
            <strong>Rate limiting</strong> — so'rov vaqti oynalari
          </li>
          <li>
            <strong>Scheduled tasks</strong> — qachon ishga tushirilishi kerakligi
          </li>
        </ol>
      }
    >
      <div className="space-y-4">
        {/* Input + hozirgi vaqt tugmasi */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md">
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              spellCheck={false}
              placeholder="Unix sec/ms yoki ISO sana (bo'sh = hozirgi vaqt)"
              className="min-w-[280px] flex-1 rounded-lg border border-white/10 bg-slate-950/60 px-3 py-2 font-mono text-sm text-slate-100 placeholder:text-slate-500 focus:border-brand-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={useNow}
              className="rounded-lg bg-gradient-to-r from-indigo-500 to-violet-500 px-4 py-2 text-sm font-medium text-white shadow-md transition hover:from-indigo-400 hover:to-violet-400"
            >
              Hozirgi vaqt
            </button>
            <StatusIndicator status={status} />
          </div>

          {/* Live clock */}
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
            <LiveTile label="Unix (sec)" value={String(liveUnix)} />
            <LiveTile label="Unix (ms)" value={String(liveMillis)} />
            <LiveTile label="ISO" value={liveIso} />
          </div>
        </div>

        {/* Natija jadvali */}
        {data && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="overflow-hidden rounded-2xl border border-white/10 bg-slate-950/60 backdrop-blur-md"
          >
            <table className="w-full text-sm">
              <tbody className="divide-y divide-white/5">
                <Row
                  label="Unix (sec)"
                  value={String(data.unix)}
                  copyKey="unix"
                  copiedKey={copiedKey}
                  onCopy={copy}
                />
                <Row
                  label="Unix (ms)"
                  value={String(data.unixMillis)}
                  copyKey="ms"
                  copiedKey={copiedKey}
                  onCopy={copy}
                />
                <Row
                  label="ISO 8601"
                  value={data.iso}
                  copyKey="iso"
                  copiedKey={copiedKey}
                  onCopy={copy}
                />
                <Row
                  label="UTC"
                  value={data.utc}
                  copyKey="utc"
                  copiedKey={copiedKey}
                  onCopy={copy}
                />
                <Row
                  label="Toshkent"
                  value={data.tashkent}
                  copyKey="tashkent"
                  copiedKey={copiedKey}
                  onCopy={copy}
                />
                <Row
                  label="Hafta kuni"
                  value={data.dayOfWeek}
                  copyKey="dow"
                  copiedKey={copiedKey}
                  onCopy={copy}
                  noCopy
                />
                <Row
                  label="Nisbiy"
                  value={data.relative}
                  copyKey="rel"
                  copiedKey={copiedKey}
                  onCopy={copy}
                  noCopy
                />
              </tbody>
            </table>
          </motion.div>
        )}

        {status === 'error' && error && <ErrorBanner message={error} />}
      </div>
    </ToolLayout>
  )
}

function LiveTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-white/5 bg-slate-950/40 px-3 py-2">
      <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
        {label}
      </div>
      <div className="font-mono text-sm text-slate-200">{value}</div>
    </div>
  )
}

function Row({
  label,
  value,
  copyKey,
  copiedKey,
  onCopy,
  noCopy,
}: {
  label: string
  value: string
  copyKey: string
  copiedKey: string | null
  onCopy: (key: string, value: string) => void
  noCopy?: boolean
}) {
  return (
    <tr>
      <td className="w-32 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
        {label}
      </td>
      <td className="px-4 py-2.5 font-mono text-sm text-slate-200">{value}</td>
      <td className="w-24 px-4 py-2.5 text-right">
        {noCopy ? null : (
          <button
            type="button"
            onClick={() => onCopy(copyKey, value)}
            className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-slate-200 transition hover:bg-white/10"
          >
            {copiedKey === copyKey ? '✓' : 'Nusxa'}
          </button>
        )}
      </td>
    </tr>
  )
}

function StatusIndicator({ status }: { status: Status }) {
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

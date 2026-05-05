import { useState } from 'react'
import { motion } from 'framer-motion'
import ToolLayout from '../components/ToolLayout'
import { ApiError, apiPost } from '../lib/api'

// Backend DTO'lariga mos tiplar
type UuidRequest = {
  count: number
  version: 'v4' | 'v1' | 'nil'
  uppercase: boolean
  hyphens: boolean
}
type UuidResponse = {
  valid: boolean
  uuids: string[]
  error: string | null
}

type Version = 'v4' | 'v1' | 'nil'
type Status = 'idle' | 'loading' | 'success' | 'error'

export default function UuidGeneratorPage() {
  const [count, setCount] = useState<number>(5)
  const [version, setVersion] = useState<Version>('v4')
  const [uppercase, setUppercase] = useState<boolean>(false)
  const [hyphens, setHyphens] = useState<boolean>(true)
  const [uuids, setUuids] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<Status>('idle')
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null)
  const [copiedAll, setCopiedAll] = useState(false)

  async function generate() {
    setStatus('loading')
    try {
      const res = await apiPost<UuidRequest, UuidResponse>(
        '/api/tools/uuid/generate',
        { count, version, uppercase, hyphens },
      )
      if (res.valid) {
        setUuids(res.uuids)
        setError(null)
        setStatus('success')
        window.setTimeout(() => setStatus('idle'), 1000)
      } else {
        setUuids([])
        setError(res.error ?? "Noma'lum xato")
        setStatus('error')
      }
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Server bilan bog'lanib bo'lmadi"
      setUuids([])
      setError(message)
      setStatus('error')
    }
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

  async function copyAll() {
    if (uuids.length === 0) return
    try {
      await navigator.clipboard.writeText(uuids.join('\n'))
      setCopiedAll(true)
      window.setTimeout(() => setCopiedAll(false), 1500)
    } catch {
      // jim turamiz
    }
  }

  return (
    <ToolLayout
      title="UUID / GUID Generator"
      description="v4 (random), v1 (vaqtga asoslangan) yoki nil UUID generatsiyasi."
      whatIsIt={
        <>
          <p>
            <strong>UUID</strong> (Universally Unique Identifier) — 128-bitli noyob identifikator.
            Format: 8-4-4-4-12 hex (jami 32 ta hex belgi + 4 ta tire).
          </p>
          <p>
            <strong>v4</strong> — to'liq tasodifiy (RFC 4122). <strong>v1</strong> — vaqt va MAC
            asosida — chiroyli tartiblashtirilgan, lekin yashirin ma'lumot oshkor qilishi mumkin.{' '}
            <strong>GUID</strong> — Microsoft'ning UUID nomi, bir xil narsa.{' '}
            <strong>nil</strong> — barcha bitlari nol bo'lgan maxsus qiymat.
          </p>
        </>
      }
      whenToUse={
        <ol className="list-inside list-decimal space-y-1.5">
          <li>
            <strong>Database primary key</strong> — ayniqsa distributed system'larda, auto-increment
            ID o'rniga
          </li>
          <li>
            <strong>Fayl nomi</strong> — yuklangan fayllarni nomi to'qnashmasin
          </li>
          <li>
            <strong>Session ID</strong> — login tokenlar va sessiyalar
          </li>
          <li>
            <strong>Tracking ID</strong> — mikroservis'lar orasida so'rov ID'si (correlation ID)
          </li>
          <li>
            <strong>Object key</strong> — S3, GCS va boshqa storage'larda
          </li>
        </ol>
      }
    >
      <div className="space-y-4">
        {/* Boshqaruv paneli */}
        <div className="space-y-3 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md">
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-sm text-slate-300">
              <span>Versiya:</span>
              <SegmentedControl
                value={version}
                onChange={setVersion}
                options={[
                  { value: 'v4', label: 'v4 (random)' },
                  { value: 'v1', label: 'v1 (time)' },
                  { value: 'nil', label: 'nil' },
                ]}
              />
            </label>

            <label className="flex items-center gap-2 text-sm text-slate-300">
              <span>Soni:</span>
              <input
                type="number"
                min={1}
                max={100}
                value={count}
                onChange={(e) => setCount(Math.max(1, Math.min(100, Number(e.target.value) || 1)))}
                className="w-20 rounded-lg border border-white/10 bg-slate-950/60 px-3 py-1.5 text-sm text-slate-100 focus:border-brand-500 focus:outline-none"
              />
            </label>

            <StatusIndicator status={status} />
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-300">
              <input
                type="checkbox"
                checked={uppercase}
                onChange={(e) => setUppercase(e.target.checked)}
                className="h-4 w-4 rounded border-white/20 bg-slate-900 text-brand-500 focus:ring-brand-500 focus:ring-offset-0"
              />
              UPPERCASE
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-300">
              <input
                type="checkbox"
                checked={hyphens}
                onChange={(e) => setHyphens(e.target.checked)}
                className="h-4 w-4 rounded border-white/20 bg-slate-900 text-brand-500 focus:ring-brand-500 focus:ring-offset-0"
              />
              Tirelar (-)
            </label>

            <div className="ml-auto flex gap-2">
              <button
                type="button"
                onClick={copyAll}
                disabled={uuids.length === 0}
                className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-slate-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {copiedAll ? '✓ Nusxalandi' : 'Hammasini nusxalash'}
              </button>
              <button
                type="button"
                onClick={generate}
                className="rounded-lg bg-gradient-to-r from-indigo-500 to-violet-500 px-4 py-1.5 text-sm font-medium text-white shadow-md transition hover:from-indigo-400 hover:to-violet-400"
              >
                Generatsiya
              </button>
            </div>
          </div>

          {/* Format misoli */}
          <div className="rounded-lg border border-white/5 bg-slate-950/40 px-3 py-2 font-mono text-xs text-slate-400">
            Misol: {formatExample(version, uppercase, hyphens)}
          </div>
        </div>

        {/* Natijalar */}
        {uuids.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-2"
          >
            {uuids.map((uuid, idx) => (
              <div
                key={idx}
                className="flex flex-wrap items-center gap-3 rounded-xl border border-white/10 bg-slate-950/60 px-4 py-2.5 backdrop-blur-md"
              >
                <span className="w-8 text-right font-mono text-xs text-slate-500">
                  {idx + 1}.
                </span>
                <code className="flex-1 break-all font-mono text-sm text-slate-200">
                  {uuid}
                </code>
                <button
                  type="button"
                  onClick={() => copyOne(idx, uuid)}
                  className="rounded-lg border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-200 transition hover:bg-white/10"
                >
                  {copiedIdx === idx ? '✓' : 'Nusxa'}
                </button>
              </div>
            ))}
          </motion.div>
        )}

        {status === 'error' && error && <ErrorBanner message={error} />}
      </div>
    </ToolLayout>
  )
}

// Tanlangan opsiyalar bo'yicha format misolini qaytaradi (faqat ko'rsatish uchun)
function formatExample(version: Version, uppercase: boolean, hyphens: boolean): string {
  const base =
    version === 'nil'
      ? '00000000-0000-0000-0000-000000000000'
      : version === 'v1'
        ? 'a8098c1a-f86e-11da-bd1a-00112444be1e'
        : 'f47ac10b-58cc-4372-a567-0e02b2c3d479'
  const noHyphens = hyphens ? base : base.replace(/-/g, '')
  return uppercase ? noHyphens.toUpperCase() : noHyphens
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
              'rounded-md px-3 py-1 text-xs font-medium transition ' +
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

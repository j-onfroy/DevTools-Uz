import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import ToolLayout from '../components/ToolLayout'
import { ApiError, apiPost } from '../lib/api'

// Backend DTO'lariga mos tiplar
type LoremType = 'paragraphs' | 'sentences' | 'words'
type LoremLanguage = 'lorem' | 'uzbek' | 'mixed'
type LoremRequest = {
  type: LoremType
  count: number
  language: LoremLanguage
  startWithLorem: boolean
}
type LoremResponse = {
  valid: boolean
  text: string
  characterCount: number
  wordCount: number
  paragraphCount: number
  error: string | null
}

type Status = 'idle' | 'loading' | 'success' | 'error'

const TYPE_OPTIONS: { value: LoremType; label: string; icon: string }[] = [
  { value: 'paragraphs', label: 'Paragraflar', icon: '📝' },
  { value: 'sentences', label: 'Jumlalar', icon: '📃' },
  { value: 'words', label: "So'zlar", icon: '🔤' },
]

const LANGUAGE_OPTIONS: { value: LoremLanguage; label: string; icon: string }[] = [
  { value: 'lorem', label: 'Lorem', icon: '🌍' },
  { value: 'uzbek', label: "O'zbekcha", icon: '🇺🇿' },
  { value: 'mixed', label: 'Aralash', icon: '🎨' },
]

export default function LoremPage() {
  const [type, setType] = useState<LoremType>('paragraphs')
  const [count, setCount] = useState<number>(3)
  const [language, setLanguage] = useState<LoremLanguage>('lorem')
  const [startWithLorem, setStartWithLorem] = useState<boolean>(true)
  const [seed, setSeed] = useState<number>(0) // "Yangi" tugmasini bosganda ortadi
  const [data, setData] = useState<LoremResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<Status>('idle')
  const [copiedKind, setCopiedKind] = useState<string | null>(null)

  // Sozlamalar yoki seed o'zgarsa qayta generatsiya qilamiz
  useEffect(() => {
    let cancelled = false
    setStatus('loading')

    apiPost<LoremRequest, LoremResponse>('/api/tools/lorem/generate', {
      type,
      count,
      language,
      startWithLorem,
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
  }, [type, count, language, startWithLorem, seed])

  async function copy(kind: string, value: string) {
    try {
      await navigator.clipboard.writeText(value)
      setCopiedKind(kind)
      window.setTimeout(() => setCopiedKind(null), 1500)
    } catch {
      // jim turamiz
    }
  }

  function copyAsHtml() {
    if (!data) return
    const html = data.text
      .split(/\n\s*\n/)
      .filter((p) => p.trim())
      .map((p) => `<p>${escapeHtml(p.trim())}</p>`)
      .join('\n')
    copy('html', html)
  }

  function copyAsMarkdown() {
    if (!data) return
    // Markdown'da paragraf'lar bo'sh qator bilan ajratiladi — backend allaqachon \n\n bilan beradi
    copy('md', data.text)
  }

  return (
    <ToolLayout
      title="Lorem Ipsum Generator"
      description="Dummy text generatsiyasi — paragraf, jumla yoki so'z (lotincha, o'zbekcha, aralash)."
      whatIsIt={
        <>
          <p>
            <strong>Lorem Ipsum</strong> — typography'da 1500-yillardan beri ishlatilayotgan
            dummy text. Asl Lotin matnidan kelib chiqqan bo'lsa-da, mazmunsiz. Asosiy maqsad —
            dizayn jarayonida real matn bo'lmaganda joy egallash, shrift va layout'ni sinab
            ko'rish.
          </p>
          <p>
            Bu tool 3 xil corpus bilan ishlaydi: klassik <strong>Lorem ipsum</strong>,
            mahalliy loyihalar uchun <strong>O'zbekcha</strong> "lorem", yoki ikkalasi{' '}
            <strong>aralash</strong> rejimda.
          </p>
        </>
      }
      whenToUse={
        <ol className="list-inside list-decimal space-y-1.5">
          <li>
            <strong>Web va mobile dizayn</strong> — Figma, Sketch, Adobe XD'da
          </li>
          <li>
            <strong>Prototype'lar</strong> — real matn yo'q paytda
          </li>
          <li>
            <strong>CMS test ma'lumotlari</strong> — blog post'lar, news article'lar
          </li>
          <li>
            <strong>Email template'lar</strong> — preview uchun
          </li>
          <li>
            <strong>Presentation slide'lar</strong> — placeholder matn
          </li>
          <li>
            <strong>Kitob va gazeta layout</strong> — typography ishlari
          </li>
          <li>
            <strong>O'zbekcha versiya</strong> — mahalliy loyihalar uchun realroq ko'rinish
          </li>
        </ol>
      }
    >
      <div className="space-y-4">
        {/* Sozlamalar paneli */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md">
          {/* Type tanlovi */}
          <div className="mb-4">
            <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Tur
            </div>
            <div className="grid grid-cols-3 gap-2">
              {TYPE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setType(opt.value)}
                  className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm transition ${
                    type === opt.value
                      ? 'border-brand-500/50 bg-brand-500/20 text-brand-100'
                      : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <span className="text-base">{opt.icon}</span>
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Til tanlovi */}
          <div className="mb-4">
            <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Til
            </div>
            <div className="grid grid-cols-3 gap-2">
              {LANGUAGE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setLanguage(opt.value)}
                  className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm transition ${
                    language === opt.value
                      ? 'border-violet-500/50 bg-violet-500/20 text-violet-100'
                      : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <span className="text-base">{opt.icon}</span>
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Count + qo'shimcha */}
          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2 text-sm text-slate-300">
              <span>Soni:</span>
              <input
                type="number"
                min={1}
                max={100}
                value={count}
                onChange={(e) =>
                  setCount(Math.max(1, Math.min(100, Number(e.target.value) || 1)))
                }
                className="w-24 rounded-lg border border-white/10 bg-slate-950/60 px-3 py-1.5 text-sm text-slate-100 focus:border-brand-500 focus:outline-none"
              />
            </label>

            {type === 'paragraphs' && (
              <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-300">
                <input
                  type="checkbox"
                  checked={startWithLorem}
                  onChange={(e) => setStartWithLorem(e.target.checked)}
                  className="h-4 w-4 rounded border-white/20 bg-slate-900 text-brand-500 focus:ring-brand-500 focus:ring-offset-0"
                />
                <span>Klassik boshlanish</span>
              </label>
            )}

            <StatusIndicator status={status} />

            <button
              type="button"
              onClick={() => setSeed((s) => s + 1)}
              className="ml-auto rounded-lg bg-gradient-to-r from-indigo-500 to-violet-500 px-4 py-1.5 text-sm font-medium text-white shadow-md transition hover:from-indigo-400 hover:to-violet-400"
            >
              ↻ Yangi
            </button>
          </div>
        </div>

        {/* Output */}
        {data && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="overflow-hidden rounded-2xl border border-white/10 bg-slate-950/60 backdrop-blur-md"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 px-4 py-3">
              <div className="text-xs text-slate-400">
                📊 <span className="font-mono text-slate-300">{data.characterCount}</span> belgi ·{' '}
                <span className="font-mono text-slate-300">{data.wordCount}</span> so'z ·{' '}
                <span className="font-mono text-slate-300">{data.paragraphCount}</span> paragraf
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => copy('text', data.text)}
                  className="rounded-lg border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-200 transition hover:bg-white/10"
                >
                  {copiedKind === 'text' ? '✓ Nusxalandi' : 'Nusxalash'}
                </button>
                <button
                  type="button"
                  onClick={copyAsHtml}
                  className="rounded-lg border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-200 transition hover:bg-white/10"
                >
                  {copiedKind === 'html' ? '✓ HTML' : 'HTML'}
                </button>
                <button
                  type="button"
                  onClick={copyAsMarkdown}
                  className="rounded-lg border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-200 transition hover:bg-white/10"
                >
                  {copiedKind === 'md' ? '✓ Markdown' : 'Markdown'}
                </button>
              </div>
            </div>
            <textarea
              value={data.text}
              readOnly
              rows={Math.min(20, Math.max(8, data.text.split('\n').length + 2))}
              className="w-full resize-y bg-transparent px-4 py-3 font-mono text-sm leading-relaxed text-slate-200 focus:outline-none"
            />
          </motion.div>
        )}

        {status === 'error' && error && <ErrorBanner message={error} />}
      </div>
    </ToolLayout>
  )
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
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

import { useEffect, useState } from 'react'
import Editor from '@monaco-editor/react'
import { motion } from 'framer-motion'
import ToolLayout from '../components/ToolLayout'
import { ApiError, apiPost } from '../lib/api'
import { useDebounce } from '../hooks/useDebounce'

// Backend DTO'lariga mos tiplar
type JsonFormatRequest = { json: string; indent: number }
type JsonFormatResponse = {
  valid: boolean
  result: string | null
  error: string | null
  line: number | null
  column: number | null
}

type IndentValue = '2' | '4' | 'tab'
type Mode = 'format' | 'minify' | 'validate'
type AutoStatus = 'idle' | 'loading' | 'success' | 'error'

// Indent select qiymatini backend uchun raqamga o'giradi.
// Tab bo'lsa — Jackson \t ni qo'llab-quvvatlamaydi, shuning uchun 4 probel bilan o'rinbosar.
function indentToNumber(v: IndentValue): number {
  if (v === 'tab') return 4
  return Number(v)
}

const SAMPLE = `{
  "name": "Ali",
  "age": 25,
  "skills": ["java", "react", "sql"],
  "active": true
}`

export default function JsonFormatterPage() {
  const [input, setInput] = useState<string>(SAMPLE)
  const [output, setOutput] = useState<string>('')
  const [indent, setIndent] = useState<IndentValue>('2')
  const [mode, setMode] = useState<Mode>('format')
  const [error, setError] = useState<{ message: string; line?: number; column?: number } | null>(
    null
  )
  const [status, setStatus] = useState<AutoStatus>('idle')
  const [copied, setCopied] = useState(false)

  const debouncedInput = useDebounce(input, 300)

  // Avto-rejim: input/mode/indent o'zgarsa, debounce'dan so'ng so'rov yuboriladi
  useEffect(() => {
    if (!debouncedInput.trim()) {
      setOutput('')
      setError(null)
      setStatus('idle')
      return
    }

    let cancelled = false
    setStatus('loading')

    const body: JsonFormatRequest = { json: debouncedInput, indent: indentToNumber(indent) }

    apiPost<JsonFormatRequest, JsonFormatResponse>(`/api/tools/json/${mode}`, body)
      .then((res) => {
        if (cancelled) return
        if (res.valid) {
          // Tab tanlangan bo'lsa — natijadagi 4 probel'larni \t ga almashtiramiz
          if (mode === 'format' && indent === 'tab' && res.result) {
            setOutput(res.result.replace(/^( {4})+/gm, (m) => '\t'.repeat(m.length / 4)))
          } else {
            setOutput(res.result ?? '')
          }
          setError(null)
          setStatus('success')
          window.setTimeout(() => {
            if (!cancelled) setStatus('idle')
          }, 1000)
        } else {
          setOutput('')
          setError({
            message: res.error ?? 'Noma\'lum xato',
            line: res.line ?? undefined,
            column: res.column ?? undefined,
          })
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
        setError({ message })
        setStatus('error')
      })

    return () => {
      cancelled = true
    }
  }, [debouncedInput, mode, indent])

  function clearAll() {
    setInput('')
    setOutput('')
    setError(null)
    setStatus('idle')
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
      title="JSON Formatter"
      description="JSON ma'lumotlarini chiroyli format qiling, minify qiling yoki to'g'riligini tekshiring."
      whatIsIt={
        <>
          <p>
            <strong>JSON</strong> (JavaScript Object Notation) — ma'lumotlarni saqlash va
            uzatish uchun mashhur format. U inson ham, kompyuter ham o'qiy oladigan tarzda
            yozilgan.
          </p>
          <p>
            Web API'lar deyarli har doim JSON formatida ma'lumot uzatadi. <strong>Format</strong>{' '}
            qilish — JSON'ni chiroyli, o'qishga qulay holatga keltirish demakdir.{' '}
            <strong>Minify</strong> esa — bo'sh joylarni olib tashlab, faylni kichraytirishdir.
          </p>
        </>
      }
      whenToUse={
        <ol className="list-inside list-decimal space-y-1.5">
          <li>
            <strong>API javoblarini o'qish</strong> — backend'dan kelgan murakkab JSON'ni
            tushunish uchun
          </li>
          <li>
            <strong>Log fayllarni tahlil qilish</strong> — productionda chiqgan JSON log'larni
            o'qish
          </li>
          <li>
            <strong>Config fayllarni tahrirlash</strong> — package.json, tsconfig.json kabi
            fayllar
          </li>
          <li>
            <strong>Network tab'dan ko'chirilgan JSON'ni tekshirish</strong> — DevTools'dan
            olingan ma'lumotlar
          </li>
          <li>
            <strong>JSON validatsiya</strong> — yozayotgan kodingiz to'g'ri JSON ekanligini
            tekshirish
          </li>
        </ol>
      }
    >
      <div className="space-y-4">
        {/* Boshqaruv paneli */}
        <div className="flex flex-wrap items-center gap-3">
          <SegmentedControl
            value={mode}
            onChange={setMode}
            options={[
              { value: 'format', label: 'Format' },
              { value: 'minify', label: 'Minify' },
              { value: 'validate', label: 'Validate' },
            ]}
          />

          <label className="flex items-center gap-2 text-sm text-slate-300">
            Indent:
            <select
              value={indent}
              onChange={(e) => setIndent(e.target.value as IndentValue)}
              disabled={mode !== 'format'}
              className="rounded-lg border border-white/10 bg-slate-900/60 px-3 py-1.5 text-sm text-slate-100 focus:border-brand-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-40"
            >
              <option value="2">2 probel</option>
              <option value="4">4 probel</option>
              <option value="tab">Tab</option>
            </select>
          </label>

          <StatusIndicator status={status} />

          <div className="ml-auto flex flex-wrap items-center gap-2">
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

        {/* Ikki ustunli editor — mobile'da ustma-ust */}
        <div className="grid gap-4 md:grid-cols-2">
          <EditorPanel label="Kirish (input)">
            <Editor
              height="480px"
              defaultLanguage="json"
              theme="vs-dark"
              value={input}
              onChange={(v) => setInput(v ?? '')}
              options={{
                minimap: { enabled: false },
                fontSize: 13,
                wordWrap: 'on',
                scrollBeyondLastLine: false,
                automaticLayout: true,
              }}
            />
          </EditorPanel>
          <EditorPanel label="Natija (output)">
            <Editor
              height="480px"
              defaultLanguage="json"
              theme="vs-dark"
              value={output}
              options={{
                readOnly: true,
                minimap: { enabled: false },
                fontSize: 13,
                wordWrap: 'on',
                scrollBeyondLastLine: false,
                automaticLayout: true,
              }}
            />
          </EditorPanel>
        </div>

        {status === 'error' && error && <ErrorBanner error={error} />}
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

function ErrorBanner({
  error,
}: {
  error: { message: string; line?: number; column?: number }
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-300"
    >
      <span className="text-base">✗</span>
      <span>
        Xato: {error.message}
        {error.line != null && error.column != null && (
          <>
            {' '}
            (qator {error.line}, ustun {error.column})
          </>
        )}
      </span>
    </motion.div>
  )
}

function EditorPanel({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-slate-950/60 backdrop-blur-md">
      <div className="border-b border-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
        {label}
      </div>
      <div className="bg-[#1e1e1e]">{children}</div>
    </div>
  )
}

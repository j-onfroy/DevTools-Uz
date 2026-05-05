import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import ToolLayout from '../components/ToolLayout'
import { useDebounce } from '../hooks/useDebounce'

// Regex Tester — to'liq frontend, JavaScript RegExp engine'ini ishlatadi.
// Backend kerak emas: hamma operatsiya brauzerda real-time amalga oshadi.

type FlagKey = 'g' | 'i' | 'm' | 's' | 'u'

const FLAG_OPTIONS: { key: FlagKey; label: string; description: string }[] = [
  { key: 'g', label: 'g', description: 'Global — hammasini topish' },
  { key: 'i', label: 'i', description: 'Case-insensitive — katta-kichik farqsiz' },
  { key: 'm', label: 'm', description: 'Multiline — har qatorga alohida' },
  { key: 's', label: 's', description: 'Dotall — . belgisi \\n ham qamrab oladi' },
  { key: 'u', label: 'u', description: 'Unicode — to\'liq Unicode qo\'llab-quvvatlash' },
]

type MatchInfo = {
  fullMatch: string
  index: number
  endIndex: number
  line: number
  column: number
  groups: string[]
}

const DEMO_PATTERNS: { name: string; regex: string; example: string; flags: FlagKey[] }[] = [
  { name: 'Email', regex: '[\\w.+-]+@[\\w.-]+\\.\\w+', example: 'aloqa: ali@test.uz, info@devtools.uz', flags: ['g'] },
  { name: 'URL', regex: 'https?:\\/\\/[^\\s]+', example: 'Sayt: https://devtools.uz va http://example.com', flags: ['g'] },
  { name: "Telefon (O'zbekiston)", regex: '\\+998\\d{9}', example: 'Tel: +998901234567 yoki +998712345678', flags: ['g'] },
  { name: 'Sana (YYYY-MM-DD)', regex: '\\d{4}-\\d{2}-\\d{2}', example: 'Bugun: 2026-05-05, ertaga: 2026-05-06', flags: ['g'] },
  { name: 'IPv4', regex: '(\\d{1,3}\\.){3}\\d{1,3}', example: 'Server: 192.168.1.1, gateway: 10.0.0.1', flags: ['g'] },
  { name: 'UUID', regex: '[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}', example: 'id: a1b2c3d4-e5f6-7890-abcd-ef1234567890', flags: ['gi'] as unknown as FlagKey[] },
  { name: 'Faqat raqamlar', regex: '\\d+', example: 'Narxi 25000 so\'m, soni 12 dona', flags: ['g'] },
  { name: 'Kuchli parol', regex: '^(?=.*[A-Z])(?=.*\\d)(?=.*[!@#$]).{8,}$', example: 'Pass1!@#', flags: [] },
]

const SYNTAX_ROWS = [
  { sym: '.', desc: 'istalgan belgi (\\n dan tashqari)' },
  { sym: '\\d', desc: 'raqam (0-9)' },
  { sym: '\\w', desc: "so'z belgisi (A-Za-z0-9_)" },
  { sym: '\\s', desc: "bo'sh joy (probel, tab, \\n)" },
  { sym: '^', desc: 'satr boshi' },
  { sym: '$', desc: 'satr oxiri' },
  { sym: '*', desc: '0 yoki ko\'p marta' },
  { sym: '+', desc: '1 yoki ko\'p marta' },
  { sym: '?', desc: '0 yoki 1 marta (ixtiyoriy)' },
  { sym: '{n}', desc: 'aniq n marta' },
  { sym: '{n,m}', desc: 'n dan m gacha marta' },
  { sym: '[abc]', desc: "a, b yoki c'dan birini" },
  { sym: '[^abc]', desc: "a, b, c'dan tashqari" },
  { sym: '[a-z]', desc: 'oraliqdagi belgilar' },
  { sym: '(...)', desc: 'guruh (capture group)' },
  { sym: '(?:...)', desc: 'capture qilinmaydigan guruh' },
  { sym: '|', desc: "yoki (OR)" },
  { sym: '\\b', desc: "so'z chegarasi" },
]

export default function RegexTesterPage() {
  const [pattern, setPattern] = useState<string>('\\d+')
  const [text, setText] = useState<string>(
    'Toshkent — 2026-05-05\nNarxi: 25000 so\'m\nKontakt: ali@test.uz, +998901234567'
  )
  const [flags, setFlags] = useState<Set<FlagKey>>(new Set(['g']))

  const debouncedPattern = useDebounce(pattern, 200)
  const debouncedText = useDebounce(text, 200)

  function toggleFlag(f: FlagKey) {
    const next = new Set(flags)
    if (next.has(f)) next.delete(f)
    else next.add(f)
    setFlags(next)
  }

  // Pattern + text + flags har gal o'zgarsa — qayta hisoblaymiz.
  // try/catch — foydalanuvchi yozayotganda regex hali to'liq emas, crash qilmasin.
  const result = useMemo(() => {
    return computeMatches(debouncedPattern, debouncedText, flags)
  }, [debouncedPattern, debouncedText, flags])

  function applyDemo(p: { regex: string; example: string; flags: FlagKey[] }) {
    setPattern(p.regex)
    setText(p.example)
    // Demo flags — agar berilgan bo'lsa
    if (p.flags && p.flags.length > 0) {
      // Ba'zi demolarda flags array'i string ('gi') tarzida — bitta-bitta ajratamiz
      const next = new Set<FlagKey>()
      for (const f of p.flags) {
        for (const ch of f) {
          if ('gimsu'.includes(ch)) next.add(ch as FlagKey)
        }
      }
      setFlags(next)
    }
  }

  const flagsString = useMemo(() => Array.from(flags).join(''), [flags])

  return (
    <ToolLayout
      title="Regex Tester"
      description="Real-time regex sinash: JavaScript RegExp engine, brauzerda ishlaydi."
      whatIsIt={
        <>
          <p>
            <strong>Regular Expression (regex)</strong> — matnda murakkab pattern qidirish va
            o'zgartirish uchun maxsus til. Deyarli barcha programming tillarida bor (JavaScript,
            Java, Python, Go, va h.k.). Sintaksisi qiyin ko'rinsa-da, juda kuchli.
          </p>
          <p>
            Bu tool brauzeringizdagi <code>RegExp</code> engine'ni ishlatadi — ya'ni JavaScript
            sintaksisi bo'yicha ishlaydi. Java <code>Pattern</code> va Python <code>re</code> ham
            shunga juda yaqin, ammo ba'zi advanced feature'larda farq bor.
          </p>
        </>
      }
      whenToUse={
        <ol className="list-inside list-decimal space-y-1.5">
          <li>
            <strong>Validatsiya</strong> — email, telefon, parol, sana formati
          </li>
          <li>
            <strong>Log fayllar parsing</strong> — IP, vaqt, error level ajratish
          </li>
          <li>
            <strong>Search & Replace</strong> — IDE'da, sed/awk'da, tahririchda
          </li>
          <li>
            <strong>URL routing</strong> — Express, Spring, Laravel route pattern'lari
          </li>
          <li>
            <strong>Form input cheklash</strong> — faqat raqam, faqat harf, va h.k.
          </li>
          <li>
            <strong>Web scraping</strong> — HTML'dan ma'lumot ajratish
          </li>
          <li>
            <strong>Syntax highlighting</strong> — kod tahrirlovchilarda
          </li>
        </ol>
      }
    >
      <div className="space-y-4">
        {/* Pattern qatori */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md">
          <div className="mb-2 text-sm text-slate-300">Pattern</div>
          <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-slate-950/60 px-3 py-2 font-mono text-sm focus-within:border-brand-500">
            <span className="text-slate-500">/</span>
            <input
              type="text"
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              spellCheck={false}
              placeholder="masalan, \d+"
              className={`flex-1 bg-transparent text-slate-100 placeholder:text-slate-500 focus:outline-none ${
                result.error ? 'text-red-300' : ''
              }`}
            />
            <span className="text-slate-500">/{flagsString}</span>
          </div>

          {/* Flag toggle'lar */}
          <div className="mt-3 flex flex-wrap gap-2">
            {FLAG_OPTIONS.map((opt) => {
              const active = flags.has(opt.key)
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => toggleFlag(opt.key)}
                  title={opt.description}
                  className={`rounded-lg border px-3 py-1 font-mono text-sm transition ${
                    active
                      ? 'border-brand-500/50 bg-brand-500/20 text-brand-200'
                      : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {opt.label}
                </button>
              )
            })}
            <span className="ml-2 text-xs text-slate-500">
              {flags.size === 0 ? 'flag tanlanmagan' : 'flag yoqilgan'}
            </span>
          </div>

          {result.error && (
            <div className="mt-3 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
              <span className="font-semibold">Pattern xato:</span> {result.error}
            </div>
          )}
        </div>

        {/* Test text */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm text-slate-300">Test matni</span>
            <span
              className={`rounded-md border px-2 py-0.5 text-xs font-semibold ${
                result.error
                  ? 'border-red-500/30 bg-red-500/10 text-red-300'
                  : result.matches.length > 0
                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                    : 'border-white/10 bg-white/5 text-slate-400'
              }`}
            >
              {result.error
                ? '✗ Pattern xato'
                : result.matches.length > 0
                  ? `✓ ${result.matches.length} ta moslik`
                  : 'Mosliklar topilmadi'}
            </span>
          </div>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            spellCheck={false}
            rows={8}
            className="w-full resize-y rounded-lg border border-white/10 bg-slate-950/60 px-3 py-2 font-mono text-sm leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-brand-500 focus:outline-none"
          />
        </div>

        {/* Highlighted preview */}
        {!result.error && result.matches.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-white/10 bg-slate-950/60 backdrop-blur-md"
          >
            <div className="border-b border-white/5 px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Topilgan moslik'lar (highlighted)
            </div>
            <pre className="overflow-x-auto whitespace-pre-wrap break-words p-4 font-mono text-sm leading-relaxed text-slate-200">
              <HighlightedText text={text} matches={result.matches} />
            </pre>
          </motion.div>
        )}

        {/* Match details */}
        {!result.error && result.matches.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-2"
          >
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Tafsilotlar
            </div>
            <div className="space-y-2">
              {result.matches.slice(0, 50).map((m, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-white/10 bg-slate-950/40 px-4 py-2.5"
                >
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="text-xs text-slate-500">{idx + 1}.</span>
                    <code className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-sm text-emerald-200">
                      {m.fullMatch}
                    </code>
                    <span className="text-xs text-slate-500">
                      qator {m.line}, ustun {m.column} (offset {m.index}–{m.endIndex})
                    </span>
                  </div>
                  {m.groups.length > 0 && (
                    <div className="mt-1.5 space-y-0.5 pl-6">
                      {m.groups.map((g, gi) => (
                        <div key={gi} className="text-xs">
                          <span className="text-slate-500">Group {gi + 1}:</span>{' '}
                          <code className="rounded bg-violet-500/15 px-1 py-0.5 font-mono text-violet-200">
                            {g === undefined ? '—' : g}
                          </code>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              {result.matches.length > 50 && (
                <div className="text-xs text-slate-500">
                  Faqat dastlabki 50 ta ko'rsatildi (jami {result.matches.length} ta)
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* Cheat sheet — tayyor pattern'lar */}
        <details className="overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md">
          <summary className="cursor-pointer px-5 py-4 text-base font-medium text-slate-100 transition hover:bg-white/5">
            📚 Tayyor pattern'lar (sinash uchun bosing)
          </summary>
          <div className="grid grid-cols-1 gap-2 p-4 sm:grid-cols-2">
            {DEMO_PATTERNS.map((p) => (
              <button
                key={p.name}
                type="button"
                onClick={() => applyDemo(p)}
                className="rounded-xl border border-white/10 bg-slate-950/40 p-3 text-left transition hover:border-brand-500/40 hover:bg-slate-950/60"
              >
                <div className="text-sm font-semibold text-slate-200">{p.name}</div>
                <code className="mt-1 block break-all font-mono text-xs text-brand-300">
                  /{p.regex}/
                </code>
                <div className="mt-1 truncate font-mono text-[11px] text-slate-500">
                  {p.example}
                </div>
              </button>
            ))}
          </div>
        </details>

        {/* Syntax cheat sheet */}
        <details className="overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md">
          <summary className="cursor-pointer px-5 py-4 text-base font-medium text-slate-100 transition hover:bg-white/5">
            🔤 Sintaksis qo'llanma (eng kerakli belgilar)
          </summary>
          <div className="grid grid-cols-1 gap-x-6 gap-y-1 p-4 sm:grid-cols-2">
            {SYNTAX_ROWS.map((r) => (
              <div key={r.sym} className="flex items-baseline gap-3 py-1">
                <code className="min-w-[60px] rounded bg-white/5 px-1.5 py-0.5 font-mono text-xs text-brand-300">
                  {r.sym}
                </code>
                <span className="text-xs text-slate-300">{r.desc}</span>
              </div>
            ))}
          </div>
        </details>
      </div>
    </ToolLayout>
  )
}

// Pattern + text + flags ni qabul qilib, mosliklar va xato xabarini qaytaradi.
// Foydalanuvchi yozayotganda crash qilmaslik uchun try/catch.
function computeMatches(
  pattern: string,
  text: string,
  flags: Set<FlagKey>
): { matches: MatchInfo[]; error: string | null } {
  if (!pattern) return { matches: [], error: null }

  let regex: RegExp
  try {
    // 'g' flag bo'lmasa ham, hammasini topish uchun majburan qo'shamiz; lekin foydalanuvchi
    // tanloviga hurmat qilamiz: 'g' yo'q bo'lsa faqat birinchi moslikni topamiz.
    regex = new RegExp(pattern, Array.from(flags).join(''))
  } catch (e) {
    return { matches: [], error: e instanceof Error ? e.message : 'Yaroqsiz pattern' }
  }

  if (!text) return { matches: [], error: null }

  const matches: MatchInfo[] = []
  const isGlobal = flags.has('g')

  // Cheksiz tsikldan saqlanish: agar match bo'sh bo'lsa, lastIndex qo'lda surilishi kerak.
  let safetyCounter = 0
  const SAFETY_LIMIT = 10000

  if (isGlobal) {
    let m: RegExpExecArray | null
    while ((m = regex.exec(text)) !== null) {
      safetyCounter++
      if (safetyCounter > SAFETY_LIMIT) break
      matches.push(toMatchInfo(m, text))
      // Bo'sh match bo'lsa, lastIndex'ni qo'lda suramiz, aks holda cheksiz tsikl
      if (m.index === regex.lastIndex) regex.lastIndex++
    }
  } else {
    const m = regex.exec(text)
    if (m) matches.push(toMatchInfo(m, text))
  }

  return { matches, error: null }
}

function toMatchInfo(m: RegExpExecArray, text: string): MatchInfo {
  const fullMatch = m[0]
  const index = m.index
  const endIndex = index + fullMatch.length
  // line + column hisoblash — \n bo'yicha
  const before = text.slice(0, index)
  const lastNl = before.lastIndexOf('\n')
  const line = (before.match(/\n/g)?.length ?? 0) + 1
  const column = lastNl === -1 ? index + 1 : index - lastNl
  const groups = m.slice(1).map((g) => (g === undefined ? '' : g))
  return { fullMatch, index, endIndex, line, column, groups }
}

// Test matnida match qilgan qismlarni yashil rang bilan belgilaydi.
function HighlightedText({ text, matches }: { text: string; matches: MatchInfo[] }) {
  if (matches.length === 0) return <>{text}</>

  // Match'lar overlap bo'lmasligi kerak (RegExp'da odatda bunday bo'lmaydi, lekin xavfsizlik uchun)
  const sorted = [...matches].sort((a, b) => a.index - b.index)
  const parts: React.ReactNode[] = []
  let cursor = 0

  sorted.forEach((m, i) => {
    if (m.index < cursor) return // skip overlapping
    if (m.index > cursor) parts.push(<span key={`t-${i}`}>{text.slice(cursor, m.index)}</span>)
    parts.push(
      <span
        key={`m-${i}`}
        className="rounded bg-emerald-500/30 px-0.5 text-emerald-100 ring-1 ring-emerald-500/40"
      >
        {text.slice(m.index, m.endIndex)}
      </span>
    )
    cursor = m.endIndex
  })
  if (cursor < text.length) parts.push(<span key="end">{text.slice(cursor)}</span>)

  return <>{parts}</>
}

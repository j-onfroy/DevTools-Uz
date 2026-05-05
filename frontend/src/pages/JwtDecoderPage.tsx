import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import ToolLayout from '../components/ToolLayout'
import { ApiError, apiPost } from '../lib/api'
import { useDebounce } from '../hooks/useDebounce'

// Backend DTO'lariga mos tiplar
type JwtDecodeRequest = { token: string }
type JwtDecodeResponse = {
  valid: boolean
  header: Record<string, unknown> | null
  payload: Record<string, unknown> | null
  signature: string | null
  algorithm: string | null
  type: string | null
  issuedAt: number | null
  expiresAt: number | null
  notBefore: number | null
  issuer: string | null
  subject: string | null
  audience: unknown
  jti: string | null
  expired: boolean
  expiresIn: string | null
  error: string | null
}

type Status = 'idle' | 'loading' | 'success' | 'error'

// Standart jwt.io demo token (Jane Doe)
const DEMO_TOKEN =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkphbmUgRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c'

export default function JwtDecoderPage() {
  const [token, setToken] = useState<string>('')
  const [data, setData] = useState<JwtDecodeResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<Status>('idle')

  const debouncedToken = useDebounce(token, 300)

  // Bo'sh bo'lsa — hech narsa yubormaymiz
  useEffect(() => {
    if (!debouncedToken.trim()) {
      setData(null)
      setError(null)
      setStatus('idle')
      return
    }

    let cancelled = false
    setStatus('loading')

    apiPost<JwtDecodeRequest, JwtDecodeResponse>('/api/tools/jwt/decode', {
      token: debouncedToken,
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
  }, [debouncedToken])

  // Token'ning 3 qismini Bearer prefix bilan/siz ajratamiz
  const parts = useMemo(() => {
    let t = token.trim()
    if (t.toLowerCase().startsWith('bearer ')) t = t.slice(7).trim()
    const split = t.split('.')
    return {
      header: split[0] ?? '',
      payload: split[1] ?? '',
      signature: split[2] ?? '',
      rest: split.slice(3).join('.'),
    }
  }, [token])

  function loadDemo() {
    setToken(DEMO_TOKEN)
  }

  function clearAll() {
    setToken('')
  }

  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value)
    } catch {
      // jim turamiz
    }
  }

  return (
    <ToolLayout
      title="JWT Decoder"
      description="JSON Web Token'ni 3 qismga (Header / Payload / Signature) ajratib o'qish."
      whatIsIt={
        <>
          <p>
            <strong>JWT (JSON Web Token)</strong> — autentifikatsiya uchun keng tarqalgan standart
            format. 3 qismdan iborat: <strong>Header</strong> (algoritm va token turi),{' '}
            <strong>Payload</strong> (ma'lumotlar / claims) va <strong>Signature</strong>{' '}
            (xavfsizlik). Qismlar nuqta (<code>.</code>) bilan ajratiladi va Base64URL formatida
            kodlangan.
          </p>
          <p>
            Bu tool faqat <strong>decode</strong> qiladi — signature haqiqiyligi kalit bilan
            tekshirilmaydi. Tekshirish backend'da, secret bilan amalga oshirilishi kerak.
          </p>
        </>
      }
      whenToUse={
        <ol className="list-inside list-decimal space-y-1.5">
          <li>
            <strong>REST API auth</strong> — <code>Authorization: Bearer &lt;token&gt;</code>
          </li>
          <li>
            <strong>Login session</strong> — backend'dan kelgan token'ni tekshirish
          </li>
          <li>
            <strong>OAuth2 / OpenID Connect</strong> — id_token va access_token
          </li>
          <li>
            <strong>Mikroservis'lar orasida</strong> — user kontekstini uzatish
          </li>
          <li>
            <strong>Mobile app</strong> — token-based auth, refresh flow
          </li>
          <li>
            <strong>SSO</strong> — Single Sign-On orasida user identity
          </li>
        </ol>
      }
    >
      <div className="space-y-4">
        {/* Token input */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm text-slate-300">Token</span>
            <div className="flex items-center gap-2">
              <StatusIndicator status={status} />
              <button
                type="button"
                onClick={loadDemo}
                className="rounded-lg border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-200 transition hover:bg-white/10"
              >
                Demo token
              </button>
              <button
                type="button"
                onClick={clearAll}
                className="rounded-lg border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-200 transition hover:bg-white/10"
              >
                Tozalash
              </button>
            </div>
          </div>

          <textarea
            value={token}
            onChange={(e) => setToken(e.target.value)}
            spellCheck={false}
            placeholder="eyJhbGciOi..."
            rows={4}
            className="w-full resize-y rounded-lg border border-white/10 bg-slate-950/60 px-3 py-2 font-mono text-xs leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-brand-500 focus:outline-none"
          />

          {/* Rangli highlight */}
          {token.trim() && (
            <div className="mt-3 break-all rounded-lg border border-white/5 bg-slate-950/40 p-3 font-mono text-xs leading-relaxed">
              {parts.header && (
                <span className="rounded bg-amber-500/20 px-1 py-0.5 text-amber-200">
                  {parts.header}
                </span>
              )}
              {parts.payload !== '' && <span className="text-slate-500">.</span>}
              {parts.payload && (
                <span className="rounded bg-rose-500/20 px-1 py-0.5 text-rose-200">
                  {parts.payload}
                </span>
              )}
              {parts.signature !== '' && <span className="text-slate-500">.</span>}
              {parts.signature && (
                <span className="rounded bg-sky-500/20 px-1 py-0.5 text-sky-200">
                  {parts.signature}
                </span>
              )}
              {parts.rest && <span className="text-red-400">.{parts.rest}</span>}
            </div>
          )}
        </div>

        {/* Expired banner */}
        {data && data.expired && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-300"
          >
            <span className="text-base">⚠️</span>
            <span>
              Bu token muddati tugagan: <strong>{data.expiresIn}</strong>
            </span>
          </motion.div>
        )}

        {/* Yashil banner — token amal qiladi */}
        {data && !data.expired && data.expiresAt != null && data.expiresIn && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-300"
          >
            <span className="text-base">✓</span>
            <span>
              Token amal qiladi · muddati: <strong>{data.expiresIn}</strong>
            </span>
          </motion.div>
        )}

        {/* 3 ta karta — Header / Payload / Signature */}
        {data && data.header && data.payload && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 gap-4 md:grid-cols-3"
          >
            <JwtCard
              title="Header"
              accent="from-amber-500/30 to-orange-500/10"
              border="border-amber-500/30"
              titleClass="text-amber-300"
              onCopy={() => copy(JSON.stringify(data.header, null, 2))}
            >
              <pre className="overflow-x-auto whitespace-pre-wrap break-words font-mono text-xs text-amber-100/90">
                {JSON.stringify(data.header, null, 2)}
              </pre>
            </JwtCard>

            <JwtCard
              title="Payload"
              accent="from-rose-500/30 to-pink-500/10"
              border="border-rose-500/30"
              titleClass="text-rose-300"
              onCopy={() => copy(JSON.stringify(data.payload, null, 2))}
            >
              <pre className="overflow-x-auto whitespace-pre-wrap break-words font-mono text-xs text-rose-100/90">
                {JSON.stringify(data.payload, null, 2)}
              </pre>
            </JwtCard>

            <JwtCard
              title="Signature"
              accent="from-sky-500/30 to-indigo-500/10"
              border="border-sky-500/30"
              titleClass="text-sky-300"
              onCopy={() => data.signature && copy(data.signature)}
            >
              <div className="space-y-2">
                <code className="block break-all font-mono text-xs text-sky-100/90">
                  {data.signature}
                </code>
                <p className="text-[11px] leading-relaxed text-slate-400">
                  Bu yerda signature faqat ko'rsatilmoqda — haqiqiyligini tekshirish backend'da,
                  secret kalit bilan amalga oshiriladi.
                </p>
              </div>
            </JwtCard>
          </motion.div>
        )}

        {/* Standart claims jadvali */}
        {data && data.payload && hasAnyClaim(data) && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="overflow-hidden rounded-2xl border border-white/10 bg-slate-950/60 backdrop-blur-md"
          >
            <div className="border-b border-white/5 px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Standart claims
            </div>
            <table className="w-full text-sm">
              <tbody className="divide-y divide-white/5">
                <ClaimRow code="alg" name="Algoritm" value={data.algorithm} />
                <ClaimRow code="typ" name="Token turi" value={data.type} />
                <ClaimRow code="iss" name="Issuer (kim chiqargan)" value={data.issuer} />
                <ClaimRow code="sub" name="Subject (kim haqida)" value={data.subject} />
                <ClaimRow
                  code="aud"
                  name="Audience (kim uchun)"
                  value={formatAudience(data.audience)}
                />
                <ClaimRow
                  code="iat"
                  name="Issued at (qachon yaratilgan)"
                  value={formatTime(data.issuedAt)}
                />
                <ClaimRow
                  code="exp"
                  name="Expiration (qachon tugaydi)"
                  value={formatTime(data.expiresAt)}
                />
                <ClaimRow
                  code="nbf"
                  name="Not before (qachondan amal qiladi)"
                  value={formatTime(data.notBefore)}
                />
                <ClaimRow code="jti" name="JWT ID (noyob ID)" value={data.jti} />
              </tbody>
            </table>
          </motion.div>
        )}

        {status === 'error' && error && <ErrorBanner message={error} />}
      </div>
    </ToolLayout>
  )
}

function hasAnyClaim(d: JwtDecodeResponse): boolean {
  return Boolean(
    d.algorithm ||
      d.type ||
      d.issuer ||
      d.subject ||
      d.audience ||
      d.issuedAt ||
      d.expiresAt ||
      d.notBefore ||
      d.jti
  )
}

function formatAudience(aud: unknown): string | null {
  if (aud == null) return null
  if (Array.isArray(aud)) return aud.join(', ')
  return String(aud)
}

// Unix sec ni o'qiladigan formatga aylantiramiz
function formatTime(unixSec: number | null | undefined): string | null {
  if (!unixSec) return null
  const date = new Date(unixSec * 1000)
  if (Number.isNaN(date.getTime())) return String(unixSec)
  return `${unixSec} (${date.toISOString()})`
}

function JwtCard({
  title,
  accent,
  border,
  titleClass,
  children,
  onCopy,
}: {
  title: string
  accent: string
  border: string
  titleClass: string
  children: React.ReactNode
  onCopy: () => void
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl border ${border} bg-slate-950/60 backdrop-blur-md`}
    >
      <div className={`absolute inset-x-0 top-0 h-24 bg-gradient-to-b ${accent} opacity-50`} />
      <div className="relative flex items-center justify-between border-b border-white/5 px-4 py-3">
        <span className={`text-xs font-bold uppercase tracking-wider ${titleClass}`}>{title}</span>
        <button
          type="button"
          onClick={onCopy}
          className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-slate-200 transition hover:bg-white/10"
        >
          Nusxa
        </button>
      </div>
      <div className="relative p-4">{children}</div>
    </div>
  )
}

function ClaimRow({
  code,
  name,
  value,
}: {
  code: string
  name: string
  value: string | null
}) {
  if (!value) return null
  return (
    <tr>
      <td className="w-20 px-4 py-2.5">
        <code className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-xs text-brand-400">
          {code}
        </code>
      </td>
      <td className="px-4 py-2.5 text-xs text-slate-400">{name}</td>
      <td className="px-4 py-2.5 font-mono text-sm text-slate-200">{value}</td>
    </tr>
  )
}

function StatusIndicator({ status }: { status: Status }) {
  if (status === 'idle') return null
  if (status === 'loading') {
    return (
      <span className="flex items-center gap-1.5 text-xs text-slate-400">
        <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-slate-400" />
        Decode...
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

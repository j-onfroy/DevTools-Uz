import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'

// Tool kategoriyalari — har bir tool category'ga tegishli bo'ladi
type Category = 'Encoding' | 'Generators' | 'Utilities'

type Tool = {
  slug: string
  name: string
  description: string
  accent: string
  category: Category
}

// Tool ro'yxatining hozirgi holati. Yangi tool qo'shilganda shu yerga element qo'shiladi.
const tools: Tool[] = [
  {
    slug: 'json-formatter',
    name: 'JSON Formatter',
    description: 'JSON ma\'lumotlarini chiroyli format qilish, minify yoki tekshirish.',
    accent: 'from-brand-500 to-violet-500',
    category: 'Utilities',
  },
  {
    slug: 'base64',
    name: 'Base64',
    description: 'Matn yoki ma\'lumotni Base64 ga o\'girish va dekod qilish (URL-safe variant ham).',
    accent: 'from-amber-500 to-orange-500',
    category: 'Encoding',
  },
  {
    slug: 'url-encoder',
    name: 'URL Encoder',
    description: 'URL ichidagi maxsus belgilarni percent-encoding bilan kodlash.',
    accent: 'from-sky-500 to-indigo-500',
    category: 'Encoding',
  },
  {
    slug: 'hash-generator',
    name: 'Hash Generator',
    description: 'Matn uchun MD5, SHA-1, SHA-256 va SHA-512 hash\'larini hisoblash.',
    accent: 'from-emerald-500 to-cyan-500',
    category: 'Utilities',
  },
  {
    slug: 'uuid-generator',
    name: 'UUID Generator',
    description: 'v4 (random), v1 (vaqtga asoslangan) yoki nil UUID generatsiyasi.',
    accent: 'from-violet-500 to-fuchsia-500',
    category: 'Generators',
  },
  {
    slug: 'password-generator',
    name: 'Password Generator',
    description: 'Kriptografik xavfsiz tasodifiy parol — uzunlik va belgi turlarini sozlash.',
    accent: 'from-rose-500 to-pink-500',
    category: 'Generators',
  },
  {
    slug: 'timestamp',
    name: 'Timestamp Converter',
    description: 'Unix epoch (sec/ms) ↔ ISO 8601 ↔ Toshkent vaqti, real-time soat.',
    accent: 'from-teal-500 to-emerald-500',
    category: 'Utilities',
  },
  {
    slug: 'jwt-decoder',
    name: 'JWT Decoder',
    description: 'JSON Web Token\'ni Header / Payload / Signature qismlarga ajratib o\'qish.',
    accent: 'from-amber-500 to-rose-500',
    category: 'Encoding',
  },
  {
    slug: 'regex-tester',
    name: 'Regex Tester',
    description: 'Real-time regex sinash, pattern\'lar to\'plami va sintaksis qo\'llanma.',
    accent: 'from-emerald-500 to-teal-500',
    category: 'Utilities',
  },
  {
    slug: 'lorem-ipsum',
    name: 'Lorem Ipsum',
    description: 'Dummy text generatori — paragraf/jumla/so\'z, lotincha yoki o\'zbekcha corpus.',
    accent: 'from-fuchsia-500 to-pink-500',
    category: 'Generators',
  },
]

// Kategoriya rangi — kichik badge sifatida ko'rinadi
const CATEGORY_COLOR: Record<Category, string> = {
  Encoding: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  Generators: 'border-violet-500/30 bg-violet-500/10 text-violet-300',
  Utilities: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
}

export default function HomePage() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-12"
    >
      <section className="space-y-4 py-8 text-center sm:py-16">
        <p className="text-sm font-medium uppercase tracking-widest text-brand-500">
          O'zbek dasturchilari uchun
        </p>
        <h1 className="bg-gradient-to-r from-brand-500 via-violet-400 to-fuchsia-400 bg-clip-text text-5xl font-bold tracking-tight text-transparent sm:text-6xl">
          DevTools.uz
        </h1>
        <p className="mx-auto max-w-2xl text-base text-slate-300 sm:text-lg">
          Har kuni kerak bo'ladigan dasturchi tool'lari — bitta joyda, o'zbek tilida,
          batafsil tushuntirishlar bilan.
        </p>

        {/* Statistika — hozircha mock qiymatlar */}
        <div className="mx-auto flex max-w-2xl flex-wrap items-center justify-center gap-3 pt-4">
          <Stat value={`${tools.length} ta tool`} />
          <Stat value="Bepul ishlatish" />
          <Stat value="100% open source" />
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-slate-200">Mavjud tool'lar</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((tool) => (
            <Link
              key={tool.slug}
              to={`/tools/${tool.slug}`}
              className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-md transition hover:border-white/20 hover:bg-white/10"
            >
              <div
                className={`absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gradient-to-br ${tool.accent} opacity-20 blur-2xl transition group-hover:opacity-40`}
              />
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-lg font-semibold text-white">{tool.name}</h3>
                <span
                  className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${CATEGORY_COLOR[tool.category]}`}
                >
                  {tool.category}
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-300">{tool.description}</p>
              <div className="mt-4 flex items-center gap-1 text-sm font-medium text-brand-500">
                Ochish
                <span className="transition group-hover:translate-x-1">→</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </motion.div>
  )
}

// Hero ostidagi kichik statistika badge'i
function Stat({ value }: { value: string }) {
  return (
    <div className="rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-sm text-slate-300 backdrop-blur-md">
      {value}
    </div>
  )
}

import { useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

// Har bir tool sahifasi uchun bir xil shablon:
// - tepada nom va tavsif
// - markazda tool kontenti
// - pastda 2 ta accordion ("Bu nima?" va "Qachon ishlatiladi?")
type Props = {
  title: string
  description: string
  whatIsIt: ReactNode
  whenToUse: ReactNode
  children: ReactNode
}

export default function ToolLayout({
  title,
  description,
  whatIsIt,
  whenToUse,
  children,
}: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-8"
    >
      <header className="space-y-2">
        <h1 className="bg-gradient-to-r from-brand-500 to-violet-400 bg-clip-text text-3xl font-bold text-transparent sm:text-4xl">
          {title}
        </h1>
        <p className="text-base text-slate-300 sm:text-lg">{description}</p>
      </header>

      <section>{children}</section>

      <section className="space-y-3">
        <Accordion title="Bu nima?">{whatIsIt}</Accordion>
        <Accordion title="Qachon ishlatiladi?">{whenToUse}</Accordion>
      </section>
    </motion.div>
  )
}

// Oddiy ochiladigan-yopiladigan blok — Framer Motion bilan silliq animatsiya
function Accordion({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between px-5 py-4 text-left text-base font-medium text-slate-100 transition hover:bg-white/5"
      >
        <span>{title}</span>
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          className="text-slate-400"
          aria-hidden
        >
          ▾
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="space-y-3 px-5 pb-5 text-sm leading-relaxed text-slate-300">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

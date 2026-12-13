'use client'

import { useRef, useState, type ReactNode } from 'react'
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { Plus } from 'lucide-react'

/** Card that tilts toward the cursor in 3D, with a moving glare. */
export function TiltCard({ children, className = '', max = 10 }: { children: ReactNode; className?: string; max?: number }) {
    const ref = useRef<HTMLDivElement>(null)
    const px = useMotionValue(0.5)
    const py = useMotionValue(0.5)
    const rx = useSpring(useTransform(py, [0, 1], [max, -max]), { stiffness: 200, damping: 20 })
    const ry = useSpring(useTransform(px, [0, 1], [-max, max]), { stiffness: 200, damping: 20 })
    const glareX = useTransform(px, v => `${v * 100}%`)
    const glareY = useTransform(py, v => `${v * 100}%`)

    return (
        <motion.div
            ref={ref}
            onMouseMove={e => {
                const r = ref.current!.getBoundingClientRect()
                px.set((e.clientX - r.left) / r.width)
                py.set((e.clientY - r.top) / r.height)
            }}
            onMouseLeave={() => { px.set(0.5); py.set(0.5) }}
            style={{ rotateX: rx, rotateY: ry, transformPerspective: 1000 }}
            className={`group relative [transform-style:preserve-3d] ${className}`}
        >
            {children}
            <motion.span
                aria-hidden
                style={{ left: glareX, top: glareY }}
                className="pointer-events-none absolute h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/25 opacity-0 blur-3xl transition-opacity duration-300 group-hover:opacity-100 dark:bg-white/10"
            />
        </motion.div>
    )
}

/** Accordion list of questions. */
export function Faq({ items }: { items: { q: string; a: string }[] }) {
    const [open, setOpen] = useState<number | null>(0)
    return (
        <div className="divide-y divide-slate-200 rounded-3xl border border-slate-200 bg-white dark:divide-white/10 dark:border-white/10 dark:bg-white/[0.03]">
            {items.map((item, i) => {
                const isOpen = open === i
                return (
                    <div key={item.q}>
                        <button onClick={() => setOpen(isOpen ? null : i)} className="flex w-full items-center justify-between gap-6 px-6 py-5 text-left" aria-expanded={isOpen}>
                            <span className="text-base font-semibold text-slate-900 dark:text-white">{item.q}</span>
                            <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${isOpen ? 'rotate-45 border-transparent bg-gradient-to-br from-cyan-500 to-blue-600 text-white' : 'border-slate-200 text-slate-500 dark:border-white/15 dark:text-slate-300'}`}>
                                <Plus size={16} />
                            </span>
                        </button>
                        <AnimatePresence initial={false}>
                            {isOpen && (
                                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
                                    <p className="px-6 pb-6 leading-relaxed text-slate-600 dark:text-slate-400">{item.a}</p>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                )
            })}
        </div>
    )
}

/** Animated check mark used after a form is sent. */
export function SuccessCheck({ className = '' }: { className?: string }) {
    return (
        <svg viewBox="0 0 52 52" className={className} aria-hidden>
            <motion.circle cx="26" cy="26" r="24" fill="none" stroke="currentColor" strokeWidth="3" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6 }} />
            <motion.path d="M15 27 l7 7 l15 -16" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.45, duration: 0.45 }} />
        </svg>
    )
}

export const inputClass =
    'peer w-full rounded-2xl border border-slate-200 bg-white px-4 pb-2.5 pt-6 text-[15px] text-slate-900 outline-none transition-all placeholder:text-transparent focus:border-sky-500 focus:ring-4 focus:ring-sky-500/15 dark:border-white/10 dark:bg-white/5 dark:text-white'

/** Input with a label that floats up when focused or filled. */
export function FloatingField({ label, children }: { label: string; children: ReactNode }) {
    return (
        <label className="relative block">
            {children}
            <span className="pointer-events-none absolute left-4 top-1.5 text-[11px] font-medium text-slate-500 transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-[15px] peer-focus:top-1.5 peer-focus:text-[11px] peer-focus:text-sky-600 dark:text-slate-400">
                {label}
            </span>
        </label>
    )
}

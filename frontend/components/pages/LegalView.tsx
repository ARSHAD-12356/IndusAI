'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'
import { motion, useScroll, useSpring } from 'framer-motion'
import { FileText } from 'lucide-react'
import { gsap, useGSAP, ScrollTrigger, MQ } from '@/lib/gsap'
import { PRIVACY, TERMS, REFUND, type LegalDoc } from '@/lib/legal'
import { formatDate } from '@/lib/blog'
import { SiteShell, HeroBackdrop } from '@/components/site/SiteShell'

const DOCS = { privacy: PRIVACY, terms: TERMS, refund: REFUND } as const
const OTHER: [keyof typeof DOCS, string][] = [['privacy', 'Privacy Policy'], ['terms', 'Terms of Service'], ['refund', 'Refund Policy']]

export function LegalView({ doc: docKey }: { doc: keyof typeof DOCS }) {
    const doc: LegalDoc = DOCS[docKey]
    const ref = useRef<HTMLDivElement>(null)
    const [active, setActive] = useState(doc.sections[0].id)
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start 20%', 'end end'] })
    const ring = useSpring(scrollYProgress, { stiffness: 120, damping: 25 })

    useGSAP(() => {
        doc.sections.forEach(s => {
            ScrollTrigger.create({ trigger: `#${s.id}`, start: 'top 40%', end: 'bottom 40%', onToggle: self => self.isActive && setActive(s.id) })
        })
        const mm = gsap.matchMedia()
        mm.add(MQ.motion, () => {
            gsap.utils.toArray<HTMLElement>('[data-legal-sec]').forEach(el => {
                const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 82%' } })
                // a highlighter stroke draws under each heading, then the text slides in
                tl.fromTo(el.querySelector('[data-mark]'), { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: 'power3.inOut' })
                    .from(el.querySelectorAll('p'), { y: 24, opacity: 0, stagger: 0.08, duration: 0.6, ease: 'power2.out' }, '-=0.4')
            })
            gsap.from('[data-legal-head] > *', { y: 30, opacity: 0, stagger: 0.1, duration: 0.9, ease: 'power3.out' })
        })
    }, { scope: ref, dependencies: [docKey] })

    return (
        <SiteShell>
            <div ref={ref}>
                <section className="relative overflow-hidden pb-14 pt-16 lg:pt-24">
                    <HeroBackdrop glow="from-slate-400/20 via-cyan-500/15 to-blue-500/20" />
                    <div data-legal-head className="relative mx-auto max-w-3xl px-5 text-center">
                        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-lg"><FileText size={24} /></span>
                        <h1 className="mt-6 text-5xl font-bold tracking-tight text-slate-900 dark:text-white">{doc.title}</h1>
                        <p className="mt-3 text-sm text-slate-500">Last updated {formatDate(doc.updated)}</p>
                        <p className="mt-6 text-lg leading-relaxed text-slate-600 dark:text-slate-400">{doc.intro}</p>
                        <div className="mt-8 flex flex-wrap justify-center gap-2">
                            {OTHER.map(([k, label]) => (
                                <Link key={k} href={`/${k}`} className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${k === docKey ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'border border-slate-200 text-slate-600 hover:text-slate-900 dark:border-white/10 dark:text-slate-300 dark:hover:text-white'}`}>{label}</Link>
                            ))}
                        </div>
                    </div>
                </section>

                <section className="mx-auto grid grid-cols-1 max-w-6xl gap-12 px-5 pb-28 lg:grid-cols-[240px_1fr] lg:px-8">
                    <aside className="hidden lg:block">
                        <div className="sticky top-32">
                            <div className="mb-6 flex items-center gap-3">
                                <svg viewBox="0 0 36 36" className="h-10 w-10 -rotate-90">
                                    <circle cx="18" cy="18" r="15" fill="none" className="stroke-slate-200 dark:stroke-white/10" strokeWidth="3" />
                                    <motion.circle cx="18" cy="18" r="15" fill="none" stroke="url(#legal-grad)" strokeWidth="3" strokeLinecap="round" style={{ pathLength: ring }} />
                                    <defs><linearGradient id="legal-grad"><stop stopColor="#06b6d4" /><stop offset="1" stopColor="#3b82f6" /></linearGradient></defs>
                                </svg>
                                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">On this page</span>
                            </div>
                            <ul className="space-y-1 border-l border-slate-200 dark:border-white/10">
                                {doc.sections.map(s => (
                                    <li key={s.id} className="relative">
                                        {active === s.id && <motion.span layoutId="legal-active" className="absolute -left-px top-0 h-full w-0.5 bg-gradient-to-b from-cyan-500 to-blue-600" />}
                                        <a href={`#${s.id}`} className={`block py-1.5 pl-4 text-sm transition-colors ${active === s.id ? 'font-semibold text-slate-900 dark:text-white' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'}`}>{s.title}</a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </aside>
                    <div className="space-y-14">
                        {doc.sections.map((s, i) => (
                            <div key={s.id} id={s.id} data-legal-sec className="scroll-mt-28">
                                <h2 className="relative inline-block text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                                    <span className="mr-3 text-slate-300 dark:text-slate-600">{String(i + 1).padStart(2, '0')}</span>{s.title}
                                    <span data-mark aria-hidden className="absolute -bottom-1 left-0 h-2 w-full origin-left rounded bg-gradient-to-r from-cyan-400/40 to-blue-500/30" />
                                </h2>
                                <div className="mt-5 space-y-4">
                                    {s.body.map((p, j) => <p key={j} className="leading-[1.8] text-slate-700 dark:text-slate-300">{p}</p>)}
                                </div>
                            </div>
                        ))}
                        <p className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-slate-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400">
                            Questions about this page? <Link href="/contact" className="font-semibold text-sky-600 hover:underline dark:text-cyan-300">Contact us</Link>.
                        </p>
                    </div>
                </section>
            </div>
        </SiteShell>
    )
}

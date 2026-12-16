'use client'

import { useEffect, useRef, useState } from 'react'
import { Globe, CodeXml, Mic, Brain, ImageIcon, ShieldCheck, FileText, Check } from 'lucide-react'
import { gsap, useGSAP, MQ } from '@/lib/gsap'

/** Card with a cursor-following spotlight border/glow. */
function Card({ className = '', children }: { className?: string; children: React.ReactNode }) {
    const ref = useRef<HTMLDivElement>(null)
    return (
        <div
            ref={ref}
            data-bento
            onMouseMove={e => {
                const r = ref.current!.getBoundingClientRect()
                ref.current!.style.setProperty('--mx', `${e.clientX - r.left}px`)
                ref.current!.style.setProperty('--my', `${e.clientY - r.top}px`)
            }}
            className={`group relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 transition-colors dark:border-white/10 dark:bg-white/[0.03] ${className}`}
        >
            <div aria-hidden className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 [background:radial-gradient(400px_circle_at_var(--mx)_var(--my),rgba(139,92,246,0.14),transparent_45%)]" />
            <div className="relative h-full">{children}</div>
        </div>
    )
}

function CardText({ icon: Icon, title, text }: { icon: typeof Globe; title: string; text: string }) {
    return (
        <>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-white shadow-lg shadow-violet-500/30"><Icon size={18} /></span>
            <h3 className="mt-4 text-lg font-semibold tracking-tight text-slate-900 dark:text-white">{title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{text}</p>
        </>
    )
}

const CODE = `def fix_memory_leak(cache):
    # evict entries older than 10 min
    for key in list(cache):
        if cache[key].age > 600:
            del cache[key]
    return cache`

function TypingCode() {
    const [n, setN] = useState(0)
    useEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setN(CODE.length); return }
        const t = window.setInterval(() => setN(v => (v >= CODE.length + 40 ? 0 : v + 1)), 45)
        return () => window.clearInterval(t)
    }, [])
    return (
        <pre className="mt-5 overflow-hidden rounded-2xl bg-[#0d0b22] p-4 font-mono text-[11px] leading-relaxed text-slate-300">
            <code>{CODE.slice(0, n)}<span className="inline-block h-3 w-1.5 translate-y-0.5 animate-pulse bg-violet-400" /></code>
        </pre>
    )
}

export function FeaturesBento() {
    const section = useRef<HTMLElement>(null)

    useGSAP(() => {
        const mm = gsap.matchMedia()
        mm.add(MQ.motion, () => {
            gsap.from('[data-bento-head] > *', {
                y: 50, opacity: 0, stagger: 0.1, duration: 1, ease: 'power3.out',
                scrollTrigger: { trigger: section.current, start: 'top 75%' },
            })
            // cards rise in a staggered wave, tilting up from below
            gsap.from('[data-bento]', {
                y: 120, opacity: 0, rotateX: -22, scale: 0.94, transformOrigin: '50% 100%',
                duration: 1.1, ease: 'power3.out', stagger: { each: 0.1, from: 'start' },
                scrollTrigger: { trigger: '[data-bento-grid]', start: 'top 80%' },
            })
            // source chips fly in one after another
            gsap.from('[data-source]', {
                x: -30, opacity: 0, stagger: 0.12, duration: 0.6, ease: 'power2.out',
                scrollTrigger: { trigger: '[data-bento-grid]', start: 'top 60%' },
            })
        })
    }, { scope: section })

    return (
        <section id="features" ref={section} className="relative overflow-hidden bg-[#f7f7fc] py-28 lg:py-36 dark:bg-[#0a0920]">
            <div className="relative mx-auto max-w-[80rem] px-5 lg:px-8">
                <div data-bento-head className="mx-auto max-w-2xl text-center">
                    <p className="text-xs font-semibold uppercase tracking-[0.25em] text-violet-600 dark:text-violet-300">Capabilities</p>
                    <h2 className="mt-4 text-4xl font-bold leading-[1.08] tracking-tight text-slate-900 sm:text-5xl dark:text-white">Everything an agent needs to get real work done.</h2>
                </div>

                <div data-bento-grid className="mt-16 grid auto-rows-[minmax(200px,auto)] grid-cols-1 gap-4 [perspective:1400px] md:grid-cols-6">
                    <Card className="md:col-span-4 md:row-span-2">
                        <CardText icon={Globe} title="Deep research with sources" text="Searches the web and your files, reads every page and gives you an answer you can verify." />
                        <div className="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-2">
                            {['WHO · Global report 2025', 'Nature · Peer-reviewed study', 'Your notes · Chapter 5.pdf', 'Gov.in · Official guidelines', 'arXiv · Latest preprint', 'Statista · Market data'].map(s => (
                                <div key={s} data-source className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-2.5 text-[13px] text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200">
                                    <FileText size={14} className="shrink-0 text-violet-500" /><span className="truncate">{s}</span><Check size={14} className="ml-auto shrink-0 text-emerald-500" />
                                </div>
                            ))}
                        </div>
                    </Card>

                    <Card className="md:col-span-2">
                        <CardText icon={Mic} title="Talk to it" text="Speak your task in English or Hindi. IndusAI listens and gets to work." />
                        <div className="mt-6 flex h-12 items-center justify-center gap-1">
                            {Array.from({ length: 22 }).map((_, i) => (
                                <span key={i} className="h-full w-1 origin-center rounded-full bg-gradient-to-t from-indigo-500 to-fuchsia-400 animate-[wave_1.2s_ease-in-out_infinite]" style={{ animationDelay: `${(i % 7) * 0.12}s` }} />
                            ))}
                        </div>
                    </Card>

                    <Card className="md:col-span-2">
                        <CardText icon={Brain} title="Remembers context" text="Your subjects, projects and preferences carry over, so you never start from zero." />
                    </Card>

                    <Card className="md:col-span-3">
                        <CardText icon={CodeXml} title="Writes and fixes code" text="From a one-line script to a full bug fix with tests, in any language." />
                        <TypingCode />
                    </Card>

                    <Card className="md:col-span-3">
                        <CardText icon={ImageIcon} title="Creates images & visuals" text="Diagrams, posters, thumbnails and illustrations straight from your description." />
                        <div className="mt-5 grid grid-cols-3 gap-2">
                            {['from-indigo-400 via-violet-400 to-fuchsia-400', 'from-cyan-300 via-sky-400 to-indigo-500', 'from-amber-300 via-rose-400 to-fuchsia-500'].map(g => (
                                <div key={g} className={`aspect-square rounded-2xl bg-gradient-to-br ${g} transition-transform duration-500 group-hover:scale-[1.04] group-hover:rotate-2`} />
                            ))}
                        </div>
                    </Card>

                    <Card className="md:col-span-6">
                        <div className="flex flex-col items-start gap-6 md:flex-row md:items-center">
                            <div className="flex-1"><CardText icon={ShieldCheck} title="Private by default" text="Your chats and files belong to you. Keep what you need and delete the rest whenever you want." /></div>
                            <div className="flex flex-wrap gap-2">
                                {['Your data, your control', 'Delete anytime', 'You own your work'].map(b => (
                                    <span key={b} className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-300">✓ {b}</span>
                                ))}
                            </div>
                        </div>
                    </Card>
                </div>
            </div>
        </section>
    )
}

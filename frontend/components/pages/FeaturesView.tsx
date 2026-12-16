'use client'

import { useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
    Globe, CodeXml, Mic, Brain, ImageIcon, ShieldCheck, Bot, MessageSquare, FileText, Check,
    Sparkles, Send, ListChecks, Zap, type LucideIcon,
} from 'lucide-react'
import { gsap, useGSAP, ScrollTrigger, MQ } from '@/lib/gsap'
import { SiteShell, PageHero, SectionHeading, PrimaryButton, GhostButton, PageCTA } from '@/components/site/SiteShell'

type Feature = { icon: LucideIcon; title: string; text: string; points: string[]; gradient: string; screen: React.ReactNode }

const FEATURES: Feature[] = [
    {
        icon: Bot, title: 'Agents that finish the job', gradient: 'from-violet-500 to-indigo-500',
        text: 'Give a goal, not a prompt. Your agent plans the steps, does the work and hands you the result.',
        points: ['Shows its plan before starting', 'Works step by step', 'Delivers a finished result'],
        screen: (
            <div className="space-y-2.5">
                <p className="text-xs font-semibold text-slate-400">PLAN</p>
                {['Read the brief', 'Research 12 sources', 'Draft the report', 'Check facts'].map((s, i) => (
                    <div key={s} className="flex items-center gap-2.5 rounded-xl bg-white/5 px-3 py-2 text-sm text-slate-200">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-indigo-500 text-[10px] font-bold">{i < 3 ? <Check size={11} strokeWidth={3} /> : i + 1}</span>{s}
                    </div>
                ))}
            </div>
        ),
    },
    {
        icon: Globe, title: 'Research with real sources', gradient: 'from-cyan-500 to-blue-500',
        text: 'Searches the web and your files, reads the pages and gives you an answer you can check.',
        points: ['Links to every source', 'Reads PDFs and notes', 'Summaries you can trust'],
        screen: (
            <div className="space-y-2">
                {['WHO · Global report', 'Nature · Peer-reviewed study', 'Your notes · Chapter 5.pdf', 'Gov.in · Guidelines'].map(s => (
                    <div key={s} className="flex items-center gap-2.5 rounded-xl bg-white/5 px-3 py-2.5 text-sm text-slate-200"><FileText size={14} className="text-cyan-300" />{s}<Check size={14} className="ml-auto text-emerald-400" /></div>
                ))}
            </div>
        ),
    },
    {
        icon: CodeXml, title: 'Writes and fixes code', gradient: 'from-sky-500 to-indigo-600',
        text: 'From a one-line script to a bug fix with tests, in the language your project uses.',
        points: ['Explains what it changed', 'Adds tests', 'Any popular language'],
        screen: (
            <pre className="overflow-hidden rounded-xl bg-black/40 p-4 font-mono text-[12px] leading-relaxed text-slate-300">{`def evict(cache, max_age=600):
    for key in list(cache):
        if cache[key].age > max_age:
            del cache[key]

# tests: 3 passed ✓`}</pre>
        ),
    },
    {
        icon: Mic, title: 'Talk instead of type', gradient: 'from-fuchsia-500 to-pink-500',
        text: 'Speak your task in English or Hindi. IndusAI listens and gets to work.',
        points: ['Voice input in the browser', 'English and Hindi', 'Hands-free tasks'],
        screen: (
            <div className="flex h-40 items-center justify-center gap-1.5">
                {Array.from({ length: 28 }).map((_, i) => (
                    <span key={i} className="h-full w-1.5 rounded-full bg-gradient-to-t from-fuchsia-500 to-pink-300 animate-[wave_1.1s_ease-in-out_infinite]" style={{ animationDelay: `${(i % 9) * 0.1}s` }} />
                ))}
            </div>
        ),
    },
    {
        icon: ImageIcon, title: 'Creates images and visuals', gradient: 'from-amber-500 to-rose-500',
        text: 'Posters, diagrams, thumbnails and illustrations straight from your description.',
        points: ['Many styles', 'Download in one click', 'Edit with a follow-up'],
        screen: (
            <div className="grid grid-cols-2 gap-2.5">
                {['from-indigo-400 via-violet-400 to-fuchsia-400', 'from-cyan-300 via-sky-400 to-indigo-500', 'from-amber-300 via-rose-400 to-fuchsia-500', 'from-emerald-300 via-teal-400 to-cyan-500'].map(g => (
                    <div key={g} className={`aspect-[4/3] rounded-xl bg-gradient-to-br ${g}`} />
                ))}
            </div>
        ),
    },
    {
        icon: Brain, title: 'Remembers your context', gradient: 'from-emerald-500 to-teal-500',
        text: 'Your subjects, projects and preferences carry over, so you never start from zero.',
        points: ['Knows your profession', 'Past chats in one place', 'Picks up where you left off'],
        screen: (
            <div className="space-y-2.5">
                {[['Profession', 'Student · Class 12'], ['Exams', 'Boards in March'], ['Weak topics', 'Organic chemistry'], ['Prefers', 'Short answers + examples']].map(([k, v]) => (
                    <div key={k} className="flex justify-between rounded-xl bg-white/5 px-3 py-2.5 text-sm"><span className="text-slate-400">{k}</span><span className="text-slate-100">{v}</span></div>
                ))}
            </div>
        ),
    },
]

/** Ring of feature icons spinning in 3D; scroll tilts the ring. */
function OrbitRing() {
    const ref = useRef<HTMLDivElement>(null)
    const icons = [Bot, Globe, CodeXml, Mic, ImageIcon, Brain, ShieldCheck, Zap]

    useGSAP(() => {
        const mm = gsap.matchMedia()
        mm.add(MQ.motion, () => {
            gsap.to('[data-ring]', { rotateY: 360, duration: 28, ease: 'none', repeat: -1 })
            gsap.fromTo('[data-ring-tilt]', { rotateX: -18 }, {
                rotateX: 22, ease: 'none',
                scrollTrigger: { trigger: ref.current, start: 'top 70%', end: 'bottom top', scrub: true },
            })
        })
    }, { scope: ref })

    return (
        <div ref={ref} className="relative mx-auto h-[300px] max-w-3xl [perspective:1100px] sm:h-[360px]">
            <div className="absolute left-1/2 top-1/2 flex h-28 w-28 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-[32px] bg-gradient-to-br from-cyan-500 via-blue-600 to-violet-600 text-white shadow-[0_30px_80px_-20px_rgba(37,99,235,0.8)]">
                <Sparkles size={44} />
            </div>
            <div data-ring-tilt className="absolute inset-0 [transform-style:preserve-3d]">
                <div data-ring className="absolute left-1/2 top-1/2 [transform-style:preserve-3d]">
                    {icons.map((Icon, i) => (
                        <div key={i} className="absolute -left-9 -top-9 flex h-[72px] w-[72px] items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-800 shadow-xl [backface-visibility:visible] dark:border-white/10 dark:bg-[#141230] dark:text-white"
                            style={{ transform: `rotateY(${(360 / icons.length) * i}deg) translateZ(min(300px, 38vw))` }}>
                            <Icon size={28} />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}

/** Feature list scrolls on the left while a sticky device flips to show each feature. */
function ScrollStory() {
    const ref = useRef<HTMLElement>(null)
    const [active, setActive] = useState(0)

    useGSAP(() => {
        gsap.utils.toArray<HTMLElement>('[data-story-step]').forEach((el, i) => {
            ScrollTrigger.create({ trigger: el, start: 'top 55%', end: 'bottom 55%', onToggle: self => self.isActive && setActive(i) })
        })
    }, { scope: ref })

    const f = FEATURES[active]
    const Icon = f.icon

    return (
        <section ref={ref} className="relative bg-[#f7f8fc] py-24 dark:bg-[#0a0920]">
            <div className="mx-auto grid grid-cols-1 max-w-[80rem] gap-12 px-5 lg:grid-cols-2 lg:px-8">
                <div>
                    {FEATURES.map((feat, i) => {
                        const FIcon = feat.icon
                        return (
                            <div key={feat.title} data-story-step className={`flex min-h-[70vh] flex-col justify-center transition-opacity duration-500 ${active === i ? 'opacity-100' : 'lg:opacity-30'}`}>
                                <span className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${feat.gradient} text-white shadow-lg`}><FIcon size={22} /></span>
                                <h2 className="mt-5 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl dark:text-white">{feat.title}</h2>
                                <p className="mt-4 max-w-md text-lg leading-relaxed text-slate-600 dark:text-slate-400">{feat.text}</p>
                                <ul className="mt-6 space-y-2">
                                    {feat.points.map(p => <li key={p} className="flex items-center gap-2.5 text-slate-700 dark:text-slate-300"><Check size={16} className="text-emerald-500" />{p}</li>)}
                                </ul>
                            </div>
                        )
                    })}
                </div>
                <div className="hidden lg:block">
                    <div className="sticky top-[calc(50vh-210px)] h-[420px] [perspective:1400px]">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={active}
                                initial={{ rotateY: -70, opacity: 0, scale: 0.92 }}
                                animate={{ rotateY: 0, opacity: 1, scale: 1 }}
                                exit={{ rotateY: 70, opacity: 0, scale: 0.92 }}
                                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                                className="absolute inset-0 overflow-hidden rounded-[32px] border border-white/10 bg-[#0d0b22] p-7 shadow-[0_60px_120px_-40px_rgba(15,23,42,0.7)]"
                            >
                                <div aria-hidden className={`absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gradient-to-br ${f.gradient} opacity-40 blur-3xl`} />
                                <div className="relative flex items-center gap-3">
                                    <span className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${f.gradient} text-white`}><Icon size={18} /></span>
                                    <span className="font-semibold text-white">{f.title}</span>
                                    <span className="ml-auto text-xs text-slate-500">0{active + 1} / 0{FEATURES.length}</span>
                                </div>
                                <div className="relative mt-7">{f.screen}</div>
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </div>
            </div>
        </section>
    )
}

/** Agent Mode and Chat Mode panels slide open from the middle like doors. */
function ModesCompare() {
    const ref = useRef<HTMLElement>(null)

    useGSAP(() => {
        const mm = gsap.matchMedia()
        mm.add(MQ.motion, () => {
            const tl = gsap.timeline({ scrollTrigger: { trigger: ref.current, start: 'top 75%', end: 'center 50%', scrub: 1 } })
            tl.fromTo('[data-door-left]', { xPercent: 50, rotateY: 35, opacity: 0 }, { xPercent: 0, rotateY: 0, opacity: 1, ease: 'power2.out' })
                .fromTo('[data-door-right]', { xPercent: -50, rotateY: -35, opacity: 0 }, { xPercent: 0, rotateY: 0, opacity: 1, ease: 'power2.out' }, 0)
                .fromTo('[data-door-vs]', { scale: 0, rotate: -180 }, { scale: 1, rotate: 0, ease: 'back.out(2)' }, 0.3)
        })
    }, { scope: ref })

    const modes = [
        { attr: { 'data-door-left': '' }, icon: Bot, name: 'Agent Mode', for: 'When you want it done', gradient: 'from-violet-500 to-indigo-600', items: ['A workspace built for your profession', 'Plans and runs multi-step tasks', 'Delivers plans, reports, quizzes and code', 'Progress, planner and saved tasks'] },
        { attr: { 'data-door-right': '' }, icon: MessageSquare, name: 'Chat Mode', for: 'When you just need to ask', gradient: 'from-cyan-500 to-blue-600', items: ['Fast answers to any question', 'Explain, translate, rewrite', 'Images, code and voice in chat', 'Available to every profession today'] },
    ]

    return (
        <section ref={ref} className="overflow-hidden py-28">
            <SectionHeading eyebrow="Two modes" title="Switch with one click." sub="Every IndusAI account has both. Use whichever fits the moment." />
            <div className="relative mx-auto mt-16 grid grid-cols-1 max-w-5xl gap-6 px-5 [perspective:1400px] md:grid-cols-2">
                {modes.map(m => {
                    const Icon = m.icon
                    return (
                        <div key={m.name} {...m.attr} className="relative overflow-hidden rounded-[32px] border border-slate-200 bg-white p-8 dark:border-white/10 dark:bg-white/[0.03]">
                            <div aria-hidden className={`absolute -top-20 left-1/2 h-40 w-72 -translate-x-1/2 rounded-full bg-gradient-to-r ${m.gradient} opacity-25 blur-3xl`} />
                            <span className={`relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${m.gradient} text-white shadow-lg`}><Icon size={24} /></span>
                            <h3 className="relative mt-6 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">{m.name}</h3>
                            <p className="relative mt-1 text-slate-500 dark:text-slate-400">{m.for}</p>
                            <ul className="relative mt-6 space-y-3">
                                {m.items.map(it => <li key={it} className="flex items-start gap-3 text-slate-700 dark:text-slate-200"><span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${m.gradient} text-white`}><Check size={11} strokeWidth={3} /></span>{it}</li>)}
                            </ul>
                        </div>
                    )
                })}
                <span data-door-vs className="absolute left-1/2 top-1/2 z-10 hidden h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-slate-900 text-sm font-bold text-white shadow-xl md:flex dark:bg-white dark:text-slate-900">+</span>
            </div>
        </section>
    )
}

export function FeaturesView() {
    return (
        <SiteShell>
            <PageHero
                eyebrow="Features"
                title="Everything an agent needs to"
                highlight="get real work done."
                subtitle="Research, writing, code, images and voice, working together inside one workspace built for your profession."
                actions={<><PrimaryButton href="/signup">Start for free</PrimaryButton><GhostButton href="/pricing">See pricing</GhostButton></>}
            >
                <OrbitRing />
            </PageHero>
            <ScrollStory />
            <ModesCompare />
            <section className="mx-auto max-w-[80rem] px-5 pb-4 lg:px-8">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    {[{ i: ShieldCheck, t: 'Your data, your control', d: 'Delete chats and files whenever you want.' }, { i: Send, t: 'Works in your browser', d: 'Nothing to install. Open it and start.' }, { i: ListChecks, t: 'Free to start', d: 'Try both modes on the free plan.' }].map(({ i: I, t, d }) => (
                        <div key={t} className="rounded-3xl border border-slate-200 p-6 transition-transform hover:-translate-y-1 dark:border-white/10">
                            <I size={22} className="text-sky-500" />
                            <p className="mt-4 font-semibold text-slate-900 dark:text-white">{t}</p>
                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{d}</p>
                        </div>
                    ))}
                </div>
            </section>
            <PageCTA />
        </SiteShell>
    )
}

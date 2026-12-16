'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { Check, Loader2, Sparkles, ArrowUpRight, Mail, MessageSquare } from 'lucide-react'
import { gsap, useGSAP, MQ } from '@/lib/gsap'
import { AGENT_PAGES } from '@/lib/agents'
import { AGENT_LINKS, type AgentSlug } from '@/lib/site'
import { SiteShell, PageHero, SectionHeading, PrimaryButton, GhostButton, PageCTA } from '@/components/site/SiteShell'
import { TiltCard, Faq, SuccessCheck } from '@/components/site/ui'
import { RobotMascot } from '@/components/agent/RobotMascot'

/** 3D agent window that types a task, ticks off steps and shows the result, cycling through examples. */
function AgentConsole({ slug }: { slug: AgentSlug }) {
    const agent = AGENT_PAGES[slug]
    const [taskIndex, setTaskIndex] = useState(0)
    const [typed, setTyped] = useState(0)
    const [done, setDone] = useState(0)
    const task = agent.tasks[taskIndex]

    useEffect(() => {
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        if (reduce) { setTyped(task.prompt.length); setDone(task.steps.length + 1); return }
        setTyped(0); setDone(0)
        let t = 0
        const timers: number[] = []
        for (let i = 1; i <= task.prompt.length; i++) timers.push(window.setTimeout(() => setTyped(i), (t += 38)))
        t += 400
        for (let s = 1; s <= task.steps.length + 1; s++) timers.push(window.setTimeout(() => setDone(s), (t += 750)))
        timers.push(window.setTimeout(() => setTaskIndex(i => (i + 1) % agent.tasks.length), t + 2600))
        return () => timers.forEach(clearTimeout)
    }, [taskIndex, task, agent.tasks.length])

    const Icon = AGENT_LINKS.find(a => a.slug === slug)!.icon

    return (
        <TiltCard max={8} className="relative">
            <div aria-hidden className={`absolute -inset-8 rounded-[48px] bg-gradient-to-br ${agent.gradient} opacity-25 blur-3xl`} />
            <div className="relative overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_50px_100px_-40px_rgba(15,23,42,0.5)] dark:border-white/10 dark:bg-[#0f0d24]">
                <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-3.5 dark:border-white/10">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-400" /><span className="h-2.5 w-2.5 rounded-full bg-amber-400" /><span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                    <span className="ml-3 text-xs font-medium text-slate-500 dark:text-slate-400">IndusAI · {agent.name}</span>
                    <span className={`ml-auto flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br ${agent.gradient} text-white`}><Icon size={14} /></span>
                </div>
                <div className="space-y-4 p-5 [transform:translateZ(40px)]">
                    <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-white/10 dark:bg-white/5">
                        <Sparkles size={16} className="shrink-0 text-sky-500" />
                        <p className="min-h-[1.25rem] text-sm text-slate-800 dark:text-slate-100">
                            {task.prompt.slice(0, typed)}
                            {typed < task.prompt.length && <span className="ml-0.5 inline-block h-4 w-0.5 translate-y-0.5 animate-pulse bg-sky-500" />}
                        </p>
                    </div>
                    <ul className="space-y-2.5">
                        {task.steps.map((s, i) => {
                            const state = done > i + 1 || done > task.steps.length ? 'done' : done === i + 1 ? 'busy' : 'todo'
                            return (
                                <li key={s} className={`flex items-center gap-3 text-sm transition-opacity duration-300 ${state === 'todo' ? 'opacity-40' : 'opacity-100'}`}>
                                    <span className={`flex h-6 w-6 items-center justify-center rounded-full ${state === 'done' ? `bg-gradient-to-br ${agent.gradient} text-white` : 'border border-slate-200 dark:border-white/15'}`}>
                                        {state === 'done' ? <Check size={13} strokeWidth={3} /> : state === 'busy' ? <Loader2 size={13} className="animate-spin text-sky-500" /> : null}
                                    </span>
                                    <span className="text-slate-700 dark:text-slate-200">{s}</span>
                                </li>
                            )
                        })}
                    </ul>
                    <div className="h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
                        <motion.div className={`h-full bg-gradient-to-r ${agent.gradient}`} animate={{ width: `${Math.min(done / task.steps.length, 1) * 100}%` }} transition={{ duration: 0.6 }} />
                    </div>
                    <div className="h-14">
                        <AnimatePresence mode="wait">
                            {done > task.steps.length && (
                                <motion.div key={taskIndex} initial={{ opacity: 0, y: 14, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -10 }}
                                    className="flex items-center gap-3 rounded-2xl bg-slate-900 px-4 py-3 text-white dark:bg-white dark:text-slate-900">
                                    <Check size={16} className="text-emerald-400 dark:text-emerald-600" />
                                    <span className="text-sm font-semibold">{task.result}</span>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>
            <RobotMascot variant="bust" className="absolute -right-6 -top-16 hidden h-24 w-24 [transform:translateZ(80px)] sm:block" />
        </TiltCard>
    )
}

/** Capability cards that stick and stack on top of each other while scrolling. */
function StackedCapabilities({ slug }: { slug: AgentSlug }) {
    const agent = AGENT_PAGES[slug]
    const ref = useRef<HTMLElement>(null)

    useGSAP(() => {
        const mm = gsap.matchMedia()
        mm.add(MQ.desktopMotion, () => {
            const cards = gsap.utils.toArray<HTMLElement>('[data-stack-card]')
            cards.forEach((card, i) => {
                const next = cards[i + 1]
                if (!next) return
                gsap.to(card, {
                    scale: 0.9, opacity: 0.35, rotateX: 8, ease: 'none',
                    scrollTrigger: { trigger: next, start: 'top 85%', end: 'top 25%', scrub: true },
                })
            })
        })
    }, { scope: ref })

    return (
        <section ref={ref} className="relative bg-[#f7f8fc] py-28 dark:bg-[#0a0920]">
            <div className="mx-auto grid grid-cols-1 max-w-[80rem] gap-14 px-5 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
                <div className="lg:sticky lg:top-32 lg:h-fit">
                    <SectionHeading center={false} eyebrow="What it does" title={`Built around the way ${agent.people} work.`} sub="Six things your agent handles from start to finish, so you only review the result." />
                </div>
                <div className="space-y-6 [perspective:1200px]">
                    {agent.capabilities.map((c, i) => {
                        const Icon = c.icon
                        return (
                            <div key={c.title} data-stack-card style={{ top: `${120 + i * 14}px` }}
                                className="relative overflow-hidden rounded-[28px] border border-slate-200 bg-white p-8 shadow-[0_30px_60px_-35px_rgba(15,23,42,0.4)] [transform-origin:50%_0%] lg:sticky dark:border-white/10 dark:bg-[#100e26]">
                                <div aria-hidden className={`absolute -right-16 -top-16 h-48 w-48 rounded-full bg-gradient-to-br ${agent.gradient} opacity-20 blur-2xl`} />
                                <div className="relative flex items-start gap-6">
                                    <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${agent.gradient} text-white shadow-lg`}><Icon size={24} /></span>
                                    <div>
                                        <p className="text-sm font-semibold text-slate-400">0{i + 1}</p>
                                        <h3 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{c.title}</h3>
                                        <p className="mt-2 leading-relaxed text-slate-600 dark:text-slate-400">{c.text}</p>
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>
        </section>
    )
}

/** Prompt chips fly in from scattered 3D positions and assemble into a cloud. */
function PromptCloud({ slug }: { slug: AgentSlug }) {
    const agent = AGENT_PAGES[slug]
    const ref = useRef<HTMLElement>(null)

    useGSAP(() => {
        const mm = gsap.matchMedia()
        mm.add(MQ.motion, () => {
            gsap.from('[data-chip]', {
                x: () => gsap.utils.random(-500, 500),
                y: () => gsap.utils.random(-260, 260),
                z: () => gsap.utils.random(-900, 300),
                rotationX: () => gsap.utils.random(-90, 90),
                rotationY: () => gsap.utils.random(-90, 90),
                opacity: 0,
                ease: 'power2.out',
                stagger: { each: 0.02, from: 'random' },
                scrollTrigger: { trigger: ref.current, start: 'top 90%', end: 'center 55%', scrub: 1 },
            })
        })
    }, { scope: ref })

    return (
        <section ref={ref} className="relative overflow-hidden py-28">
            <SectionHeading eyebrow="Just ask" title="One sentence is all it needs." sub="A few things people ask their agent every day." />
            <div className="mx-auto mt-14 flex max-w-5xl flex-wrap justify-center gap-3 px-5 [perspective:1000px]">
                {agent.prompts.map(p => (
                    <span key={p} data-chip className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-medium text-slate-700 shadow-sm transition-all hover:-translate-y-1 hover:border-sky-300 hover:shadow-lg dark:border-white/10 dark:bg-white/5 dark:text-slate-200">
                        <MessageSquare size={14} className="text-sky-500" />{p}
                    </span>
                ))}
            </div>
        </section>
    )
}

function Waitlist({ slug }: { slug: AgentSlug }) {
    const agent = AGENT_PAGES[slug]
    const [email, setEmail] = useState('')
    const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle')
    const [error, setError] = useState('')

    const submit = async (e: React.FormEvent) => {
        e.preventDefault()
        setState('sending'); setError('')
        try {
            const res = await fetch('/api/waitlist', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, profession: slug }) })
            const data = await res.json()
            if (!res.ok) throw new Error(data.error || 'Something went wrong')
            setState('done')
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Something went wrong'); setState('error')
        }
    }

    return (
        <section id="waitlist" className="scroll-mt-28 px-5 py-24 lg:px-8">
            <TiltCard max={4} className="mx-auto max-w-4xl">
                <div className={`relative overflow-hidden rounded-[36px] bg-gradient-to-br ${agent.gradient} p-px`}>
                    <div className="relative rounded-[35px] bg-white px-6 py-14 text-center sm:px-14 dark:bg-[#0f0d24]">
                        <div aria-hidden className={`absolute left-1/2 top-0 h-40 w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-r ${agent.gradient} opacity-30 blur-3xl`} />
                        <span className={`relative mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${agent.gradient} text-white shadow-lg`}><Mail size={24} /></span>
                        <h2 className="relative mt-6 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">Be first to use the {agent.name}</h2>
                        <p className="relative mx-auto mt-3 max-w-lg text-slate-600 dark:text-slate-400">It is being built right now. Leave your email and we will write to you the day it opens. No spam.</p>
                        <AnimatePresence mode="wait">
                            {state === 'done' ? (
                                <motion.div key="done" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="relative mt-8 flex flex-col items-center gap-3">
                                    <SuccessCheck className="h-14 w-14 text-emerald-500" />
                                    <p className="font-semibold text-slate-900 dark:text-white">You are on the list. We will be in touch.</p>
                                </motion.div>
                            ) : (
                                <motion.form key="form" onSubmit={submit} exit={{ opacity: 0, y: -10 }} className="relative mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row">
                                    <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" aria-label="Email address"
                                        className="h-13 flex-1 rounded-full border border-slate-200 bg-white px-5 text-[15px] text-slate-900 outline-none transition-all focus:border-sky-500 focus:ring-4 focus:ring-sky-500/15 dark:border-white/10 dark:bg-white/5 dark:text-white" />
                                    <button disabled={state === 'sending'} className={`h-13 rounded-full bg-gradient-to-r ${agent.gradient} px-7 font-semibold text-white shadow-lg transition-transform hover:scale-[1.03] disabled:opacity-70`}>
                                        {state === 'sending' ? <Loader2 size={18} className="mx-auto animate-spin" /> : 'Join waitlist'}
                                    </button>
                                </motion.form>
                            )}
                        </AnimatePresence>
                        {state === 'error' && <p className="relative mt-3 text-sm text-rose-500">{error}</p>}
                        <p className="relative mt-6 text-sm text-slate-500">Can’t wait? <Link href="/signup" className="font-semibold text-sky-600 hover:underline dark:text-cyan-300">Chat Mode is free today</Link>.</p>
                    </div>
                </div>
            </TiltCard>
        </section>
    )
}

function OtherAgents({ slug }: { slug: AgentSlug }) {
    return (
        <section className="mx-auto max-w-[80rem] px-5 pb-10 lg:px-8">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Other agents on IndusAI</h2>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {AGENT_LINKS.filter(a => a.slug !== slug).map(a => {
                    const Icon = a.icon
                    return (
                        <TiltCard key={a.slug} max={12}>
                            <Link href={`/agents/${a.slug}`} className="relative block overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-white/[0.03]">
                                <span className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${a.gradient} text-white`}><Icon size={20} /></span>
                                <p className="mt-5 font-semibold text-slate-900 dark:text-white">{a.label}</p>
                                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{a.short}</p>
                                <ArrowUpRight size={18} className="absolute right-5 top-5 text-slate-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                            </Link>
                        </TiltCard>
                    )
                })}
            </div>
        </section>
    )
}

export function AgentPageView({ slug }: { slug: AgentSlug }) {
    const agent = AGENT_PAGES[slug]
    return (
        <SiteShell>
            <PageHero
                split
                eyebrow={`${agent.name} · ${agent.live ? 'Live now' : 'Coming soon'}`}
                title={agent.title}
                highlight={agent.highlight}
                subtitle={agent.subtitle}
                actions={agent.live
                    ? <><PrimaryButton href="/signup">Start for free</PrimaryButton><GhostButton href="/login">Log in</GhostButton></>
                    : <><PrimaryButton href="#waitlist">Join the waitlist</PrimaryButton><GhostButton href="/signup">Try Chat Mode</GhostButton></>}
            >
                <AgentConsole slug={slug} />
            </PageHero>
            <StackedCapabilities slug={slug} />
            <PromptCloud slug={slug} />
            {agent.live ? <PageCTA title={`Your ${agent.name} is ready.`} sub="Sign up, choose your profession and give it the first task." /> : <Waitlist slug={slug} />}
            <section className="mx-auto max-w-3xl px-5 pb-24">
                <h2 className="mb-8 text-center text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Questions</h2>
                <Faq items={agent.faq} />
            </section>
            <OtherAgents slug={slug} />
            <div className="h-20" />
        </SiteShell>
    )
}

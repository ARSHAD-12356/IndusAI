'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Rocket, Bot, MessageSquare, UserCog, ShieldCheck, Plus, X, type LucideIcon } from 'lucide-react'
import { gsap, useGSAP, MQ } from '@/lib/gsap'
import { SiteShell, HeroBackdrop, PageCTA } from '@/components/site/SiteShell'

type Article = { q: string; a: string }
const CATEGORIES: { id: string; title: string; icon: LucideIcon; gradient: string; articles: Article[] }[] = [
    {
        id: 'start', title: 'Getting started', icon: Rocket, gradient: 'from-violet-500 to-indigo-500', articles: [
            { q: 'How do I create an account?', a: 'Click “Get started” at the top of any page, enter your name, email and password, choose your profession and you are in.' },
            { q: 'Why do you ask for my profession?', a: 'Your profession decides which agent and workspace you see in Agent Mode. Students get the Student Agent today; other professions get theirs as they launch.' },
            { q: 'Is IndusAI free?', a: 'Yes, there is a free plan with Chat Mode and the Student Agent. See the Pricing page for paid plans.' },
        ],
    },
    {
        id: 'agent', title: 'Agent Mode', icon: Bot, gradient: 'from-cyan-500 to-blue-600', articles: [
            { q: 'How do I open Agent Mode?', a: 'In your dashboard, use the “Agent Mode | Chat Mode” toggle at the top of the screen and choose Agent Mode.' },
            { q: 'How do I give my agent a task?', a: 'Type the task in the box under the greeting, or click one of the action cards to start from a template, then press send.' },
            { q: 'Why is Agent Mode empty for my profession?', a: 'Agents for doctors, engineers, teachers and business are still being built. You can use Chat Mode now and join the waitlist on your agent’s page.' },
            { q: 'Where do my agent tasks go?', a: 'Each task opens as a chat and also shows up under Recent Tasks in Agent Mode, so you can come back to it.' },
        ],
    },
    {
        id: 'chat', title: 'Chat Mode', icon: MessageSquare, gradient: 'from-fuchsia-500 to-pink-500', articles: [
            { q: 'What can I do in Chat Mode?', a: 'Ask questions, get explanations, write and fix code, translate, summarise and brainstorm, for any profession.' },
            { q: 'Can I use my voice?', a: 'Yes. Click the microphone in the message box and speak. Your browser will ask for microphone permission the first time.' },
            { q: 'How do I start a new chat?', a: 'Click “New chat” in the left sidebar. Your previous chats stay in the sidebar.' },
        ],
    },
    {
        id: 'account', title: 'Account & billing', icon: UserCog, gradient: 'from-amber-500 to-orange-500', articles: [
            { q: 'How do I change my name or settings?', a: 'Open Settings from the sidebar in your dashboard and edit your profile.' },
            { q: 'How do I upgrade or cancel a plan?', a: 'Plans can be changed from your account. If you need help with a payment, contact us and choose the Billing topic.' },
            { q: 'Can I get a refund?', a: 'Refunds follow our Refund Policy. Contact us with the Billing topic and we will help.' },
        ],
    },
    {
        id: 'privacy', title: 'Privacy & data', icon: ShieldCheck, gradient: 'from-emerald-500 to-teal-500', articles: [
            { q: 'What data does IndusAI store?', a: 'Your account details (name, email, profession) and your chats, so you can return to them. Details are in our Privacy Policy.' },
            { q: 'How do I delete a chat?', a: 'Open the chat menu in the sidebar and choose Delete. Deleted chats cannot be recovered.' },
            { q: 'How do I delete my account?', a: 'Contact us from the Contact page with the Support topic and we will delete your account and data.' },
        ],
    },
]

const PLACEHOLDERS = ['How do I open Agent Mode?', 'Is IndusAI free?', 'How do I delete a chat?', 'Can I use my voice?']

export function HelpView() {
    const [query, setQuery] = useState('')
    const [ph, setPh] = useState(0)
    const [open, setOpen] = useState<string | null>(null)
    const ref = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const t = window.setInterval(() => setPh(i => (i + 1) % PLACEHOLDERS.length), 2800)
        return () => window.clearInterval(t)
    }, [])

    useGSAP(() => {
        const mm = gsap.matchMedia()
        mm.add(MQ.motion, () => {
            gsap.from('[data-help-head] > *', { y: 40, opacity: 0, stagger: 0.1, duration: 1, ease: 'power3.out' })
            // category tiles tip over like dominoes into place
            gsap.from('[data-tile]', { rotateX: 90, y: -40, opacity: 0, transformOrigin: '50% 0%', stagger: 0.09, duration: 0.9, ease: 'back.out(1.6)', delay: 0.4 })
        })
    }, { scope: ref })

    const q = query.trim().toLowerCase()
    const results = useMemo(() => {
        if (!q) return []
        return CATEGORIES.flatMap(c => c.articles.filter(a => (a.q + ' ' + a.a).toLowerCase().includes(q)).map(a => ({ ...a, cat: c })))
    }, [q])

    return (
        <SiteShell>
            <div ref={ref}>
                <section className="relative overflow-hidden pb-16 pt-16 lg:pt-24">
                    <HeroBackdrop glow="from-emerald-400/25 via-cyan-500/25 to-blue-500/25" />
                    <div data-help-head className="relative mx-auto max-w-3xl px-5 text-center">
                        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-sky-600 dark:text-cyan-300">Help Center</p>
                        <h1 className="mt-5 text-5xl font-bold tracking-tight text-slate-900 sm:text-6xl dark:text-white">How can we help?</h1>
                        <div className="relative mx-auto mt-10 max-w-2xl">
                            <div aria-hidden className="absolute -inset-1 rounded-full bg-gradient-to-r from-cyan-500 via-blue-500 to-violet-500 opacity-40 blur-lg" />
                            <div className="relative flex items-center gap-3 rounded-full border border-slate-200 bg-white px-6 py-4 shadow-xl dark:border-white/10 dark:bg-[#0f0d24]">
                                <Search size={20} className="text-slate-400" />
                                <div className="relative flex-1">
                                    <input value={query} onChange={e => setQuery(e.target.value)} aria-label="Search help articles" className="w-full bg-transparent text-lg text-slate-900 outline-none dark:text-white" />
                                    {!query && (
                                        <AnimatePresence mode="wait">
                                            <motion.span key={ph} initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12, opacity: 0 }} className="pointer-events-none absolute inset-0 flex items-center text-lg text-slate-400">{PLACEHOLDERS[ph]}</motion.span>
                                        </AnimatePresence>
                                    )}
                                </div>
                                {query && <button onClick={() => setQuery('')} aria-label="Clear search" className="text-slate-400 hover:text-slate-700"><X size={18} /></button>}
                            </div>
                        </div>
                    </div>
                </section>

                <section className="mx-auto max-w-[80rem] px-5 pb-24 lg:px-8">
                    <AnimatePresence mode="wait">
                        {q ? (
                            <motion.div key="results" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mx-auto max-w-3xl">
                                <p className="mb-5 text-sm text-slate-500">{results.length} result{results.length === 1 ? '' : 's'} for “{query}”</p>
                                <div className="space-y-3">
                                    {results.map((r, i) => {
                                        const Icon = r.cat.icon
                                        return (
                                            <motion.div key={r.q} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-white/[0.03]">
                                                <p className="flex items-center gap-2 text-xs font-semibold text-slate-500"><Icon size={13} /> {r.cat.title}</p>
                                                <p className="mt-2 font-semibold text-slate-900 dark:text-white">{r.q}</p>
                                                <p className="mt-1 text-slate-600 dark:text-slate-400">{r.a}</p>
                                            </motion.div>
                                        )
                                    })}
                                    {results.length === 0 && <p className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-slate-500 dark:border-white/15">No answers found. <Link href="/contact" className="font-semibold text-sky-600 dark:text-cyan-300">Ask us directly</Link>.</p>}
                                </div>
                            </motion.div>
                        ) : (
                            <motion.div key="cats" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid grid-cols-1 gap-5 [perspective:1200px] md:grid-cols-2 lg:grid-cols-3">
                                {CATEGORIES.map(c => {
                                    const Icon = c.icon
                                    return (
                                        <div key={c.id} data-tile className="rounded-[28px] border border-slate-200 bg-white p-6 transition-shadow hover:shadow-[0_30px_60px_-30px_rgba(15,23,42,0.35)] dark:border-white/10 dark:bg-white/[0.03]">
                                            <div className="flex items-center gap-3">
                                                <span className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${c.gradient} text-white shadow-md`}><Icon size={20} /></span>
                                                <div>
                                                    <h2 className="font-bold text-slate-900 dark:text-white">{c.title}</h2>
                                                    <p className="text-xs text-slate-500">{c.articles.length} articles</p>
                                                </div>
                                            </div>
                                            <ul className="mt-5 divide-y divide-slate-100 dark:divide-white/5">
                                                {c.articles.map(a => {
                                                    const isOpen = open === a.q
                                                    return (
                                                        <li key={a.q}>
                                                            <button onClick={() => setOpen(isOpen ? null : a.q)} aria-expanded={isOpen} className="flex w-full items-center justify-between gap-3 py-3 text-left text-sm font-medium text-slate-700 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white">
                                                                {a.q}<Plus size={15} className={`shrink-0 transition-transform ${isOpen ? 'rotate-45 text-sky-500' : ''}`} />
                                                            </button>
                                                            <AnimatePresence initial={false}>
                                                                {isOpen && (
                                                                    <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden pb-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{a.a}</motion.p>
                                                                )}
                                                            </AnimatePresence>
                                                        </li>
                                                    )
                                                })}
                                            </ul>
                                        </div>
                                    )
                                })}
                                <Link href="/contact" data-tile className="group flex flex-col justify-between rounded-[28px] bg-gradient-to-br from-[#120b3a] via-[#1d1250] to-[#2a1466] p-6 text-white">
                                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">Still stuck?</p>
                                    <div>
                                        <p className="text-2xl font-bold leading-tight">Talk to a real person.</p>
                                        <p className="mt-2 text-sm text-slate-300">Send us a message and we will help.</p>
                                        <span className="mt-6 inline-flex rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 transition-transform group-hover:scale-105">Contact us</span>
                                    </div>
                                </Link>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </section>
            </div>
            <PageCTA />
        </SiteShell>
    )
}

'use client'

import { useRef } from 'react'
import { Bot, MessageSquare, Sparkles, BookOpen, Calculator, PenLine, Search, Send, CalendarDays } from 'lucide-react'
import { gsap, useGSAP, MQ } from '@/lib/gsap'
import { RobotMascot } from '@/components/agent/RobotMascot'
import { LogoMark } from '@/components/brand/Logo'

/** Miniature of the real Agent Mode dashboard. */
function AgentView() {
    return (
        <div className="flex h-full">
            <aside className="hidden w-44 shrink-0 flex-col gap-1.5 bg-gradient-to-b from-[#0d0b24] to-[#151036] p-3 sm:flex">
                <div className="mb-3 flex items-center gap-2 px-1"><LogoMark size={18} /><span className="text-xs font-bold text-white">IndusAI</span></div>
                {['Home', 'AI Agent', 'Study Hub', 'Assignments', 'Exams', 'Research Lab', 'Calendar'].map((l, i) => (
                    <span key={l} className={`rounded-md px-2 py-1.5 text-[10px] ${i === 0 ? 'bg-gradient-to-r from-indigo-500 to-violet-500 text-white' : 'text-slate-400'}`}>{l}</span>
                ))}
            </aside>
            <div className="min-w-0 flex-1 space-y-3 overflow-hidden bg-[#f6f6fb] p-4">
                <p className="text-sm font-bold text-slate-900">Good morning, Aarav! 👋</p>
                <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-[#120b3a] via-[#1d1250] to-[#2a1466] p-4">
                    <p className="text-base font-bold leading-tight text-white">Your All-in-One<br /><span className="text-violet-300">AI</span> Student Agent</p>
                    <RobotMascot variant="bust" className="absolute -bottom-2 right-4 h-20 w-20" />
                </div>
                <div className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-[10px] text-slate-400 shadow-sm"><Sparkles size={11} className="text-violet-500" /> Give me a task to complete… <Send size={11} className="ml-auto text-violet-500" /></div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {[{ i: BookOpen, t: 'Study Anything', c: 'text-violet-500 bg-violet-50' }, { i: Calculator, t: 'Solve Problems', c: 'text-emerald-500 bg-emerald-50' }, { i: PenLine, t: 'Write & Improve', c: 'text-blue-500 bg-blue-50' }, { i: Search, t: 'Research Deep', c: 'text-fuchsia-500 bg-fuchsia-50' }].map(({ i: I, t, c }) => (
                        <div key={t} className="rounded-lg border border-slate-200 bg-white p-2">
                            <span className={`flex h-6 w-6 items-center justify-center rounded-md ${c}`}><I size={12} /></span>
                            <p className="mt-1.5 text-[9px] font-semibold text-slate-800">{t}</p>
                        </div>
                    ))}
                </div>
                <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-lg border border-slate-200 bg-white p-2.5"><p className="text-[9px] font-semibold text-slate-800">Daily Planner</p><div className="mt-1.5 h-2 rounded bg-emerald-100" /><div className="mt-1 h-2 w-3/4 rounded bg-amber-100" /></div>
                    <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-2.5"><span className="h-8 w-8 rounded-full border-4 border-violet-500 border-r-slate-100" /><p className="text-[9px] font-semibold text-slate-800">76% this week</p></div>
                </div>
            </div>
        </div>
    )
}

/** Miniature of Chat Mode. */
function ChatView() {
    return (
        <div className="flex h-full flex-col bg-white p-5 dark:bg-[#0f0d22]">
            <div className="mx-auto w-full max-w-lg flex-1 space-y-3">
                <div className="ml-auto w-fit rounded-2xl bg-slate-100 px-3 py-2 text-[11px] text-slate-800 dark:bg-white/10 dark:text-slate-100">What is quantum computing?</div>
                <div className="space-y-1.5 rounded-2xl bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-700 dark:bg-white/5 dark:text-slate-300">
                    <p><b>Quantum computing</b> uses qubits, which can be 0 and 1 at the same time…</p>
                    <div className="h-1.5 w-11/12 rounded bg-slate-200 dark:bg-white/10" />
                    <div className="h-1.5 w-4/5 rounded bg-slate-200 dark:bg-white/10" />
                    <div className="h-1.5 w-2/3 rounded bg-slate-200 dark:bg-white/10" />
                </div>
                <div className="ml-auto w-fit rounded-2xl bg-slate-100 px-3 py-2 text-[11px] text-slate-800 dark:bg-white/10 dark:text-slate-100">Explain it like I’m 12 🙂</div>
            </div>
            <div className="mx-auto mt-3 flex w-full max-w-lg items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-[11px] text-slate-400 dark:border-white/10">Ask anything… <Send size={12} className="ml-auto text-blue-500" /></div>
        </div>
    )
}

export function WorkspaceZoom() {
    const section = useRef<HTMLElement>(null)

    useGSAP(() => {
        const mm = gsap.matchMedia()

        mm.add(MQ.desktopMotion, () => {
            const tl = gsap.timeline({
                scrollTrigger: { trigger: section.current, start: 'top top', end: '+=180%', pin: true, scrub: 1 },
            })
            tl.fromTo('[data-ws-window]', { scale: 0.55, rotateX: 38, yPercent: 18, borderRadius: 40 }, { scale: 1, rotateX: 0, yPercent: 0, borderRadius: 20, ease: 'power2.out', duration: 1 })
                .to('[data-ws-heading]', { scale: 0.8, opacity: 0, yPercent: -40, ease: 'power2.in', duration: 0.6 }, 0)
                .fromTo('[data-ws-glow]', { scale: 0.4, opacity: 0 }, { scale: 1.2, opacity: 1, duration: 1 }, 0)
                // then flip Agent → Chat
                .to('[data-ws-agent]', { opacity: 0, scale: 0.96, duration: 0.35 }, 1.25)
                .fromTo('[data-ws-chat]', { opacity: 0, scale: 1.04 }, { opacity: 1, scale: 1, duration: 0.35 }, 1.3)
                .to('[data-ws-pill]', { xPercent: 100, duration: 0.3, ease: 'power2.inOut' }, 1.25)
                .to('[data-ws-label-agent]', { color: '#94a3b8', duration: 0.2 }, 1.3)
                .to('[data-ws-label-chat]', { color: '#0f172a', duration: 0.2 }, 1.3)
                .to('[data-ws-caption-a]', { opacity: 0, y: -10, duration: 0.25 }, 1.25)
                .fromTo('[data-ws-caption-c]', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.25 }, 1.35)
                .to({}, { duration: 0.4 })
        })
    }, { scope: section })

    return (
        <section id="workspace" ref={section} className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-white px-5 py-24 lg:h-screen lg:py-0 dark:bg-[#07061a]">
            <div data-ws-glow aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-[70vh] w-[70vw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-r from-indigo-500/25 via-violet-500/25 to-fuchsia-500/25 blur-[120px]" />

            <div data-ws-heading className="relative z-10 text-center lg:absolute lg:top-[12vh]">
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-violet-600 dark:text-violet-300">The workspace</p>
                <h2 className="mt-4 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-7xl dark:text-white">One workspace.<br /><span className="bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 bg-clip-text text-transparent">Two modes.</span></h2>
            </div>

            <div className="relative z-10 mt-12 w-full max-w-5xl [perspective:1800px] lg:mt-0">
                <div data-ws-window className="relative overflow-hidden rounded-[20px] border border-slate-200 bg-white shadow-[0_60px_140px_-40px_rgba(76,29,149,0.55)] [transform-origin:50%_100%] dark:border-white/10 dark:bg-[#0f0d22]">
                    {/* window bar with the mode toggle */}
                    <div className="flex items-center gap-2 border-b border-slate-200 px-4 py-3 dark:border-white/10">
                        <span className="h-2.5 w-2.5 rounded-full bg-rose-400" /><span className="h-2.5 w-2.5 rounded-full bg-amber-400" /><span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                        <div className="relative mx-auto flex rounded-full bg-slate-100 p-1 text-[11px] font-medium dark:bg-white/10">
                            <span data-ws-pill className="absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-white shadow-sm dark:bg-white/90" />
                            <span data-ws-label-agent className="relative flex w-24 items-center justify-center gap-1 py-1 text-slate-900"><Bot size={12} /> Agent Mode</span>
                            <span data-ws-label-chat className="relative flex w-24 items-center justify-center gap-1 py-1 text-slate-400"><MessageSquare size={12} /> Chat Mode</span>
                        </div>
                        <CalendarDays size={14} className="text-slate-300" />
                    </div>
                    <div className="relative h-[52vh] max-h-[520px] min-h-[340px]">
                        <div data-ws-agent className="absolute inset-0"><AgentView /></div>
                        <div data-ws-chat className="absolute inset-0 opacity-0"><ChatView /></div>
                    </div>
                </div>

                <div className="relative mt-8 h-14 text-center">
                    <p data-ws-caption-a className="absolute inset-x-0 text-sm text-slate-600 sm:text-base dark:text-slate-300"><b className="text-slate-900 dark:text-white">Agent Mode</b> — a full workspace built for your profession that finishes tasks for you.</p>
                    <p data-ws-caption-c className="absolute inset-x-0 text-sm text-slate-600 opacity-0 sm:text-base dark:text-slate-300"><b className="text-slate-900 dark:text-white">Chat Mode</b> — fast answers and conversations whenever you just need to ask.</p>
                </div>
            </div>
        </section>
    )
}

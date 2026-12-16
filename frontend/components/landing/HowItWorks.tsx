'use client'

import { useRef, type ComponentType } from 'react'
import { MessageSquareText, ListChecks, Cpu, PackageCheck, Check, Globe, FileText, Sparkles } from 'lucide-react'
import { gsap, useGSAP, MQ } from '@/lib/gsap'

type Icon = ComponentType<{ size?: number; className?: string; strokeWidth?: number }>

const STEPS: { no: string; title: string; text: string; icon: Icon; visual: React.ReactNode }[] = [
    {
        no: '01', title: 'Describe the outcome', icon: MessageSquareText,
        text: 'Type one sentence, or say it out loud. No prompt engineering, no templates. Just what you want done.',
        visual: (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/5">
                <p className="text-[11px] font-medium text-slate-400">You</p>
                <p className="mt-1 text-sm text-slate-800 dark:text-slate-100">“Prepare me for my chemistry test on Monday.”</p>
            </div>
        ),
    },
    {
        no: '02', title: 'The agent makes a plan', icon: ListChecks,
        text: 'IndusAI breaks the goal into clear steps and shows you the plan before it starts, so you stay in control.',
        visual: (
            <div className="space-y-2">
                {['Review chapters 4–6', 'Find weak topics', 'Build practice set', 'Schedule revision'].map((s, i) => (
                    <div key={s} className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-[13px] text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200">
                        <span className="text-[11px] font-semibold text-violet-500">{i + 1}</span>{s}
                    </div>
                ))}
            </div>
        ),
    },
    {
        no: '03', title: 'It does the work', icon: Cpu,
        text: 'Research, writing, code and calculations run step by step, with sources and reasoning you can check.',
        visual: (
            <div className="space-y-2">
                {[{ i: Globe, t: 'Searched 14 sources' }, { i: FileText, t: 'Read your class notes' }, { i: Sparkles, t: 'Generated 25 questions' }].map(({ i: I, t }) => (
                    <div key={t} className="flex items-center gap-2.5 rounded-xl bg-slate-900 px-3 py-2 text-[13px] text-slate-200 dark:bg-white/10">
                        <I size={14} className="text-cyan-300" />{t}
                        <Check size={14} className="ml-auto text-emerald-400" />
                    </div>
                ))}
            </div>
        ),
    },
    {
        no: '04', title: 'You get finished work', icon: PackageCheck,
        text: 'Not a wall of text: a study plan, a report, a fix, a deck. Ready to use, share or refine with one reply.',
        visual: (
            <div className="rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 p-px">
                <div className="rounded-[15px] bg-white p-4 dark:bg-[#0d0b22]">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">Chemistry test pack ✓</p>
                    <p className="mt-1 text-[12px] text-slate-500 dark:text-slate-400">3-day plan · 25 MCQs · formula sheet</p>
                </div>
            </div>
        ),
    },
]

export function HowItWorks() {
    const section = useRef<HTMLElement>(null)

    useGSAP(() => {
        const mm = gsap.matchMedia()
        mm.add(MQ.motion, () => {
            // headline words brighten one by one as you scroll
            gsap.fromTo('[data-how-word]', { opacity: 0.12 }, {
                opacity: 1, stagger: 0.1, ease: 'none',
                scrollTrigger: { trigger: '[data-how-title]', start: 'top 85%', end: 'bottom 45%', scrub: true },
            })

            // the timeline line draws itself
            gsap.fromTo('[data-how-line]', { scaleY: 0 }, {
                scaleY: 1, ease: 'none',
                scrollTrigger: { trigger: '[data-how-steps]', start: 'top 60%', end: 'bottom 70%', scrub: true },
            })

            gsap.utils.toArray<HTMLElement>('[data-how-step]').forEach((step, i) => {
                const fromLeft = i % 2 === 0
                const tl = gsap.timeline({ scrollTrigger: { trigger: step, start: 'top 78%', toggleActions: 'play none none reverse' } })
                tl.from(step.querySelector('[data-how-dot]'), { scale: 0, duration: 0.5, ease: 'back.out(3)' })
                    .from(step.querySelector('[data-how-card]'), { x: fromLeft ? -90 : 90, rotateY: fromLeft ? 25 : -25, opacity: 0, duration: 1, ease: 'power3.out' }, '<0.05')
                    .from(step.querySelector('[data-how-visual]'), { y: 40, scale: 0.92, opacity: 0, duration: 0.9, ease: 'power3.out' }, '<0.15')
            })
        })
    }, { scope: section })

    const title = 'From one sentence to finished work.'

    return (
        <section id="how-it-works" ref={section} className="relative overflow-hidden bg-[#f7f7fc] py-28 lg:py-36 dark:bg-[#0a0920]">
            <div aria-hidden className="pointer-events-none absolute inset-0 opacity-60 [background-image:radial-gradient(rgba(99,102,241,0.18)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_40%,black,transparent)]" />

            <div className="relative mx-auto max-w-6xl px-5 lg:px-8">
                <p className="text-center text-xs font-semibold uppercase tracking-[0.25em] text-violet-600 dark:text-violet-300">How it works</p>
                <h2 data-how-title className="mx-auto mt-4 max-w-3xl text-center text-4xl font-bold leading-[1.08] tracking-tight text-slate-900 sm:text-5xl lg:text-6xl dark:text-white">
                    {title.split(' ').map((w, i) => <span key={i} data-how-word className="inline-block">{w}&nbsp;</span>)}
                </h2>

                <div data-how-steps className="relative mt-20 [perspective:1200px]">
                    {/* centre line */}
                    <div className="absolute bottom-0 left-5 top-0 w-px bg-slate-200 lg:left-1/2 dark:bg-white/10">
                        <div data-how-line className="h-full w-px origin-top bg-gradient-to-b from-indigo-500 via-violet-500 to-fuchsia-500" />
                    </div>

                    <div className="space-y-16 lg:space-y-24">
                        {STEPS.map((s, i) => {
                            const Icon = s.icon
                            const left = i % 2 === 0
                            return (
                                <div key={s.no} data-how-step className="relative grid grid-cols-1 items-center gap-8 pl-14 lg:grid-cols-2 lg:gap-24 lg:pl-0">
                                    <span data-how-dot className="absolute left-5 top-6 flex h-10 w-10 -translate-x-1/2 items-center justify-center rounded-full border-4 border-[#f7f7fc] bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-white shadow-lg shadow-violet-500/40 lg:left-1/2 lg:top-1/2 lg:-translate-y-1/2 dark:border-[#0a0920]">
                                        <Icon size={16} />
                                    </span>

                                    <div data-how-card className={left ? 'lg:text-right' : 'lg:order-2'}>
                                        <span className="bg-gradient-to-r from-indigo-500 to-fuchsia-500 bg-clip-text text-6xl font-bold text-transparent opacity-80">{s.no}</span>
                                        <h3 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">{s.title}</h3>
                                        <p className={`mt-3 max-w-md text-base leading-relaxed text-slate-600 dark:text-slate-400 ${left ? 'lg:ml-auto' : ''}`}>{s.text}</p>
                                    </div>

                                    <div data-how-visual className={`max-w-md ${left ? '' : 'lg:order-1 lg:ml-auto lg:w-full'}`}>
                                        <div className="rounded-3xl border border-white/80 bg-white/60 p-5 shadow-[0_30px_70px_-35px_rgba(30,27,75,0.35)] backdrop-blur dark:border-white/10 dark:bg-white/[0.03]">
                                            {s.visual}
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </div>
            </div>
        </section>
    )
}

'use client'

import { useRef, type ComponentType } from 'react'
import Link from 'next/link'
import { GraduationCap, Stethoscope, CodeXml, Presentation, BriefcaseBusiness, Check, ArrowUpRight } from 'lucide-react'
import { gsap, useGSAP, MQ } from '@/lib/gsap'

type Icon = ComponentType<{ size?: number; className?: string; strokeWidth?: number }>

const AGENTS: {
    name: string; icon: Icon; tagline: string; skills: string[]; sample: string
    gradient: string; glow: string; live: boolean
}[] = [
    {
        name: 'Student Agent', icon: GraduationCap, live: true,
        tagline: 'Your personal tutor, planner and exam coach.',
        skills: ['Explains any topic simply', 'Builds study plans', 'Creates quizzes & flashcards', 'Tracks your progress'],
        sample: 'Make me a 7-day revision plan for boards',
        gradient: 'from-violet-500 via-indigo-500 to-blue-500', glow: 'shadow-violet-500/30',
    },
    {
        name: 'Doctor Agent', icon: Stethoscope, live: false,
        tagline: 'Clinical research and documentation, done faster.',
        skills: ['Summarises medical literature', 'Drafts patient notes', 'Checks drug interactions', 'Cites every source'],
        sample: 'Summarise new hypertension guidelines',
        gradient: 'from-emerald-500 via-teal-500 to-cyan-500', glow: 'shadow-emerald-500/30',
    },
    {
        name: 'Engineer Agent', icon: CodeXml, live: false,
        tagline: 'Ships code, fixes bugs and writes the docs.',
        skills: ['Writes & reviews code', 'Debugs from stack traces', 'Generates tests', 'Explains legacy systems'],
        sample: 'Find why the checkout API is slow',
        gradient: 'from-sky-500 via-blue-500 to-indigo-600', glow: 'shadow-sky-500/30',
    },
    {
        name: 'Teacher Agent', icon: Presentation, live: false,
        tagline: 'Lesson plans and grading in minutes, not hours.',
        skills: ['Designs lesson plans', 'Creates worksheets', 'Grades with feedback', 'Adapts to each class'],
        sample: 'Plan next week’s Class 9 maths lessons',
        gradient: 'from-amber-500 via-orange-500 to-rose-500', glow: 'shadow-amber-500/30',
    },
    {
        name: 'Business Agent', icon: BriefcaseBusiness, live: false,
        tagline: 'Research, strategy and reports for founders.',
        skills: ['Market & competitor research', 'Pitch decks & reports', 'Financial models', 'Launch roadmaps'],
        sample: 'Analyse 5 competitors for our D2C brand',
        gradient: 'from-fuchsia-500 via-pink-500 to-rose-500', glow: 'shadow-fuchsia-500/30',
    },
]

export function AgentsSection() {
    const section = useRef<HTMLElement>(null)
    const track = useRef<HTMLDivElement>(null)

    useGSAP(() => {
        const mm = gsap.matchMedia()

        // Desktop: pin the section and scroll the agent cards sideways
        mm.add(MQ.desktopMotion, () => {
            const el = track.current!
            const distance = () => el.scrollWidth - window.innerWidth + 64

            const tween = gsap.to(el, {
                x: () => -distance(),
                ease: 'none',
                scrollTrigger: {
                    trigger: section.current,
                    start: 'top top',
                    end: () => `+=${distance()}`,
                    pin: true,
                    scrub: 1,
                    invalidateOnRefresh: true,
                },
            })

            // each card swings in from a 3D angle as it reaches the centre
            gsap.utils.toArray<HTMLElement>('[data-agent-card]').forEach(card => {
                gsap.fromTo(card,
                    { rotateY: -28, scale: 0.88, opacity: 0.45 },
                    {
                        rotateY: 0, scale: 1, opacity: 1, ease: 'none',
                        scrollTrigger: { trigger: card, containerAnimation: tween, start: 'left 95%', end: 'center 60%', scrub: true },
                    })
            })

            gsap.to('[data-agent-progress]', {
                scaleX: 1, ease: 'none',
                scrollTrigger: { trigger: section.current, start: 'top top', end: () => `+=${distance()}`, scrub: true },
            })
        })

        // Everywhere: heading reveal
        mm.add(MQ.motion, () => {
            gsap.from('[data-agents-head] > *', {
                y: 60, opacity: 0, stagger: 0.12, duration: 1, ease: 'power3.out',
                scrollTrigger: { trigger: section.current, start: 'top 75%' },
            })
        })
    }, { scope: section })

    return (
        <section id="agents" ref={section} className="relative overflow-hidden bg-white py-24 lg:flex lg:h-screen lg:flex-col lg:justify-center lg:pb-0 lg:pt-20 dark:bg-[#07061a]">
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_80%_20%,rgba(139,92,246,0.10),transparent_70%)]" />

            <div data-agents-head className="relative mx-auto mb-12 w-full max-w-[88rem] px-5 lg:mb-10 lg:px-8">
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-violet-600 dark:text-violet-300">The agents</p>
                <h2 className="mt-4 max-w-3xl text-4xl font-bold leading-[1.05] tracking-tight text-slate-900 sm:text-5xl lg:text-6xl dark:text-white">
                    One platform. <span className="text-slate-400 dark:text-slate-500">An agent for every profession.</span>
                </h2>
            </div>

            <div className="relative [perspective:1600px]">
                <div ref={track} className="flex flex-col gap-6 px-5 lg:w-max lg:flex-row lg:gap-8 lg:px-8 lg:pl-[max(2rem,calc((100vw-88rem)/2+2rem))]">
                    {AGENTS.map(a => {
                        const Icon = a.icon
                        return (
                            <article
                                key={a.name}
                                data-agent-card
                                className="group relative flex w-full flex-col overflow-hidden rounded-[28px] border border-slate-200/80 bg-white p-7 shadow-[0_30px_80px_-40px_rgba(30,27,75,0.35)] [transform-style:preserve-3d] lg:h-[min(56vh,500px)] lg:w-[440px] dark:border-white/10 dark:bg-white/[0.03]"
                            >
                                {/* gradient header block */}
                                <div className={`relative -mx-7 -mt-7 mb-6 h-36 overflow-hidden bg-gradient-to-br ${a.gradient}`}>
                                    <div className="absolute inset-0 opacity-30 [background-image:linear-gradient(rgba(255,255,255,.25)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.25)_1px,transparent_1px)] [background-size:28px_28px]" />
                                    <div className="absolute -bottom-10 -right-10 h-40 w-40 rounded-full bg-white/20 blur-2xl transition-transform duration-700 group-hover:scale-150" />
                                    <span className={`absolute bottom-5 left-7 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/95 shadow-xl ${a.glow}`}>
                                        <Icon size={26} className="text-slate-900" />
                                    </span>
                                    <span className={`absolute right-5 top-5 rounded-full px-3 py-1 text-[11px] font-semibold backdrop-blur ${a.live ? 'bg-white text-emerald-600' : 'bg-white/20 text-white'}`}>
                                        {a.live ? '● Live now' : 'Coming soon'}
                                    </span>
                                </div>

                                <h3 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{a.name}</h3>
                                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{a.tagline}</p>

                                <ul className="mt-5 space-y-2.5">
                                    {a.skills.map(s => (
                                        <li key={s} className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-200">
                                            <span className={`flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br ${a.gradient} text-white`}><Check size={11} strokeWidth={3} /></span>
                                            {s}
                                        </li>
                                    ))}
                                </ul>

                                <div className="mt-auto pt-6">
                                    <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-[13px] text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
                                        <span className="truncate">“{a.sample}”</span>
                                        <Link href="/signup" className="ml-3 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white transition-transform duration-300 group-hover:rotate-45 dark:bg-white dark:text-slate-900" aria-label={`Try ${a.name}`}>
                                            <ArrowUpRight size={15} />
                                        </Link>
                                    </div>
                                </div>
                            </article>
                        )
                    })}
                    {/* spacer so the last card can reach the centre */}
                    <div aria-hidden className="hidden w-[20vw] shrink-0 lg:block" />
                </div>
            </div>

            {/* scroll progress */}
            <div className="relative mx-auto mt-10 hidden w-full max-w-[88rem] px-8 lg:block">
                <div className="h-px w-full bg-slate-200 dark:bg-white/10">
                    <div data-agent-progress className="h-px origin-left scale-x-0 bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500" />
                </div>
            </div>
        </section>
    )
}

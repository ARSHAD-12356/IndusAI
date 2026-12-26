'use client'

import { useRef } from 'react'
import { Compass, HeartHandshake, ShieldCheck, Languages, Rocket, Scale, Check } from 'lucide-react'
import { gsap, useGSAP, MQ } from '@/lib/gsap'
import { SiteShell, PageHero, SectionHeading, PageCTA } from '@/components/site/SiteShell'
import { AGENT_LINKS } from '@/lib/site'

const VALUES = [
    { icon: Compass, title: 'Built for real work', text: 'We judge every feature by one test: does it finish something you actually needed done?' },
    { icon: HeartHandshake, title: 'Made for every profession', text: 'A student, a doctor and a founder need different help. Each gets an agent shaped around their day.' },
    { icon: ShieldCheck, title: 'Your data is yours', text: 'You can see, keep and delete what you share. We do not sell it.' },
    { icon: Languages, title: 'Built in India', text: 'Designed for Indian classrooms, clinics and companies, in English and Hindi.' },
    { icon: Scale, title: 'Honest about limits', text: 'AI makes mistakes. We show sources and steps so you can check the work.' },
    { icon: Rocket, title: 'Ship, listen, improve', text: 'We release often and change things based on what people tell us.' },
]

const ROADMAP = [
    { when: 'Now', title: 'Student Agent and Chat Mode', text: 'A full Agent Mode workspace for students, and Chat Mode for everyone.', done: true },
    { when: 'Next', title: 'Doctor, Engineer, Teacher and Business agents', text: 'One agent for each profession, each with its own workspace.', done: false },
    { when: 'Later', title: 'Team workspaces', text: 'Shared agents for schools, clinics and companies.', done: false },
    { when: 'Later', title: 'Mobile apps', text: 'Your agent in your pocket, with voice first.', done: false },
]

/** Paragraph whose text fills with colour, line by line, as you scroll. */
function Manifesto() {
    const ref = useRef<HTMLElement>(null)
    useGSAP(() => {
        const mm = gsap.matchMedia()
        mm.add(MQ.motion, () => {
            gsap.fromTo('[data-fill]', { backgroundPositionX: '100%' }, {
                backgroundPositionX: '0%', ease: 'none',
                scrollTrigger: { trigger: ref.current, start: 'top 70%', end: 'bottom 60%', scrub: true },
            })
        })
    }, { scope: ref })

    return (
        <section ref={ref} className="mx-auto max-w-5xl px-5 py-28 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-sky-600 dark:text-cyan-300">Why we exist</p>
            <p className="mt-8 text-3xl font-semibold leading-[1.3] tracking-tight sm:text-4xl lg:text-5xl">
                <span data-fill className="bg-[linear-gradient(to_right,var(--fill-on)_50%,var(--fill-off)_50%)] bg-[length:200%_100%] bg-clip-text text-transparent [--fill-off:#cbd5e1] [--fill-on:#0f172a] dark:[--fill-off:#2a2846] dark:[--fill-on:#ffffff]" style={{ backgroundPositionX: '0%' }}>
                    Most AI tools give you an answer and leave the rest to you. We think AI should finish the job. So we are building an agent for every profession, one that understands how a student studies, how a doctor works and how a founder decides, and then plans, researches and delivers the work itself.
                </span>
            </p>
        </section>
    )
}

/** Value cards placed around a cylinder that turns as you scroll. */
function ValuesCylinder() {
    const ref = useRef<HTMLElement>(null)
    useGSAP(() => {
        const mm = gsap.matchMedia()
        mm.add(MQ.desktopMotion, () => {
            gsap.fromTo('[data-cyl]', { rotateY: 25 }, {
                rotateY: -300 + 25, ease: 'none',
                scrollTrigger: { trigger: ref.current, start: 'top top', end: '+=180%', pin: true, scrub: 1 },
            })
        })
    }, { scope: ref })

    const step = 360 / VALUES.length
    return (
        <section ref={ref} className="relative overflow-hidden bg-[#07061a] py-24 text-white lg:flex lg:h-screen lg:flex-col lg:justify-center lg:py-0" data-nav-dark>
            <div aria-hidden className="absolute inset-0 opacity-30 [background-image:radial-gradient(rgba(255,255,255,0.15)_1px,transparent_1px)] [background-size:24px_24px]" />
            <div className="relative text-center">
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-cyan-300">What we believe</p>
                <h2 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">Six things we won’t compromise on.</h2>
            </div>
            {/* desktop: 3D cylinder */}
            <div className="relative mx-auto mt-20 hidden h-[320px] w-full [perspective:2200px] lg:block">
                <div data-cyl className="absolute left-1/2 top-0 h-full [transform-style:preserve-3d]">
                    {VALUES.map((v, i) => {
                        const Icon = v.icon
                        return (
                            <div key={v.title} className="absolute -left-[150px] top-0 h-full w-[300px] rounded-[28px] border border-white/10 bg-gradient-to-b from-[#1a1640] to-[#100d2b] p-7 [backface-visibility:hidden]"
                                style={{ transform: `rotateY(${i * step}deg) translateZ(400px)` }}>
                                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600"><Icon size={22} /></span>
                                <p className="mt-6 text-sm font-semibold text-slate-500">0{i + 1}</p>
                                <h3 className="mt-1 text-2xl font-bold tracking-tight">{v.title}</h3>
                                <p className="mt-3 leading-relaxed text-slate-400">{v.text}</p>
                            </div>
                        )
                    })}
                </div>
            </div>
            {/* mobile: simple grid */}
            <div className="relative mx-auto mt-12 grid grid-cols-1 max-w-2xl gap-4 px-5 sm:grid-cols-2 lg:hidden">
                {VALUES.map(v => {
                    const Icon = v.icon
                    return (
                        <div key={v.title} className="rounded-3xl border border-white/10 bg-white/5 p-6">
                            <Icon size={22} className="text-cyan-300" />
                            <h3 className="mt-4 text-lg font-bold">{v.title}</h3>
                            <p className="mt-2 text-sm text-slate-400">{v.text}</p>
                        </div>
                    )
                })}
            </div>
        </section>
    )
}

function Roadmap() {
    const ref = useRef<HTMLElement>(null)
    useGSAP(() => {
        const mm = gsap.matchMedia()
        mm.add(MQ.motion, () => {
            const tl = gsap.timeline({ scrollTrigger: { trigger: ref.current, start: 'top 70%', end: 'center 45%', scrub: 1 } })
            tl.fromTo('[data-road-line]', { scaleX: 0 }, { scaleX: 1, ease: 'none' })
            gsap.utils.toArray<HTMLElement>('[data-road-item]').forEach((el, i) => {
                tl.from(el, { y: 60, opacity: 0, rotateX: -40, ease: 'power2.out', duration: 0.4 }, i * 0.2)
            })
        })
    }, { scope: ref })

    return (
        <section ref={ref} className="mx-auto max-w-[80rem] px-5 py-28 lg:px-8">
            <SectionHeading eyebrow="Roadmap" title="Where we are going." sub="What is live today and what we are building next." />
            <div className="relative mt-16 [perspective:1000px]">
                <div className="absolute left-0 right-0 top-[22px] hidden h-px bg-slate-200 md:block dark:bg-white/10">
                    <div data-road-line className="h-px origin-left bg-gradient-to-r from-cyan-500 via-blue-500 to-violet-500" />
                </div>
                <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
                    {ROADMAP.map(r => (
                        <div key={r.title} data-road-item>
                            <span className={`relative flex h-11 w-11 items-center justify-center rounded-full border-4 border-white dark:border-[#07061a] ${r.done ? 'bg-gradient-to-br from-cyan-500 to-blue-600 text-white' : 'bg-slate-200 dark:bg-white/10'}`}>
                                {r.done ? <Check size={18} strokeWidth={3} /> : <span className="h-2 w-2 rounded-full bg-slate-400" />}
                            </span>
                            <p className={`mt-5 text-xs font-bold uppercase tracking-[0.2em] ${r.done ? 'text-emerald-600 dark:text-emerald-300' : 'text-slate-400'}`}>{r.when}</p>
                            <h3 className="mt-2 text-xl font-bold tracking-tight text-slate-900 dark:text-white">{r.title}</h3>
                            <p className="mt-2 text-slate-600 dark:text-slate-400">{r.text}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    )
}

export function AboutView() {
    return (
        <SiteShell>
            <PageHero eyebrow="About IndusAI" title="AI that works the way" highlight="you work." subtitle="IndusAI is building AI agents for every profession, starting with students, so anyone can hand off real work and get finished results back.">
                <div className="mx-auto flex max-w-3xl flex-wrap justify-center gap-3">
                    {AGENT_LINKS.map((a, i) => {
                        const Icon = a.icon
                        return (
                            <span key={a.slug} className="inline-flex animate-float items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm dark:border-white/10 dark:bg-white/5 dark:text-slate-200" style={{ animationDelay: `${i * 0.4}s` }}>
                                <span className={`flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br ${a.gradient} text-white`}><Icon size={12} /></span>
                                {a.slug === 'business' ? 'Businesses' : a.label.replace(' Agent', 's')}
                            </span>
                        )
                    })}
                </div>
            </PageHero>
            <Manifesto />
            <ValuesCylinder />
            <Roadmap />
            <PageCTA title="Want to build this with us?" sub="Partnerships, schools, clinics or just ideas, we would love to hear from you." />
        </SiteShell>
    )
}

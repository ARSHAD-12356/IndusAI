'use client'

import { useRef } from 'react'
import { Star } from 'lucide-react'
import { gsap, useGSAP, MQ } from '@/lib/gsap'

// Sample reviews for the landing page — replace with real customer quotes before launch
const REVIEWS = [
    { name: 'Ananya S.', role: 'Class 12 student', text: 'It made my whole board exam plan in two minutes, then quizzed me every evening. My scores went up.', g: 'from-violet-500 to-indigo-500' },
    { name: 'Dr. Rahul M.', role: 'General physician', text: 'I ask for a summary of new guidelines and get one with sources I can actually check.', g: 'from-emerald-500 to-teal-500' },
    { name: 'Priya K.', role: 'Backend engineer', text: 'Pasted a stack trace, got the root cause and a patch with tests. Saved me an afternoon.', g: 'from-sky-500 to-blue-600' },
    { name: 'Neha J.', role: 'Science teacher', text: 'A week of lesson plans and worksheets that actually match my syllabus. Huge time saver.', g: 'from-amber-500 to-orange-500' },
    { name: 'Kabir A.', role: 'Startup founder', text: 'Competitor research that used to take my team days now takes one prompt.', g: 'from-fuchsia-500 to-pink-500' },
    { name: 'Rohan D.', role: 'Engineering student', text: 'Explains DSA better than most videos, and then writes practice problems for me.', g: 'from-indigo-500 to-violet-500' },
    { name: 'Sara T.', role: 'MBA candidate', text: 'Turned my messy notes into a clean case-study report with charts.', g: 'from-rose-500 to-fuchsia-500' },
    { name: 'Vikram P.', role: 'Full-stack developer', text: 'Agent Mode feels like a junior dev who never gets tired. Chat Mode for quick questions.', g: 'from-cyan-500 to-sky-500' },
]

const STATS = [
    { value: 10000, suffix: '+', label: 'Professionals' },
    { value: 5, suffix: 'M+', label: 'Tasks completed' },
    { value: 4.9, suffix: '/5', label: 'Average rating', decimals: 1 },
    { value: 5, suffix: '', label: 'Professions' },
]

function ReviewCard({ r }: { r: (typeof REVIEWS)[number] }) {
    return (
        <figure className="w-[340px] shrink-0 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_20px_50px_-30px_rgba(30,27,75,0.3)] transition-transform duration-300 hover:-translate-y-1 dark:border-white/10 dark:bg-white/[0.03]">
            <div className="flex gap-0.5 text-amber-400">{[0, 1, 2, 3, 4].map(i => <Star key={i} size={14} className="fill-current" />)}</div>
            <blockquote className="mt-3 text-[15px] leading-relaxed text-slate-700 dark:text-slate-200">“{r.text}”</blockquote>
            <figcaption className="mt-5 flex items-center gap-3">
                <span className={`flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br ${r.g} text-xs font-semibold text-white`}>{r.name.split(' ').map(p => p[0]).join('').slice(0, 2)}</span>
                <span>
                    <span className="block text-sm font-semibold text-slate-900 dark:text-white">{r.name}</span>
                    <span className="block text-xs text-slate-500 dark:text-slate-400">{r.role}</span>
                </span>
            </figcaption>
        </figure>
    )
}

function Marquee({ items, reverse = false }: { items: typeof REVIEWS; reverse?: boolean }) {
    return (
        <div className="group flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
            <div
                className="flex w-max gap-5 pr-5 animate-[marquee_45s_linear_infinite] group-hover:[animation-play-state:paused]"
                style={{ animationDirection: reverse ? 'reverse' : 'normal' }}
            >
                {[...items, ...items].map((r, i) => <ReviewCard key={i} r={r} />)}
            </div>
        </div>
    )
}

export function Reviews() {
    const section = useRef<HTMLElement>(null)

    useGSAP(() => {
        const mm = gsap.matchMedia()
        mm.add(MQ.motion, () => {
            // numbers count up when the stats come into view
            gsap.utils.toArray<HTMLElement>('[data-count]').forEach(el => {
                const end = Number(el.dataset.count)
                const decimals = Number(el.dataset.decimals || 0)
                const obj = { v: 0 }
                gsap.to(obj, {
                    v: end, duration: 2, ease: 'power3.out',
                    scrollTrigger: { trigger: el, start: 'top 85%' },
                    onUpdate: () => { el.textContent = obj.v.toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) },
                })
            })
            // heading zooms out from oversized to normal as you scroll in
            gsap.fromTo('[data-reviews-title]', { scale: 1.35, opacity: 0, filter: 'blur(12px)' }, {
                scale: 1, opacity: 1, filter: 'blur(0px)', ease: 'none',
                scrollTrigger: { trigger: section.current, start: 'top 85%', end: 'top 30%', scrub: true },
            })
            // marquee rows slide against each other on scroll
            gsap.fromTo('[data-row-a]', { xPercent: 6 }, { xPercent: -6, ease: 'none', scrollTrigger: { trigger: section.current, start: 'top bottom', end: 'bottom top', scrub: true } })
            gsap.fromTo('[data-row-b]', { xPercent: -6 }, { xPercent: 6, ease: 'none', scrollTrigger: { trigger: section.current, start: 'top bottom', end: 'bottom top', scrub: true } })
        })
    }, { scope: section })

    return (
        <section id="reviews" ref={section} className="relative overflow-hidden bg-white py-28 lg:py-36 dark:bg-[#07061a]">
            <div className="mx-auto max-w-[80rem] px-5 lg:px-8">
                <div data-reviews-title className="mx-auto max-w-3xl text-center">
                    <p className="text-xs font-semibold uppercase tracking-[0.25em] text-violet-600 dark:text-violet-300">Loved by professionals</p>
                    <h2 className="mt-4 text-4xl font-bold leading-[1.08] tracking-tight text-slate-900 sm:text-5xl lg:text-6xl dark:text-white">Real work. Done. Every day.</h2>
                </div>

                <div className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-slate-200/80 bg-slate-200/80 lg:grid-cols-4 dark:border-white/10 dark:bg-white/10">
                    {STATS.map(s => (
                        <div key={s.label} className="bg-white px-6 py-8 text-center dark:bg-[#0b0a1f]">
                            <p className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
                                <span data-count={s.value} data-decimals={s.decimals ?? 0}>{s.value.toLocaleString('en-IN')}</span>
                                <span className="bg-gradient-to-r from-indigo-500 to-fuchsia-500 bg-clip-text text-transparent">{s.suffix}</span>
                            </p>
                            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{s.label}</p>
                        </div>
                    ))}
                </div>
            </div>

            <div className="mt-16 space-y-5">
                <div data-row-a><Marquee items={REVIEWS.slice(0, 4).concat(REVIEWS.slice(0, 4))} /></div>
                <div data-row-b><Marquee items={REVIEWS.slice(4).concat(REVIEWS.slice(4))} reverse /></div>
            </div>
        </section>
    )
}

'use client'

import { useRef } from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { gsap, useGSAP, SplitText, MQ } from '@/lib/gsap'
import { RobotMascot } from '@/components/agent/RobotMascot'

export function FinalCTA() {
    const section = useRef<HTMLElement>(null)

    useGSAP(() => {
        const mm = gsap.matchMedia()
        mm.add(MQ.motion, () => {
            // headline letters flip up into place
            const split = SplitText.create('[data-cta-title]', { type: 'chars,words', mask: 'words' })
            gsap.from(split.chars, {
                yPercent: 110, rotateX: -80, opacity: 0, stagger: 0.025, duration: 1, ease: 'power4.out',
                scrollTrigger: { trigger: '[data-cta-title]', start: 'top 80%' },
            })
            gsap.from('[data-cta-fade]', {
                y: 30, opacity: 0, stagger: 0.12, duration: 0.9, ease: 'power3.out', delay: 0.3,
                scrollTrigger: { trigger: '[data-cta-title]', start: 'top 80%' },
            })
            // glow orb zooms in while scrolling through
            gsap.fromTo('[data-cta-orb]', { scale: 0.3, opacity: 0.2 }, {
                scale: 1.25, opacity: 1, ease: 'none',
                scrollTrigger: { trigger: section.current, start: 'top bottom', end: 'center center', scrub: true },
            })
            gsap.fromTo('[data-cta-robot]', { y: 120, rotate: -12 }, {
                y: 0, rotate: 0, ease: 'none',
                scrollTrigger: { trigger: section.current, start: 'top bottom', end: 'center center', scrub: true },
            })
            return () => split.revert()
        })
    }, { scope: section })

    return (
        <section id="get-started" data-nav-dark ref={section} className="relative overflow-hidden bg-[#07061a] text-white">
            {/* CTA */}
            <div className="relative px-5 pb-24 pt-32 text-center lg:pt-40">
                <div data-cta-orb aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-[600px] w-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(124,58,237,0.55),rgba(79,70,229,0.25)_45%,transparent)] blur-2xl" />
                <div aria-hidden className="pointer-events-none absolute inset-0 opacity-40 [background-image:linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,black,transparent)]" />

                <div data-cta-robot className="relative mx-auto mb-6 w-fit">
                    <RobotMascot variant="bust" className="h-28 w-28 drop-shadow-[0_0_40px_rgba(139,92,246,0.6)]" />
                </div>
                <h2 data-cta-title className="relative mx-auto max-w-4xl text-5xl font-bold leading-[1.02] tracking-tight [perspective:600px] sm:text-6xl lg:text-8xl">
                    Stop chatting. Start finishing.
                </h2>
                <p data-cta-fade className="relative mx-auto mt-6 max-w-xl text-lg text-slate-300">
                    Pick your profession, give your agent its first task, and see what it delivers. Free to start.
                </p>
                <div data-cta-fade className="relative mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
                    <Link href="/signup" className="group relative inline-flex h-14 items-center gap-3 overflow-hidden rounded-full bg-white pl-7 pr-2 text-base font-semibold text-slate-900 shadow-[0_0_60px_-10px_rgba(167,139,250,0.8)] transition-transform hover:scale-[1.03]">
                        <span className="absolute inset-0 origin-left scale-x-0 bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100" />
                        <span className="relative transition-colors group-hover:text-white">Get your agent free</span>
                        <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-slate-900 text-white transition-transform duration-500 group-hover:rotate-[-45deg] group-hover:bg-white group-hover:text-violet-600"><ArrowRight size={18} /></span>
                    </Link>
                    <Link href="/login" className="inline-flex h-14 items-center rounded-full border border-white/20 px-7 font-semibold text-white/90 transition-colors hover:bg-white/10">I already have an account</Link>
                </div>
            </div>

        </section>
    )
}

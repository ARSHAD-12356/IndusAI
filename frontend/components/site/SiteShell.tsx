'use client'

import { useRef, type ReactNode } from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Navbar } from '@/components/navbar'
import { SmoothScroll } from '@/components/landing/SmoothScroll'
import { SiteFooter } from '@/components/site/SiteFooter'
import { gsap, useGSAP, SplitText, MQ } from '@/lib/gsap'

/** Navbar + smooth scroll + footer around every marketing page. */
export function SiteShell({ children }: { children: ReactNode }) {
    return (
        <div className="bg-white dark:bg-[#07061a]">
            <SmoothScroll />
            <Navbar />
            <main>{children}</main>
            <SiteFooter />
        </div>
    )
}

/** Grid + glow backdrop shared by page heroes. */
export function HeroBackdrop({ glow = 'from-cyan-400/30 via-blue-500/20 to-violet-500/25' }: { glow?: string }) {
    return (
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute inset-0 [background-image:linear-gradient(rgba(15,23,42,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(15,23,42,0.06)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_70%_65%_at_50%_30%,black,transparent)] dark:[background-image:linear-gradient(rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.06)_1px,transparent_1px)]" />
            <div className={`absolute left-1/2 top-[-20%] h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-gradient-to-r ${glow} blur-[110px]`} />
        </div>
    )
}

/**
 * Page hero: eyebrow, a headline whose letters flip up into place, a subtitle and an optional visual.
 * `children` renders under the copy (centered layout) or beside it (split layout).
 */
export function PageHero({
    eyebrow, title, highlight, subtitle, children, split = false, glow, actions,
}: {
    eyebrow: string; title: string; highlight?: string; subtitle: string
    children?: ReactNode; split?: boolean; glow?: string; actions?: ReactNode
}) {
    const ref = useRef<HTMLElement>(null)

    useGSAP(() => {
        const mm = gsap.matchMedia()
        mm.add(MQ.motion, () => {
            const split = SplitText.create('[data-hero-split]', { type: 'words,chars', mask: 'words' })
            const tl = gsap.timeline({ defaults: { ease: 'power4.out' } })
            tl.from('[data-hero-eyebrow]', { y: 20, opacity: 0, duration: 0.7 })
                .from(split.chars, { yPercent: 110, rotateX: -70, opacity: 0, stagger: 0.018, duration: 1 }, '-=0.4')
                // gradient text can't be split per letter (background-clip), so it flips in as one piece
                .from('[data-hero-highlight]', { yPercent: 60, rotateX: -60, opacity: 0, duration: 1 }, '-=0.6')
                .from('[data-hero-fade]', { y: 30, opacity: 0, stagger: 0.1, duration: 0.9 }, '-=0.7')
                .from('[data-hero-visual]', { y: 80, rotateX: 25, opacity: 0, duration: 1.3, transformPerspective: 1200 }, '-=0.9')
            return () => split.revert()
        })
    }, { scope: ref })

    return (
        <section ref={ref} className="relative overflow-hidden pb-20 pt-16 lg:pb-28 lg:pt-24">
            <HeroBackdrop glow={glow} />
            <div className={`relative mx-auto max-w-[80rem] px-5 lg:px-8 ${split ? 'grid items-center gap-14 lg:grid-cols-[1.05fr_1fr]' : 'text-center'}`}>
                <div>
                    <p data-hero-eyebrow className={`inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/70 px-3 py-1 text-xs font-semibold text-slate-600 backdrop-blur dark:border-white/10 dark:bg-white/5 dark:text-slate-300 ${split ? '' : 'mx-auto'}`}>
                        <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-cyan-400 to-blue-500" />{eyebrow}
                    </p>
                    <h1 data-hero-title className={`mt-6 text-5xl font-bold leading-[1.02] tracking-tight text-slate-900 [perspective:700px] sm:text-6xl lg:text-7xl dark:text-white ${split ? '' : 'mx-auto max-w-4xl'}`}>
                        <span data-hero-split>{title}</span>{highlight && <> <span data-hero-highlight className="inline-block bg-gradient-to-r from-cyan-500 via-blue-500 to-violet-500 bg-clip-text pb-1 text-transparent">{highlight}</span></>}
                    </h1>
                    <p data-hero-fade className={`mt-6 text-lg leading-relaxed text-slate-600 dark:text-slate-400 ${split ? 'max-w-xl' : 'mx-auto max-w-2xl'}`}>{subtitle}</p>
                    {actions && <div data-hero-fade className={`mt-9 flex flex-wrap gap-3 ${split ? '' : 'justify-center'}`}>{actions}</div>}
                </div>
                {children && <div data-hero-visual className={split ? '' : 'mt-16'}>{children}</div>}
            </div>
        </section>
    )
}

/** Eyebrow + heading used at the top of page sections. */
export function SectionHeading({ eyebrow, title, sub, center = true }: { eyebrow: string; title: string; sub?: string; center?: boolean }) {
    return (
        <div className={center ? 'mx-auto max-w-3xl text-center' : 'max-w-2xl'}>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-sky-600 dark:text-cyan-300">{eyebrow}</p>
            <h2 className="mt-4 text-4xl font-bold leading-[1.08] tracking-tight text-slate-900 sm:text-5xl dark:text-white">{title}</h2>
            {sub && <p className="mt-4 text-lg leading-relaxed text-slate-600 dark:text-slate-400">{sub}</p>}
        </div>
    )
}

export function PrimaryButton({ href, children }: { href: string; children: ReactNode }) {
    return (
        <Link href={href} className="group relative inline-flex h-13 items-center gap-3 overflow-hidden rounded-full bg-slate-900 py-1.5 pl-6 pr-1.5 text-[15px] font-semibold text-white shadow-[0_14px_40px_-14px_rgba(14,165,233,0.9)] dark:bg-white dark:text-slate-900">
            <span className="absolute inset-0 bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-600 transition-[clip-path] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] [clip-path:circle(18px_at_calc(100%-24px)_50%)] group-hover:[clip-path:circle(150%_at_calc(100%-24px)_50%)]" />
            <span className="relative transition-colors group-hover:text-white">{children}</span>
            <span className="relative flex h-9 w-9 items-center justify-center rounded-full text-white transition-transform duration-500 group-hover:-rotate-45"><ArrowRight size={17} /></span>
        </Link>
    )
}

export function GhostButton({ href, children }: { href: string; children: ReactNode }) {
    return (
        <Link href={href} className="inline-flex h-12 items-center gap-2 rounded-full border border-slate-300 bg-white/70 px-6 text-[15px] font-semibold text-slate-800 backdrop-blur transition-all hover:-translate-y-0.5 hover:border-slate-400 hover:shadow-lg dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:border-white/30">
            {children}
        </Link>
    )
}

/** Closing call-to-action band with a light beam that sweeps across on scroll. */
export function PageCTA({ title = 'Ready to meet your agent?', sub = 'Free to start. Pick your profession and give it its first task.' }: { title?: string; sub?: string }) {
    const ref = useRef<HTMLElement>(null)
    useGSAP(() => {
        const mm = gsap.matchMedia()
        mm.add(MQ.motion, () => {
            gsap.fromTo('[data-cta-card]', { scale: 0.86, rotateX: 18, borderRadius: 64 }, {
                scale: 1, rotateX: 0, borderRadius: 32, ease: 'none',
                scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'center center', scrub: true },
            })
            gsap.fromTo('[data-cta-beam]', { xPercent: -120 }, {
                xPercent: 220, ease: 'none',
                scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom top', scrub: true },
            })
        })
    }, { scope: ref })

    return (
        <section ref={ref} className="px-5 py-24 [perspective:1400px] lg:px-8">
            <div data-cta-card className="relative mx-auto max-w-6xl overflow-hidden rounded-[32px] bg-[#07061a] px-6 py-20 text-center text-white">
                <div aria-hidden className="absolute inset-0 opacity-40 [background-image:linear-gradient(rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.06)_1px,transparent_1px)] [background-size:48px_48px]" />
                <div aria-hidden data-cta-beam className="absolute inset-y-0 left-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-cyan-400/25 to-transparent" />
                <div aria-hidden className="absolute -bottom-40 left-1/2 h-80 w-[700px] -translate-x-1/2 rounded-full bg-gradient-to-r from-cyan-500/40 via-blue-600/40 to-violet-600/40 blur-3xl" />
                <h2 className="relative mx-auto max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">{title}</h2>
                <p className="relative mx-auto mt-4 max-w-xl text-lg text-slate-300">{sub}</p>
                <div className="relative mt-9 flex flex-wrap justify-center gap-3">
                    <Link href="/signup" className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-7 font-semibold text-slate-900 transition-transform hover:scale-[1.04]">Get started free <ArrowRight size={17} /></Link>
                    <Link href="/contact" className="inline-flex h-12 items-center rounded-full border border-white/20 px-7 font-semibold text-white transition-colors hover:bg-white/10">Talk to us</Link>
                </div>
            </div>
        </section>
    )
}

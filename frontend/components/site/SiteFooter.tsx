'use client'

import { useRef } from 'react'
import Link from 'next/link'
import { gsap, useGSAP, MQ } from '@/lib/gsap'
import { Logo } from '@/components/brand/Logo'
import { FOOTER_COLUMNS } from '@/lib/site'

export function SiteFooter() {
    const ref = useRef<HTMLElement>(null)

    useGSAP(() => {
        const mm = gsap.matchMedia()
        mm.add(MQ.motion, () => {
            gsap.from('[data-foot-col]', {
                y: 40, opacity: 0, stagger: 0.08, duration: 0.9, ease: 'power3.out',
                scrollTrigger: { trigger: ref.current, start: 'top 85%' },
            })
            // giant wordmark rises up as the page ends
            gsap.fromTo('[data-wordmark]', { yPercent: 60, opacity: 0 }, {
                yPercent: 0, opacity: 1, ease: 'none',
                scrollTrigger: { trigger: '[data-wordmark]', start: 'top bottom', end: 'bottom bottom', scrub: true },
            })
        })
    }, { scope: ref })

    return (
        <footer ref={ref} data-nav-dark className="relative overflow-hidden border-t border-white/10 bg-[#07061a] px-5 pt-16 text-white lg:px-8">
            <div className="mx-auto grid grid-cols-1 max-w-[80rem] gap-10 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-[1.5fr_repeat(5,1fr)]">
                <div data-foot-col className="sm:col-span-2 md:col-span-3 lg:col-span-1">
                    <Logo size={34} className="[&>span:last-child]:text-white" />
                    <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-400">AI agents built for every profession. Plan, research, create and deliver, all in one workspace.</p>
                </div>
                {FOOTER_COLUMNS.map(col => (
                    <div key={col.title} data-foot-col>
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">{col.title}</p>
                        <ul className="mt-4 space-y-2.5">
                            {col.links.map(([label, href]) => (
                                <li key={col.title + label}>
                                    <Link href={href} className="group inline-flex items-center text-sm text-slate-300 transition-colors hover:text-white">
                                        <span className="mr-0 h-px w-0 bg-cyan-400 transition-all duration-300 group-hover:mr-2 group-hover:w-3" />{label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>
            <div className="mx-auto mt-14 flex max-w-[80rem] flex-col justify-between gap-2 border-t border-white/10 py-6 text-xs text-slate-500 sm:flex-row">
                <p>© {new Date().getFullYear()} IndusAI. All rights reserved.</p>
                <div className="flex gap-5">
                    <Link href="/privacy" className="hover:text-slate-300">Privacy</Link>
                    <Link href="/terms" className="hover:text-slate-300">Terms</Link>
                    <span>Made in India 🇮🇳</span>
                </div>
            </div>
            <div aria-hidden className="overflow-hidden pb-[3vw]">
                <p data-wordmark className="select-none bg-gradient-to-b from-white/25 via-white/10 to-white/[0.03] bg-clip-text text-center text-[20vw] font-bold leading-[1.05] tracking-tighter text-transparent">IndusAI</p>
            </div>
        </footer>
    )
}

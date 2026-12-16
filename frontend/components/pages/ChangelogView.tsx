'use client'

import { useRef } from 'react'
import { Sparkles, Wrench, Rocket } from 'lucide-react'
import { gsap, useGSAP, MQ } from '@/lib/gsap'
import { SiteShell, PageHero, PageCTA } from '@/components/site/SiteShell'
import { formatDate } from '@/lib/blog'

type Kind = 'New' | 'Improved' | 'Fixed'
const ENTRIES: { date: string; title: string; text: string; items: [Kind, string][] }[] = [
    {
        date: '2026-12-14', title: 'A brand-new website',
        text: 'IndusAI has a new home: pages for every agent, features, pricing, a blog, a help center and this changelog.',
        items: [['New', 'Pages for each profession agent, with a waitlist for upcoming agents'], ['New', 'Help Center with search'], ['New', 'Contact form'], ['Improved', 'New logo and navigation']],
    },
    {
        date: '2026-12-12', title: 'Profession at sign-up',
        text: 'You now tell us your profession when you create an account, so IndusAI can show you the right agent.',
        items: [['New', 'Profession picker on the sign-up page'], ['Improved', 'Agent Mode shows the workspace for your profession']],
    },
    {
        date: '2026-12-10', title: 'Agent Mode for students',
        text: 'The first IndusAI agent is live. Students get a full workspace that plans, practises and tracks progress.',
        items: [['New', 'Agent Mode | Chat Mode toggle'], ['New', 'Student dashboard with task box, action cards and planner'], ['New', 'Recent Tasks linked to your chats']],
    },
    {
        date: '2026-12-08', title: 'IndusGPT is now IndusAI',
        text: 'A new name for a bigger idea: not just a chatbot, but AI agents for every profession.',
        items: [['Improved', 'New name across the product'], ['Improved', 'Redesigned home page']],
    },
    {
        date: '2026-12-06', title: 'More reliable sign-in and chat',
        text: 'Fixes that make logging in and chatting smoother.',
        items: [['Fixed', 'Login error that appeared with correct details'], ['Fixed', 'Chat messages failing to send'], ['Improved', 'Faster database connection']],
    },
]

const BADGE: Record<Kind, string> = {
    New: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-400/15 dark:text-cyan-300',
    Improved: 'bg-violet-100 text-violet-700 dark:bg-violet-400/15 dark:text-violet-300',
    Fixed: 'bg-amber-100 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300',
}
const ICON = { New: Sparkles, Improved: Rocket, Fixed: Wrench }

export function ChangelogView() {
    const ref = useRef<HTMLElement>(null)

    useGSAP(() => {
        const mm = gsap.matchMedia()
        mm.add(MQ.motion, () => {
            gsap.fromTo('[data-log-line]', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top 60%', end: 'bottom 70%', scrub: true } })
            gsap.utils.toArray<HTMLElement>('[data-log-entry]').forEach(el => {
                // each release zooms forward out of the page as it arrives
                gsap.fromTo(el.querySelector('[data-log-card]'), { z: -300, rotateX: 25, opacity: 0 }, {
                    z: 0, rotateX: 0, opacity: 1, ease: 'power2.out',
                    scrollTrigger: { trigger: el, start: 'top 90%', end: 'top 55%', scrub: 1 },
                })
                gsap.from(el.querySelector('[data-log-dot]'), { scale: 0, duration: 0.5, ease: 'back.out(3)', scrollTrigger: { trigger: el, start: 'top 70%' } })
            })
        })
    }, { scope: ref })

    return (
        <SiteShell>
            <PageHero eyebrow="Changelog" title="What’s new in" highlight="IndusAI." subtitle="Every improvement, new feature and fix, newest first." glow="from-violet-400/25 via-fuchsia-500/20 to-cyan-500/25" />
            <section ref={ref} className="mx-auto max-w-5xl px-5 pb-24 lg:px-8">
                <div className="relative">
                    <div className="absolute bottom-0 left-[7px] top-0 w-px bg-slate-200 md:left-[183px] dark:bg-white/10">
                        <div data-log-line className="h-full w-px origin-top bg-gradient-to-b from-cyan-500 via-blue-500 to-violet-500" />
                    </div>
                    <div className="space-y-16">
                        {ENTRIES.map(e => (
                            <div key={e.date} data-log-entry className="relative grid grid-cols-1 gap-4 pl-10 md:grid-cols-[160px_1fr] md:gap-12 md:pl-0">
                                <div className="md:sticky md:top-32 md:h-fit md:text-right">
                                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{formatDate(e.date)}</p>
                                </div>
                                <span data-log-dot className="absolute left-0 top-1 h-[15px] w-[15px] rounded-full border-[3px] border-white bg-gradient-to-br from-cyan-500 to-blue-600 shadow-[0_0_0_4px_rgba(14,165,233,0.2)] md:left-[176px] dark:border-[#07061a]" />
                                <div className="[perspective:1200px]">
                                    <div data-log-card className="rounded-[28px] border border-slate-200 bg-white p-7 shadow-[0_30px_60px_-40px_rgba(15,23,42,0.4)] dark:border-white/10 dark:bg-white/[0.03]">
                                        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{e.title}</h2>
                                        <p className="mt-2 leading-relaxed text-slate-600 dark:text-slate-400">{e.text}</p>
                                        <ul className="mt-5 space-y-2.5">
                                            {e.items.map(([kind, text]) => {
                                                const Icon = ICON[kind]
                                                return (
                                                    <li key={text} className="flex items-start gap-3 text-sm text-slate-700 dark:text-slate-300">
                                                        <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${BADGE[kind]}`}><Icon size={11} />{kind}</span>
                                                        {text}
                                                    </li>
                                                )
                                            })}
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
            <PageCTA />
        </SiteShell>
    )
}

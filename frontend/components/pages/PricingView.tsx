'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { animate, motion, useMotionValue, useTransform } from 'framer-motion'
import { Check, Minus, Sparkles } from 'lucide-react'
import { gsap, useGSAP, MQ } from '@/lib/gsap'
import { SiteShell, PageHero, SectionHeading, PageCTA } from '@/components/site/SiteShell'
import { TiltCard, Faq } from '@/components/site/ui'
import { COMPARE, PLANS, YEARLY_SAVING, inr } from '@/lib/plans'

const FAQS = [
    { q: 'Can I switch plans later?', a: 'Yes. You can upgrade, downgrade or cancel at any time from your account settings.' },
    { q: 'What happens when the free limit runs out?', a: 'You can keep going the next day, or upgrade to Pro for 50 messages a day and 150 agent runs a month.' },
    { q: 'Do you offer refunds?', a: 'Yes, under our refund policy. See the Refund Policy page for the details.' },
    { q: 'Do you have student or school discounts?', a: 'For schools and colleges, contact us about a bulk plan.' },
]

/** Number that counts smoothly to its new value when the billing period changes. */
function Price({ value }: { value: number }) {
    const mv = useMotionValue(value)
    const text = useTransform(mv, v => Math.round(v).toLocaleString('en-IN'))
    useEffect(() => {
        const c = animate(mv, value, { duration: 0.6, ease: [0.22, 1, 0.36, 1] })
        return c.stop
    }, [value, mv])
    return <motion.span>{text}</motion.span>
}

function BillingToggle({ yearly, onChange }: { yearly: boolean; onChange: (y: boolean) => void }) {
    return (
        <div className="relative mx-auto flex w-fit rounded-full border border-slate-200 bg-white p-1 dark:border-white/10 dark:bg-white/5">
            {(['Monthly', 'Yearly'] as const).map(l => {
                const active = (l === 'Yearly') === yearly
                return (
                    <button key={l} onClick={() => onChange(l === 'Yearly')} className={`relative z-10 flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold transition-colors ${active ? 'text-white' : 'text-slate-600 dark:text-slate-300'}`}>
                        {active && <motion.span layoutId="billing-pill" className="absolute inset-0 -z-10 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600" transition={{ type: 'spring', stiffness: 400, damping: 30 }} />}
                        {l}
                        {l === 'Yearly' && <span className={`rounded-full px-2 py-0.5 text-[10px] ${active ? 'bg-white/20' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300'}`}>Save {YEARLY_SAVING}%</span>}
                    </button>
                )
            })}
        </div>
    )
}

export function PricingView() {
    const [yearly, setYearly] = useState(true)
    const cardsRef = useRef<HTMLDivElement>(null)
    const tableRef = useRef<HTMLElement>(null)

    useGSAP(() => {
        const mm = gsap.matchMedia()
        mm.add(MQ.desktopMotion, () => {
            // cards start stacked like a deck in the middle, then fan out
            gsap.from('[data-plan]', {
                x: (i: number) => (0.5 - i) * 380, rotate: (i: number) => (i - 0.5) * -8, y: 60, scale: 0.9,
                duration: 1.3, ease: 'power4.out', delay: 0.5, stagger: 0.05,
            })
        })
    }, { scope: cardsRef })

    useGSAP(() => {
        const mm = gsap.matchMedia()
        mm.add(MQ.motion, () => {
            gsap.from('[data-row]', {
                opacity: 0, x: -40, stagger: 0.06, duration: 0.7, ease: 'power3.out',
                scrollTrigger: { trigger: tableRef.current, start: 'top 75%' },
            })
            gsap.from('[data-check]', {
                scale: 0, rotate: -90, stagger: 0.02, duration: 0.5, ease: 'back.out(3)',
                scrollTrigger: { trigger: tableRef.current, start: 'top 65%' },
            })
        })
    }, { scope: tableRef })

    return (
        <SiteShell>
            <PageHero eyebrow="Pricing" title="Simple plans." highlight="Start free." subtitle="Use Chat Mode and the Student Agent for free. Upgrade when your agent becomes part of your day.">
                <BillingToggle yearly={yearly} onChange={setYearly} />
                <div ref={cardsRef} className="mx-auto mt-14 grid grid-cols-1 max-w-4xl gap-6 text-left md:grid-cols-2">
                    {PLANS.map(p => (
                        <div key={p.id} data-plan className={p.featured ? 'md:-mt-4' : ''}>
                            <TiltCard max={7} className="h-full">
                                <div className={`relative h-full rounded-[30px] p-px ${p.featured ? 'bg-[conic-gradient(from_var(--angle),#06b6d4,#3b82f6,#8b5cf6,#06b6d4)] animate-[border-spin_5s_linear_infinite]' : 'bg-slate-200 dark:bg-white/10'}`}>
                                    <div className="relative flex h-full flex-col overflow-hidden rounded-[29px] bg-white p-8 dark:bg-[#0f0d24]">
                                        {p.featured && <div aria-hidden className="absolute -top-24 left-1/2 h-48 w-72 -translate-x-1/2 rounded-full bg-gradient-to-r from-cyan-500/30 to-violet-500/30 blur-3xl" />}
                                        <div className="relative flex items-center justify-between">
                                            <h3 className="text-xl font-bold text-slate-900 dark:text-white">{p.name}</h3>
                                            {p.featured && <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 px-3 py-1 text-xs font-semibold text-white"><Sparkles size={12} /> Most popular</span>}
                                        </div>
                                        <p className="relative mt-2 text-sm text-slate-500 dark:text-slate-400">{p.blurb}</p>
                                        <p className="relative mt-7 flex items-end gap-1 text-slate-900 dark:text-white">
                                            <span className="text-2xl font-semibold">₹</span>
                                            <span className="text-6xl font-bold tracking-tight"><Price value={yearly ? p.yearly : p.monthly} /></span>
                                            <span className="mb-2 text-sm text-slate-500">/{yearly && p.monthly > 0 ? 'year' : 'month'}</span>
                                        </p>
                                        <p className="relative h-5 text-xs text-slate-500">{p.monthly > 0 && yearly ? `About ${inr(Math.round(p.yearly / 12))} per month, billed once a year` : p.monthly > 0 ? 'Billed monthly' : 'Free forever'}</p>
                                        <Link href={p.href} className={`relative mt-7 flex h-12 items-center justify-center rounded-full font-semibold transition-transform hover:scale-[1.02] ${p.featured ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-blue-500/30' : 'border border-slate-300 text-slate-900 hover:bg-slate-50 dark:border-white/15 dark:text-white dark:hover:bg-white/5'}`}>{p.cta}</Link>
                                        <ul className="relative mt-8 space-y-3">
                                            {p.features.map(f => <li key={f} className="flex items-start gap-3 text-sm text-slate-700 dark:text-slate-300"><Check size={16} className="mt-0.5 shrink-0 text-emerald-500" />{f}</li>)}
                                        </ul>
                                    </div>
                                </div>
                            </TiltCard>
                        </div>
                    ))}
                </div>
            </PageHero>

            <section ref={tableRef} className="bg-[#f7f8fc] py-24 dark:bg-[#0a0920]">
                <SectionHeading eyebrow="Compare" title="What’s in each plan" />
                <div className="mx-auto mt-12 max-w-4xl overflow-x-auto px-5">
                    <table className="w-full min-w-[520px] border-separate border-spacing-0 text-sm">
                        <thead>
                            <tr className="text-left">
                                <th className="sticky top-0 bg-[#f7f8fc] py-4 pr-4 font-semibold text-slate-500 dark:bg-[#0a0920]">Feature</th>
                                {PLANS.map(p => <th key={p.id} className={`sticky top-0 bg-[#f7f8fc] py-4 text-center text-base font-bold dark:bg-[#0a0920] ${p.featured ? 'text-sky-600 dark:text-cyan-300' : 'text-slate-900 dark:text-white'}`}>{p.name}</th>)}
                            </tr>
                        </thead>
                        <tbody>
                            {COMPARE.map(([label, vals]) => (
                                <tr key={label} data-row className="group">
                                    <td className="border-t border-slate-200 py-4 pr-4 font-medium text-slate-700 group-hover:text-slate-900 dark:border-white/10 dark:text-slate-300 dark:group-hover:text-white">{label}</td>
                                    {vals.map((v, i) => (
                                        <td key={i} className={`border-t border-slate-200 py-4 text-center dark:border-white/10 ${i === 1 ? 'bg-sky-500/[0.04]' : ''}`}>
                                            {v === true ? <span data-check className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 text-white"><Check size={13} strokeWidth={3} /></span>
                                                : v === false ? <Minus size={16} className="mx-auto text-slate-300 dark:text-slate-600" />
                                                    : <span className="text-slate-700 dark:text-slate-300">{v}</span>}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

            <section className="mx-auto max-w-3xl px-5 py-24">
                <h2 className="mb-8 text-center text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Pricing questions</h2>
                <Faq items={FAQS} />
            </section>
            <PageCTA title="Start free today." sub="No card needed. Upgrade whenever you are ready." />
        </SiteShell>
    )
}

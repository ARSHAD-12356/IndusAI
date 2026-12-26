'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { ArrowLeft, Check, CheckCircle2, Loader2, Sparkles } from 'lucide-react'
import { Logo } from '@/components/brand/Logo'
import { PLANS, YEARLY_SAVING, inr } from '@/lib/plans'
import { PAID_MODELS, chatModel } from '@/lib/chat-models'

const [FREE, PRO] = PLANS
const requestKey = (id: string) => `proRequest:${id}`

/** Where every Upgrade button leads. Online payment is not connected yet, so Pro is requested through the contact inbox. */
export function UpgradeView() {
    const wanted = chatModel(useSearchParams().get('model'))
    const [yearly, setYearly] = useState(false)
    const [user, setUser] = useState<{ id: string; name: string; email: string } | null>(null)
    const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle')
    const [error, setError] = useState('')

    useEffect(() => {
        try {
            const u = JSON.parse(localStorage.getItem('currentUser') || 'null')
            setUser(u)
            if (u?.id && localStorage.getItem(requestKey(u.id))) setStatus('sent')
        } catch { /* treated as signed out */ }
    }, [])

    const price = yearly ? PRO.yearly : PRO.monthly
    const period = yearly ? 'year' : 'month'

    const requestPro = async () => {
        if (!user) return
        setStatus('sending'); setError('')
        try {
            const r = await fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: user.name, email: user.email, topic: 'billing',
                    message: `Pro plan request: ${inr(price)} per ${period}.${wanted?.paid ? ` Interested in ${wanted.name}.` : ''}`,
                }),
            })
            const j = await r.json().catch(() => ({}))
            if (!r.ok) throw new Error(j.error || 'Could not send your request. Please try again.')
            localStorage.setItem(requestKey(user.id), new Date().toISOString())
            setStatus('sent')
        } catch (e) {
            setError((e as Error).message); setStatus('idle')
        }
    }

    const features = (list: string[]) => (
        <ul className="mt-6 space-y-3">
            {list.map(f => <li key={f} className="flex items-start gap-3 text-sm text-slate-700 dark:text-slate-300"><Check size={16} className="mt-0.5 shrink-0 text-emerald-500" />{f}</li>)}
        </ul>
    )
    const mainBtn = 'mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 font-semibold text-white shadow-lg shadow-blue-500/25 transition hover:brightness-110 disabled:opacity-70'

    return (
        <div className="min-h-dvh bg-[#f6f7fb] text-slate-900 dark:bg-[#0b0a17] dark:text-white">
            <header className="mx-auto flex max-w-5xl items-center justify-between px-4 py-5 sm:px-6">
                <Logo size={32} />
                <Link href={user ? '/dashboard' : '/'} className="flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-slate-600 hover:bg-black/5 dark:text-slate-300 dark:hover:bg-white/10"><ArrowLeft size={16} /> {user ? 'Back to chat' : 'Home'}</Link>
            </header>

            <main className="mx-auto max-w-4xl px-4 pb-16 pt-6 sm:px-6">
                <h1 className="text-center text-3xl font-bold tracking-tight sm:text-4xl">Upgrade to Pro</h1>
                <p className="mx-auto mt-3 max-w-lg text-center text-slate-600 dark:text-slate-400">
                    {wanted?.paid ? `${wanted.name} is part of the Pro plan. Free models stay free.` : 'More messages, more agent runs and the Claude models.'}
                </p>

                <div className="mx-auto mt-8 flex w-fit rounded-full border border-slate-200 bg-white p-1 dark:border-white/10 dark:bg-white/5">
                    {[false, true].map(y => (
                        <button key={String(y)} type="button" aria-pressed={yearly === y} onClick={() => setYearly(y)} className={`flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition-colors ${yearly === y ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'text-slate-600 dark:text-slate-300'}`}>
                            {y ? 'Yearly' : 'Monthly'}
                            {y && <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[11px] text-emerald-700 dark:text-emerald-400">Save {YEARLY_SAVING}%</span>}
                        </button>
                    ))}
                </div>

                <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
                    <section className="rounded-3xl border border-slate-200 bg-white p-7 dark:border-white/10 dark:bg-white/[0.03]">
                        <h2 className="text-lg font-bold">{FREE.name}</h2>
                        <p className="mt-4 text-4xl font-bold">{inr(FREE.monthly)}</p>
                        <p className="mt-1 h-5 text-xs text-slate-500 dark:text-slate-400">Free forever</p>
                        <p className="mt-6 flex h-12 items-center justify-center rounded-full border border-slate-200 text-sm font-semibold text-slate-500 dark:border-white/10 dark:text-slate-400">{user ? 'Your current plan' : 'Free plan'}</p>
                        {features(FREE.features)}
                    </section>

                    <section className="rounded-3xl border-2 border-blue-500 bg-white p-7 dark:bg-white/[0.05]">
                        <h2 className="flex items-center gap-2 text-lg font-bold"><Sparkles size={17} className="text-blue-500" /> {PRO.name}</h2>
                        <p className="mt-4 text-4xl font-bold">{inr(price)}<span className="text-base font-medium text-slate-500 dark:text-slate-400">/{period}</span></p>
                        <p className="mt-1 h-5 text-xs text-slate-500 dark:text-slate-400">{yearly ? `About ${inr(Math.round(PRO.yearly / 12))} per month, billed once a year` : 'Billed monthly'}</p>
                        {!user ? <Link href="/signup?plan=pro" className={mainBtn}>Sign up to get Pro</Link>
                            : status === 'sent' ? (
                                <p role="status" className="mt-6 flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-700 dark:text-emerald-300"><CheckCircle2 size={18} className="shrink-0" /> Request received. We will contact you by email.</p>
                            ) : (
                                <button type="button" onClick={requestPro} disabled={status === 'sending'} className={mainBtn}>
                                    {status === 'sending' ? <><Loader2 size={17} className="animate-spin" /> Sending…</> : 'Request Pro'}
                                </button>
                            )}
                        {error && <p role="alert" className="mt-3 text-sm text-rose-600 dark:text-rose-400">{error}</p>}
                        {user && status !== 'sent' && <p className="mt-3 text-center text-xs text-slate-500 dark:text-slate-400">Online payment is not open yet. Nothing is charged now.</p>}
                        {features([...PRO.features, `Chat models: ${PAID_MODELS.map(m => m.name).join(' and ')}`])}
                    </section>
                </div>
            </main>
        </div>
    )
}

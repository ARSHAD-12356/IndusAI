'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { LifeBuoy, CreditCard, Handshake, Newspaper, MessageCircle, Loader2, Send, type LucideIcon } from 'lucide-react'
import { SiteShell, PageHero } from '@/components/site/SiteShell'
import { FloatingField, SuccessCheck, inputClass } from '@/components/site/ui'

const TOPICS: { id: string; label: string; icon: LucideIcon; text: string }[] = [
    { id: 'general', label: 'General', icon: MessageCircle, text: 'Questions, ideas or feedback' },
    { id: 'support', label: 'Support', icon: LifeBuoy, text: 'Something not working?' },
    { id: 'billing', label: 'Billing', icon: CreditCard, text: 'Plans, payments, refunds' },
    { id: 'partnership', label: 'Partnerships', icon: Handshake, text: 'Schools, clinics, companies' },
    { id: 'press', label: 'Press', icon: Newspaper, text: 'Media and interviews' },
]

/** Rotating globe of dots drawn on a canvas; India's side glows. */
function DotGlobe() {
    const ref = useRef<HTMLCanvasElement>(null)

    useEffect(() => {
        const canvas = ref.current!
        const ctx = canvas.getContext('2d')!
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        const N = 900
        // evenly spread points on a sphere (fibonacci lattice)
        const pts = Array.from({ length: N }, (_, i) => {
            const y = 1 - (i / (N - 1)) * 2
            const r = Math.sqrt(1 - y * y)
            const t = i * Math.PI * (3 - Math.sqrt(5))
            return { x: Math.cos(t) * r, y, z: Math.sin(t) * r }
        })
        let rot = 0
        let raf = 0
        let mouse = 0
        const onMove = (e: MouseEvent) => { mouse = (e.clientX / window.innerWidth - 0.5) * 0.6 }
        window.addEventListener('mousemove', onMove)

        const draw = () => {
            const dpr = window.devicePixelRatio || 1
            const w = canvas.clientWidth, h = canvas.clientHeight
            if (canvas.width !== w * dpr) { canvas.width = w * dpr; canvas.height = h * dpr }
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
            ctx.clearRect(0, 0, w, h)
            const R = Math.min(w, h) * 0.42
            const cx = w / 2, cy = h / 2
            const a = rot + mouse
            const tilt = -0.35
            for (const p of pts) {
                const x1 = p.x * Math.cos(a) - p.z * Math.sin(a)
                const z1 = p.x * Math.sin(a) + p.z * Math.cos(a)
                const y2 = p.y * Math.cos(tilt) - z1 * Math.sin(tilt)
                const z2 = p.y * Math.sin(tilt) + z1 * Math.cos(tilt)
                if (z2 < -0.15) continue
                const depth = (z2 + 1) / 2
                // highlight a band of points near the front-left (roughly where India sits when facing)
                const hot = x1 > -0.55 && x1 < -0.05 && y2 > -0.35 && y2 < 0.15 && z2 > 0.5
                ctx.beginPath()
                ctx.arc(cx + x1 * R, cy + y2 * R, hot ? 2.4 : 1.1 + depth * 1.2, 0, Math.PI * 2)
                ctx.fillStyle = hot ? `rgba(34,211,238,${0.5 + depth * 0.5})` : `rgba(99,102,241,${0.12 + depth * 0.55})`
                ctx.fill()
            }
            if (!reduce) rot += 0.0025
            raf = requestAnimationFrame(draw)
        }
        draw()
        return () => { cancelAnimationFrame(raf); window.removeEventListener('mousemove', onMove) }
    }, [])

    return (
        <div className="relative mx-auto aspect-square w-full max-w-[520px]">
            <div aria-hidden className="absolute inset-[12%] rounded-full bg-gradient-to-br from-cyan-500/25 via-blue-600/20 to-violet-600/25 blur-3xl" />
            <canvas ref={ref} className="relative h-full w-full" aria-hidden />
            <div className="absolute left-[8%] top-[46%] animate-float rounded-2xl border border-slate-200 bg-white/90 px-4 py-2.5 text-sm shadow-xl backdrop-blur dark:border-white/10 dark:bg-[#141230]/90">
                <p className="font-semibold text-slate-900 dark:text-white">🇮🇳 Built in India</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">For people everywhere</p>
            </div>
        </div>
    )
}

function ContactForm() {
    const [topic, setTopic] = useState('general')
    const [form, setForm] = useState({ name: '', email: '', message: '' })
    const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle')
    const [error, setError] = useState('')

    const submit = async (e: React.FormEvent) => {
        e.preventDefault()
        setState('sending'); setError('')
        try {
            const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, topic }) })
            const data = await res.json()
            if (!res.ok) throw new Error(data.error || 'Something went wrong')
            setState('done')
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Something went wrong'); setState('error')
        }
    }

    return (
        <section id="message" className="mx-auto grid grid-cols-1 max-w-[80rem] gap-10 px-5 pb-28 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
            <div>
                <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">What is it about?</h2>
                <p className="mt-2 text-slate-600 dark:text-slate-400">Pick a topic so your message reaches the right person.</p>
                <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1 [perspective:900px]">
                    {TOPICS.map(t => {
                        const Icon = t.icon
                        const active = topic === t.id
                        return (
                            <motion.button key={t.id} type="button" onClick={() => setTopic(t.id)}
                                animate={{ rotateX: active ? 0 : 0, scale: active ? 1.02 : 1, x: active ? 8 : 0 }}
                                whileHover={{ rotateY: 6 }}
                                className={`flex items-center gap-4 rounded-2xl border p-4 text-left transition-colors ${active ? 'border-transparent bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-blue-500/25' : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-200'}`}>
                                <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${active ? 'bg-white/20' : 'bg-slate-100 dark:bg-white/10'}`}><Icon size={18} /></span>
                                <span>
                                    <span className="block font-semibold">{t.label}</span>
                                    <span className={`block text-sm ${active ? 'text-white/80' : 'text-slate-500 dark:text-slate-400'}`}>{t.text}</span>
                                </span>
                            </motion.button>
                        )
                    })}
                </div>
                <p className="mt-6 text-sm text-slate-500 dark:text-slate-400">Looking for quick answers? Try the <Link href="/help" className="font-semibold text-sky-600 hover:underline dark:text-cyan-300">Help Center</Link>.</p>
            </div>

            <div className="relative">
                <div aria-hidden className="absolute -inset-4 rounded-[40px] bg-gradient-to-br from-cyan-500/20 via-blue-600/10 to-violet-600/20 blur-2xl" />
                <div className="relative rounded-[32px] border border-slate-200 bg-white p-7 shadow-[0_40px_80px_-40px_rgba(15,23,42,0.4)] sm:p-10 dark:border-white/10 dark:bg-[#0f0d24]">
                    <AnimatePresence mode="wait">
                        {state === 'done' ? (
                            <motion.div key="done" initial={{ opacity: 0, rotateX: -30 }} animate={{ opacity: 1, rotateX: 0 }} className="flex min-h-[420px] flex-col items-center justify-center text-center">
                                <SuccessCheck className="h-20 w-20 text-emerald-500" />
                                <h3 className="mt-6 text-2xl font-bold text-slate-900 dark:text-white">Message sent</h3>
                                <p className="mt-2 max-w-sm text-slate-600 dark:text-slate-400">Thanks, {form.name.split(' ')[0]}. We read every message and will reply to {form.email}.</p>
                                <button onClick={() => { setState('idle'); setForm({ name: '', email: '', message: '' }) }} className="mt-8 rounded-full border border-slate-300 px-6 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-white/15 dark:text-white dark:hover:bg-white/5">Send another</button>
                            </motion.div>
                        ) : (
                            <motion.form key="form" onSubmit={submit} exit={{ opacity: 0, rotateX: 30 }} className="space-y-4">
                                <h3 className="text-2xl font-bold text-slate-900 dark:text-white">Send us a message</h3>
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <FloatingField label="Your name"><input required maxLength={80} placeholder="Your name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className={inputClass} /></FloatingField>
                                    <FloatingField label="Email"><input required type="email" placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className={inputClass} /></FloatingField>
                                </div>
                                <div className="rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-500 dark:border-white/10">Topic: <span className="font-semibold text-slate-900 dark:text-white">{TOPICS.find(t => t.id === topic)!.label}</span></div>
                                <FloatingField label="How can we help?"><textarea required minLength={10} maxLength={4000} rows={6} placeholder="How can we help?" value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} className={`${inputClass} resize-none`} /></FloatingField>
                                {state === 'error' && <p className="text-sm text-rose-500">{error}</p>}
                                <button disabled={state === 'sending'} className="group flex h-13 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-600 font-semibold text-white shadow-lg shadow-blue-500/30 transition-transform hover:scale-[1.01] disabled:opacity-70">
                                    {state === 'sending' ? <Loader2 size={18} className="animate-spin" /> : <>Send message <Send size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-1" /></>}
                                </button>
                            </motion.form>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </section>
    )
}

export function ContactView() {
    return (
        <SiteShell>
            <PageHero split eyebrow="Contact" title="Let’s" highlight="talk." subtitle="Questions, feedback, partnerships or a problem with your account. Send us a message and a real person will read it.">
                <DotGlobe />
            </PageHero>
            <ContactForm />
        </SiteShell>
    )
}

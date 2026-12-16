'use client'

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Check, Copy, Download, ChevronLeft, ChevronRight, RotateCcw, Shuffle, CheckCircle2, XCircle, Timer } from 'lucide-react'

/* ─── layout ─── */

export function Card({ title, icon, action, children, className = '' }: { title?: ReactNode; icon?: ReactNode; action?: ReactNode; children: ReactNode; className?: string }) {
    return (
        <section className={`rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.03] ${className}`}>
            {(title || action) && (
                <div className="mb-4 flex items-center justify-between gap-3">
                    {title && <h3 className="flex items-center gap-2 text-[15px] font-semibold text-slate-900 dark:text-white">{icon}{title}</h3>}
                    {action}
                </div>
            )}
            {children}
        </section>
    )
}

export function Tabs<T extends string>({ tabs, value, onChange }: { tabs: { id: T; label: string; count?: number }[]; value: T; onChange: (t: T) => void }) {
    return (
        <div className="flex gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1 dark:bg-white/[0.06]" role="tablist">
            {tabs.map(t => (
                <button
                    key={t.id}
                    role="tab"
                    aria-selected={value === t.id}
                    onClick={() => onChange(t.id)}
                    className={`relative shrink-0 rounded-lg px-3.5 py-2 text-[13px] font-medium transition-colors ${value === t.id ? 'text-slate-900 dark:text-white' : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'}`}
                >
                    {value === t.id && <motion.span layoutId="agent-tab" className="absolute inset-0 rounded-lg bg-white shadow-sm dark:bg-white/10" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
                    <span className="relative">{t.label}{t.count != null && <span className="ml-1.5 text-[11px] text-slate-400">{t.count}</span>}</span>
                </button>
            ))}
        </div>
    )
}

export function Bullets({ items }: { items: string[] }) {
    return (
        <ul className="space-y-1.5">
            {items.map((p, i) => (
                <li key={i} className="flex gap-2.5 text-[14px] leading-relaxed text-slate-700 dark:text-slate-300">
                    <span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-violet-500" />
                    <span>{p}</span>
                </li>
            ))}
        </ul>
    )
}

export function Empty({ children }: { children: ReactNode }) {
    return <p className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500 dark:border-white/10 dark:text-slate-400">{children}</p>
}

/* ─── copy / download ─── */

export function CopyButton({ text, label = 'Copy' }: { text: string; label?: string }) {
    const [done, setDone] = useState(false)
    return (
        <button
            onClick={async () => { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1600) }}
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5"
        >
            {done ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}{done ? 'Copied' : label}
        </button>
    )
}

export function downloadFile(name: string, content: string, type = 'text/markdown') {
    const url = URL.createObjectURL(new Blob([content], { type: `${type};charset=utf-8` }))
    const a = document.createElement('a')
    a.href = url
    a.download = name
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function DownloadButton({ name, content, type, label = 'Download' }: { name: string; content: string; type?: string; label?: string }) {
    return (
        <button
            onClick={() => downloadFile(name, content, type)}
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5"
        >
            <Download size={13} />{label}
        </button>
    )
}

/* ─── flashcards ─── */

export function Flashcards({ cards, known, onKnownChange }: { cards: { q: string; a: string }[]; known: number[]; onKnownChange: (k: number[]) => void }) {
    const [order, setOrder] = useState(() => cards.map((_, i) => i))
    const [pos, setPos] = useState(0)
    const [flipped, setFlipped] = useState(false)
    useEffect(() => { setOrder(cards.map((_, i) => i)); setPos(0); setFlipped(false) }, [cards])
    if (!cards.length) return <Empty>No flashcards in this result.</Empty>
    const idx = order[pos] ?? 0
    const card = cards[idx]
    const isKnown = known.includes(idx)
    const go = (d: number) => { setFlipped(false); setPos(p => (p + d + order.length) % order.length) }
    const mark = (k: boolean) => {
        onKnownChange(k ? Array.from(new Set([...known, idx])) : known.filter(x => x !== idx))
        go(1)
    }
    return (
        <div>
            <div className="mb-3 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>Card {pos + 1} of {order.length} · {known.length} known</span>
                <div className="flex gap-1.5">
                    <button onClick={() => { setOrder(o => [...o].sort(() => Math.random() - 0.5)); setPos(0); setFlipped(false) }} className="flex items-center gap-1 rounded-md px-2 py-1 hover:bg-slate-100 dark:hover:bg-white/5"><Shuffle size={12} /> Shuffle</button>
                    <button onClick={() => { setOrder(cards.map((_, i) => i).filter(i => !known.includes(i)).concat(known.filter(i => i < cards.length))); setPos(0); setFlipped(false) }} className="flex items-center gap-1 rounded-md px-2 py-1 hover:bg-slate-100 dark:hover:bg-white/5"><RotateCcw size={12} /> Unknown first</button>
                </div>
            </div>
            <button onClick={() => setFlipped(f => !f)} className="block w-full [perspective:1200px]" aria-label={flipped ? 'Show question' : 'Show answer'}>
                <motion.div
                    animate={{ rotateY: flipped ? 180 : 0 }}
                    transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                    className="relative h-56 w-full [transform-style:preserve-3d]"
                >
                    <div className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-50 to-indigo-50 p-6 text-center [backface-visibility:hidden] dark:border-violet-500/30 dark:from-violet-500/10 dark:to-indigo-500/10">
                        <span className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-violet-500">Question</span>
                        <span className="text-lg font-medium text-slate-900 dark:text-white">{card.q}</span>
                        <span className="mt-4 text-xs text-slate-400">Tap to flip</span>
                    </div>
                    <div className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-teal-50 p-6 text-center [backface-visibility:hidden] [transform:rotateY(180deg)] dark:border-emerald-500/30 dark:from-emerald-500/10 dark:to-teal-500/10">
                        <span className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-emerald-600">Answer</span>
                        <span className="text-base text-slate-800 dark:text-slate-100">{card.a}</span>
                    </div>
                </motion.div>
            </button>
            <div className="mt-4 flex items-center justify-between gap-2">
                <button onClick={() => go(-1)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-white/5" aria-label="Previous card"><ChevronLeft size={18} /></button>
                <div className="flex gap-2">
                    <button onClick={() => mark(false)} className="rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5">Still learning</button>
                    <button onClick={() => mark(true)} className={`rounded-lg px-3.5 py-2 text-sm font-medium text-white ${isKnown ? 'bg-emerald-600' : 'bg-emerald-500 hover:bg-emerald-600'}`}>I know this</button>
                </div>
                <button onClick={() => go(1)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-white/5" aria-label="Next card"><ChevronRight size={18} /></button>
            </div>
        </div>
    )
}

/* ─── multiple-choice quiz (optionally timed) ─── */

export type Mcq = { question: string; options: string[]; answer: number; explanation: string; topic?: string }
export type QuizAttempt = { answers: (number | null)[]; submitted: boolean; startedAt?: number; score?: number }

export function McqQuiz({ questions, attempt, onAttempt, minutes, onReviseWeak }: {
    questions: Mcq[]
    attempt: QuizAttempt | undefined
    onAttempt: (a: QuizAttempt) => void
    minutes?: number
    onReviseWeak?: (topics: string[]) => void
}) {
    const a: QuizAttempt = attempt && attempt.answers.length === questions.length ? attempt : { answers: questions.map(() => null), submitted: false }
    const [now, setNow] = useState(Date.now())
    const timed = !!minutes && !a.submitted
    const started = a.startedAt ?? null
    const left = started && minutes ? Math.max(0, minutes * 60 - Math.floor((now - started) / 1000)) : null
    const submitRef = useRef<() => void>(() => {})

    useEffect(() => {
        if (!timed || !started) return
        const t = setInterval(() => setNow(Date.now()), 1000)
        return () => clearInterval(t)
    }, [timed, started])

    const submit = () => {
        const score = a.answers.reduce<number>((n, x, i) => n + (x === questions[i].answer ? 1 : 0), 0)
        onAttempt({ ...a, submitted: true, score })
    }
    submitRef.current = submit
    useEffect(() => { if (left === 0 && !a.submitted) submitRef.current() }, [left, a.submitted])

    const byTopic = useMemo(() => {
        const m = new Map<string, { right: number; total: number }>()
        questions.forEach((q, i) => {
            const k = q.topic || 'General'
            const v = m.get(k) || { right: 0, total: 0 }
            v.total++
            if (a.answers[i] === q.answer) v.right++
            m.set(k, v)
        })
        return [...m.entries()]
    }, [questions, a.answers])

    if (!questions.length) return <Empty>No questions in this result.</Empty>

    if (minutes && !started && !a.submitted) {
        return (
            <div className="flex flex-col items-center gap-3 py-10 text-center">
                <Timer size={34} className="text-rose-500" />
                <p className="text-lg font-semibold text-slate-900 dark:text-white">{questions.length} questions · {minutes} minutes</p>
                <p className="max-w-sm text-sm text-slate-500 dark:text-slate-400">The timer starts when you begin and the exam submits itself when time runs out.</p>
                <button onClick={() => { onAttempt({ ...a, startedAt: Date.now() }); setNow(Date.now()) }} className="mt-2 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-rose-500/30">Start exam</button>
            </div>
        )
    }

    const answered = a.answers.filter(x => x !== null).length
    const pct = a.submitted ? Math.round(((a.score ?? 0) / questions.length) * 100) : 0
    const weak = byTopic.filter(([, v]) => v.right / v.total < 0.7).map(([k]) => k)

    return (
        <div className="space-y-4">
            {a.submitted ? (
                <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-violet-50 p-5 dark:border-white/10 dark:from-white/[0.03] dark:to-violet-500/10">
                    <div className="flex flex-wrap items-center gap-5">
                        <div className="relative h-20 w-20">
                            <svg viewBox="0 0 36 36" className="h-20 w-20 -rotate-90">
                                <circle cx="18" cy="18" r="15.9" fill="none" stroke="currentColor" strokeWidth="3" className="text-slate-200 dark:text-white/10" />
                                <circle cx="18" cy="18" r="15.9" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray={`${pct} 100`} strokeLinecap="round" className={pct >= 70 ? 'text-emerald-500' : pct >= 40 ? 'text-amber-500' : 'text-rose-500'} />
                            </svg>
                            <span className="absolute inset-0 flex items-center justify-center text-lg font-bold text-slate-900 dark:text-white">{pct}%</span>
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="text-lg font-semibold text-slate-900 dark:text-white">{a.score} / {questions.length} correct</p>
                            <div className="mt-2 flex flex-wrap gap-2">
                                {byTopic.map(([t, v]) => (
                                    <span key={t} className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${v.right / v.total >= 0.7 ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300' : 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'}`}>{t}: {v.right}/{v.total}</span>
                                ))}
                            </div>
                        </div>
                        <div className="flex flex-col gap-2">
                            <button onClick={() => onAttempt({ answers: questions.map(() => null), submitted: false })} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-white dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5">Retake</button>
                            {onReviseWeak && weak.length > 0 && <button onClick={() => onReviseWeak(weak)} className="rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-violet-700">Revise weak topics</button>}
                        </div>
                    </div>
                </div>
            ) : (
                <div className="sticky top-0 z-10 flex items-center justify-between rounded-xl bg-white/90 px-1 py-2 text-sm backdrop-blur dark:bg-[#0f0e1d]/90">
                    <span className="text-slate-500 dark:text-slate-400">{answered} of {questions.length} answered</span>
                    {left !== null && <span className={`flex items-center gap-1.5 font-mono font-semibold ${left < 60 ? 'text-rose-500' : 'text-slate-700 dark:text-slate-200'}`}><Timer size={15} />{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</span>}
                </div>
            )}

            {questions.map((q, i) => (
                <div key={i} className="rounded-2xl border border-slate-200/80 p-4 dark:border-white/10">
                    <p className="mb-3 text-[14.5px] font-medium text-slate-900 dark:text-white"><span className="mr-2 text-violet-500">Q{i + 1}.</span>{q.question}</p>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {q.options.map((o, j) => {
                            const chosen = a.answers[i] === j
                            const right = a.submitted && j === q.answer
                            const wrong = a.submitted && chosen && j !== q.answer
                            return (
                                <button
                                    key={j}
                                    disabled={a.submitted}
                                    onClick={() => { const next = [...a.answers]; next[i] = j; onAttempt({ ...a, answers: next }) }}
                                    className={`flex items-start gap-2.5 rounded-xl border px-3 py-2.5 text-left text-[13.5px] transition
                                        ${right ? 'border-emerald-400 bg-emerald-50 text-emerald-900 dark:bg-emerald-500/10 dark:text-emerald-200'
                                            : wrong ? 'border-rose-400 bg-rose-50 text-rose-900 dark:bg-rose-500/10 dark:text-rose-200'
                                            : chosen ? 'border-violet-400 bg-violet-50 text-violet-900 dark:bg-violet-500/15 dark:text-violet-100'
                                            : 'border-slate-200 text-slate-700 hover:border-violet-300 dark:border-white/10 dark:text-slate-300 dark:hover:border-violet-500/40'}`}
                                >
                                    <span className="mt-px flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current text-[10px] font-semibold">{String.fromCharCode(65 + j)}</span>
                                    <span className="flex-1">{o}</span>
                                    {right && <CheckCircle2 size={16} className="shrink-0 text-emerald-500" />}
                                    {wrong && <XCircle size={16} className="shrink-0 text-rose-500" />}
                                </button>
                            )
                        })}
                    </div>
                    <AnimatePresence>
                        {a.submitted && q.explanation && (
                            <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-[13px] text-slate-600 dark:bg-white/[0.04] dark:text-slate-300">
                                <span className="font-semibold">Why: </span>{q.explanation}
                            </motion.p>
                        )}
                    </AnimatePresence>
                </div>
            ))}

            {!a.submitted && (
                <button onClick={submit} disabled={answered === 0} className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-500/25 disabled:opacity-50">
                    Submit answers {answered < questions.length && `(${questions.length - answered} unanswered)`}
                </button>
            )}
        </div>
    )
}

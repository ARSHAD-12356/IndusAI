'use client'

import { useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react'
import Link from 'next/link'
import {
    motion, AnimatePresence, useAnimationFrame, useMotionTemplate, useMotionValue, useReducedMotion,
    useSpring, useTransform,
} from 'framer-motion'
import {
    ArrowLeft, Zap, CodeXml, Search, GraduationCap, Stethoscope, Presentation, BriefcaseBusiness,
    Check, LoaderCircle,
} from 'lucide-react'
import { RobotMascot } from '@/components/agent/RobotMascot'
import { Logo, LogoMark } from '@/components/brand/Logo'
import { ModeToggle } from '@/components/mode-toggle'

type Icon = ComponentType<{ size?: number; className?: string; strokeWidth?: number }>

export const ease = [0.22, 1, 0.36, 1] as const

/* ───────────────────────── 3D scene (left panel) ───────────────────────── */

const ORBITERS: { icon: Icon; label: string; tone: string }[] = [
    { icon: GraduationCap, label: 'Student', tone: 'from-violet-500 to-indigo-500' },
    { icon: Stethoscope, label: 'Doctor', tone: 'from-emerald-500 to-teal-500' },
    { icon: CodeXml, label: 'Engineer', tone: 'from-sky-500 to-blue-600' },
    { icon: Presentation, label: 'Teacher', tone: 'from-amber-500 to-orange-500' },
    { icon: BriefcaseBusiness, label: 'Business', tone: 'from-fuchsia-500 to-pink-500' },
]

const FEATURES: { icon: Icon; label: string; tone: string }[] = [
    { icon: Zap, label: 'AI-powered answers', tone: 'text-amber-300' },
    { icon: CodeXml, label: 'Code generation', tone: 'text-sky-300' },
    { icon: Search, label: 'Research assistant', tone: 'text-violet-300' },
]

const TASKS = [
    { task: 'Prepare me for Friday’s physics exam', steps: ['Reading syllabus', 'Building study plan', 'Generating MCQs'] },
    { task: 'Summarise the latest diabetes guidelines', steps: ['Searching journals', 'Comparing guidelines', 'Adding citations'] },
    { task: 'Find and fix the memory leak in our API', steps: ['Profiling the service', 'Locating the leak', 'Writing the patch'] },
]

/** Profession icons orbiting the robot on a tilted 3D ring; depth drives scale, blur and stacking. */
function Orbit({ radius, tilt, speed, reduce }: { radius: number; tilt: number; speed: number; reduce: boolean }) {
    const refs = useRef<(HTMLDivElement | null)[]>([])
    const angle = useRef(0)
    useAnimationFrame((_, delta) => {
        if (!reduce) angle.current += (delta / 1000) * speed
        ORBITERS.forEach((_, i) => {
            const el = refs.current[i]
            if (!el) return
            const a = angle.current + (i / ORBITERS.length) * Math.PI * 2
            const x = Math.cos(a) * radius
            const y = Math.sin(a) * radius * tilt
            const depth = (Math.sin(a) + 1) / 2 // 0 = back, 1 = front
            el.style.transform = `translate(-50%, -50%) translate3d(${x}px, ${y}px, 0) scale(${0.62 + depth * 0.5})`
            el.style.zIndex = String(depth > 0.5 ? 30 : 5)
            el.style.opacity = String(0.4 + depth * 0.6)
            el.style.filter = `blur(${(1 - depth) * 1.6}px)`
        })
    })
    return (
        <>
            {ORBITERS.map((o, i) => {
                const Icon = o.icon
                return (
                    <div key={o.label} ref={el => { refs.current[i] = el }} className="absolute left-1/2 top-1/2 will-change-transform">
                        <div className="flex items-center gap-2 rounded-2xl border border-white/15 bg-white/[0.07] py-1.5 pl-1.5 pr-3.5 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.6)] backdrop-blur-md">
                            <span className={`flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br ${o.tone} text-white`}>
                                <Icon size={16} />
                            </span>
                            <span className="text-[13px] font-semibold text-white">{o.label}</span>
                        </div>
                    </div>
                )
            })}
        </>
    )
}

/** Glass card where the agent "works" through a task, cycling every few seconds. */
function AgentTicker({ reduce }: { reduce: boolean }) {
    const [i, setI] = useState(0)
    const [done, setDone] = useState(0)
    useEffect(() => {
        if (reduce) { setDone(3); return }
        setDone(0)
        const timers = [1, 2, 3].map(n => setTimeout(() => setDone(n), 700 + n * 750))
        const next = setTimeout(() => setI(v => (v + 1) % TASKS.length), 4600)
        return () => { timers.forEach(clearTimeout); clearTimeout(next) }
    }, [i, reduce])
    const t = TASKS[i]
    return (
        <div className="h-[172px] w-[360px] overflow-hidden rounded-2xl border border-white/10 bg-white/[0.05] p-4 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.8)] backdrop-blur-xl">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-cyan-300">
                <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-70" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-400" />
                </span>
                Agent working
            </div>
            <AnimatePresence mode="wait">
                <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.4, ease }}>
                    <p className="mt-2 line-clamp-2 h-[42px] text-[14px] font-medium leading-[21px] text-white">“{t.task}”</p>
                    <ul className="mt-3 space-y-1.5">
                        {t.steps.map((s, n) => {
                            const state = n < done ? 'done' : n === done ? 'run' : 'wait'
                            return (
                                <li key={s} className={`flex items-center gap-2 text-[12.5px] transition-colors duration-300 ${state === 'wait' ? 'text-slate-500' : 'text-slate-200'}`}>
                                    <span className={`flex h-4 w-4 items-center justify-center rounded-full transition-colors duration-300 ${state === 'done' ? 'bg-emerald-500' : 'bg-white/10'}`}>
                                        {state === 'done' && <Check size={10} strokeWidth={3} className="text-white" />}
                                        {state === 'run' && <LoaderCircle size={10} className="animate-spin text-cyan-300" />}
                                    </span>
                                    {s}
                                </li>
                            )
                        })}
                    </ul>
                </motion.div>
            </AnimatePresence>
        </div>
    )
}

const HEADLINES = [
    ['Your intelligent AI assistant.', 'Think faster. Build smarter.'],
    ['One AI agent for every profession.', 'Plan. Research. Deliver.'],
    ['From a single task to a finished result.', 'Ask once. Get it done.'],
    ['Built in India, made for the world.', 'Work smarter, not harder.'],
]

/** One line whose words rise into place through a mask, one after another. */
function WordLine({ text, active, delay, className = '' }: { text: string; active: boolean; delay: number; className?: string }) {
    const words = text.split(' ')
    return (
        <span className="block">
            {words.map((w, k) => (
                <span key={k} className="inline-block overflow-hidden pb-[0.12em] align-top [margin-bottom:-0.12em]">
                    <motion.span
                        className={`inline-block ${className}`}
                        initial={{ y: '110%', opacity: 0 }}
                        animate={{ y: active ? '0%' : '-110%', opacity: active ? 1 : 0 }}
                        transition={{
                            y: { duration: 0.7, ease, delay: active ? delay + k * 0.06 : k * 0.03 },
                            opacity: { duration: 0.35, delay: active ? delay + k * 0.06 : k * 0.03 + 0.2 },
                        }}
                    >
                        {w}
                    </motion.span>
                    {k < words.length - 1 && '\u00a0'}
                </span>
            ))}
        </span>
    )
}

/**
 * Headline that changes every few seconds with a smooth word-by-word rise. Every variant sits
 * in the same grid cell, so the box is always as tall as the longest one and nothing moves.
 */
function RotatingHeadline({ reduce }: { reduce: boolean }) {
    const [i, setI] = useState(0)
    const [prev, setPrev] = useState<number | null>(null)
    useEffect(() => {
        if (reduce) return
        const t = setInterval(() => setI(v => { setPrev(v); return (v + 1) % HEADLINES.length }), 3000)
        return () => clearInterval(t)
    }, [reduce])
    return (
        <div className="grid text-[26px] font-bold leading-tight text-white xl:text-[30px]" aria-live="polite">
            {HEADLINES.map(([a, b], n) => {
                const active = n === i
                // Only the incoming and outgoing variants animate; the rest stay invisible.
                const parked = !active && n !== prev
                return (
                    <p key={a} aria-hidden={!active} className={`[grid-area:1/1] ${parked ? 'invisible' : ''}`}>
                        {parked ? (
                            // invisible copy keeps the cell as tall as the longest headline
                            <>
                                <span className="block">{a}</span>
                                <span className="block">{b}</span>
                            </>
                        ) : (
                            <>
                                <WordLine text={a} active={active} delay={0.25} />
                                <WordLine text={b} active={active} delay={0.45} className="bg-gradient-to-r from-cyan-300 via-sky-400 to-violet-400 bg-clip-text text-transparent" />
                            </>
                        )}
                    </p>
                )
            })}
        </div>
    )
}

function AuthScene() {
    const reduce = !!useReducedMotion()
    const mx = useMotionValue(0)
    const my = useMotionValue(0)
    const rx = useSpring(useTransform(my, [-0.5, 0.5], [9, -9]), { stiffness: 120, damping: 18 })
    const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-12, 12]), { stiffness: 120, damping: 18 })
    const glowX = useTransform(mx, [-0.5, 0.5], ['30%', '70%'])
    const glowY = useTransform(my, [-0.5, 0.5], ['30%', '70%'])
    const glow = useMotionTemplate`radial-gradient(600px circle at ${glowX} ${glowY}, rgba(99,102,241,0.28), transparent 60%)`

    return (
        <div
            className="relative hidden h-full min-h-[640px] overflow-hidden bg-[#07061a] lg:flex lg:flex-col"
            onMouseMove={e => {
                if (reduce) return
                const r = e.currentTarget.getBoundingClientRect()
                mx.set((e.clientX - r.left) / r.width - 0.5)
                my.set((e.clientY - r.top) / r.height - 0.5)
            }}
            onMouseLeave={() => { mx.set(0); my.set(0) }}
        >
            {/* light that follows the cursor */}
            <motion.div className="pointer-events-none absolute inset-0" style={{ background: glow }} />
            <div className="pointer-events-none absolute -left-32 top-10 h-96 w-96 rounded-full bg-violet-600/25 blur-[110px]" />
            <div className="pointer-events-none absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-cyan-500/20 blur-[110px]" />

            {/* perspective grid floor */}
            <div className="pointer-events-none absolute inset-x-[-30%] bottom-[-8%] h-[55%] [perspective:600px]">
                <div
                    className="h-full w-full origin-bottom animate-[grid-scroll_3s_linear_infinite] [transform:rotateX(62deg)]"
                    style={{
                        backgroundImage: 'linear-gradient(rgba(129,140,248,0.35) 1px, transparent 1px), linear-gradient(90deg, rgba(129,140,248,0.35) 1px, transparent 1px)',
                        backgroundSize: '56px 56px',
                        maskImage: 'linear-gradient(to top, black 10%, transparent 85%)',
                        WebkitMaskImage: 'linear-gradient(to top, black 10%, transparent 85%)',
                    }}
                />
            </div>

            {/* stars */}
            {Array.from({ length: 26 }, (_, i) => (
                <span
                    key={i}
                    className="pointer-events-none absolute h-[2px] w-[2px] rounded-full bg-white animate-[twinkle_4s_ease-in-out_infinite]"
                    style={{ left: `${(i * 37) % 100}%`, top: `${(i * 53) % 60}%`, animationDelay: `${(i % 7) * 0.6}s` }}
                />
            ))}

            {/* header */}
            <div className="relative z-40 flex items-center justify-between px-10 pt-8">
                <Link href="/" className="group"><Logo size={38} className="[&>span:last-child]:text-white" /></Link>
            </div>

            {/* 3D stage */}
            <div className="relative z-10 flex flex-1 items-center justify-center [perspective:1200px]">
                <motion.div style={{ rotateX: rx, rotateY: ry, transformStyle: 'preserve-3d' }} className="relative h-[340px] w-[480px]">
                    {/* rings */}
                    <div className="absolute left-1/2 top-1/2 h-[150px] w-[440px] -translate-x-1/2 -translate-y-1/2 rounded-[50%] border border-indigo-400/30 shadow-[0_0_40px_rgba(99,102,241,0.25)_inset]" />
                    <div className="absolute left-1/2 top-1/2 h-[210px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-[50%] border border-dashed border-cyan-400/20" />
                    {/* pulse */}
                    {[0, 1, 2].map(n => (
                        <motion.span
                            key={n}
                            className="absolute left-1/2 top-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full border border-violet-400/40"
                            animate={reduce ? undefined : { scale: [0.6, 1.9], opacity: [0.6, 0] }}
                            transition={{ duration: 3.6, repeat: Infinity, delay: n * 1.2, ease: 'easeOut' }}
                        />
                    ))}
                    {/* robot */}
                    <motion.div
                        className="absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2"
                        style={{ translateZ: 60 }}
                        animate={reduce ? undefined : { y: [-8, 8, -8] }}
                        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                    >
                        <div className="absolute inset-6 rounded-full bg-violet-500/40 blur-3xl" />
                        <RobotMascot variant="bust" className="relative h-[190px] w-[190px] drop-shadow-[0_0_35px_rgba(139,92,246,0.55)]" />
                    </motion.div>
                    <Orbit radius={230} tilt={0.34} speed={0.35} reduce={reduce} />
                </motion.div>
            </div>

            {/* copy + features + live agent */}
            <div className="relative z-30 grid grid-cols-[1fr_auto] items-end gap-6 px-10 pb-10">
                <div>
                    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.3, ease }}>
                        <RotatingHeadline reduce={reduce} />
                    </motion.div>
                    <div className="mt-5 flex flex-wrap gap-2">
                        {FEATURES.map((f, i) => {
                            const Icon = f.icon
                            return (
                                <motion.span
                                    key={f.label}
                                    initial={{ opacity: 0, y: 12, scale: 0.9 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    transition={{ duration: 0.6, delay: 0.5 + i * 0.1, ease }}
                                    className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3.5 py-1.5 text-[13px] text-slate-200 backdrop-blur"
                                >
                                    <Icon size={14} className={f.tone} /> {f.label}
                                </motion.span>
                            )
                        })}
                    </div>
                </div>
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, delay: 0.6, ease }} className="hidden 2xl:block">
                    <AgentTicker reduce={reduce} />
                </motion.div>
            </div>
        </div>
    )
}

/* ───────────────────────── shell ───────────────────────── */

export function AuthShell({ mode, children }: { mode: 'login' | 'signup'; children: ReactNode }) {
    return (
        <div className="relative min-h-screen bg-background lg:grid lg:h-screen lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:overflow-hidden">
            <AuthScene />

            <div className="relative flex min-h-screen flex-col overflow-y-auto lg:min-h-0" data-lenis-prevent>
                {/* soft brand glow behind the form */}
                <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-violet-500/10 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-24 -left-10 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />

                <div className="relative z-10 flex items-center justify-between px-6 pt-6 sm:px-10">
                    <Link
                        href="/"
                        className="group flex items-center gap-2 rounded-full border border-border bg-background/70 py-1.5 pl-1.5 pr-4 text-sm text-muted-foreground backdrop-blur transition hover:border-violet-400/50 hover:text-foreground"
                    >
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent transition group-hover:-translate-x-0.5 group-hover:bg-violet-500 group-hover:text-white">
                            <ArrowLeft size={15} />
                        </span>
                        Home
                    </Link>
                    <span className="lg:hidden"><Link href="/" className="group"><LogoMark size={34} /></Link></span>
                    <ModeToggle />
                </div>

                <div className="relative z-10 mx-auto flex w-full max-w-[440px] flex-1 flex-col justify-center px-6 py-6">
                    {/* sign in / sign up switch */}
                    <div className="mb-6 grid grid-cols-2 rounded-full border border-border bg-accent/60 p-1 text-sm font-medium">
                        {(['login', 'signup'] as const).map(m => (
                            <Link key={m} href={m === 'login' ? '/login' : '/signup'} className={`relative rounded-full py-2 text-center transition-colors ${mode === m ? 'text-white' : 'text-muted-foreground hover:text-foreground'}`}>
                                {mode === m && (
                                    <motion.span layoutId="auth-tab" className="absolute inset-0 rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 shadow-lg shadow-violet-500/30" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />
                                )}
                                <span className="relative">{m === 'login' ? 'Sign in' : 'Sign up'}</span>
                            </Link>
                        ))}
                    </div>
                    {children}
                </div>

                <div className="relative z-10 flex justify-center gap-4 pb-6 text-xs text-muted-foreground/70">
                    <Link href="/terms" className="hover:text-foreground">Terms of Use</Link>
                    <span className="text-border">|</span>
                    <Link href="/privacy" className="hover:text-foreground">Privacy Policy</Link>
                </div>
            </div>
        </div>
    )
}

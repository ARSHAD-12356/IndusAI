'use client'

import { useEffect, useRef, useState, type ComponentType } from 'react'
import Link from 'next/link'
import {
  motion, AnimatePresence, useMotionTemplate, useMotionValue, useReducedMotion,
  useScroll, useSpring, useTransform, type MotionValue,
} from 'framer-motion'
import {
  ArrowRight, Play, Sparkles, GraduationCap, Stethoscope, CodeXml, Presentation,
  BriefcaseBusiness, Check, LoaderCircle, Bot, MessageSquare, ShieldCheck, Workflow, Star,
} from 'lucide-react'
import { RobotMascot } from '@/components/agent/RobotMascot'

type Icon = ComponentType<{ size?: number; className?: string; strokeWidth?: number }>

/* ───────────────────────── content ───────────────────────── */

const PROFESSIONS: {
  id: string; label: string; plural: string; icon: Icon; person: string
  task: string; steps: string[]; result: string
  accent: string; soft: string; text: string
}[] = [
  {
    id: 'student', label: 'Student', plural: 'Students', icon: GraduationCap, person: 'Aarav',
    task: 'Prepare me for Friday’s physics exam',
    steps: ['Reading your syllabus', 'Building a 4-day study plan', 'Generating 20 practice MCQs', 'Scheduling revision reminders'],
    result: 'Study plan + quiz ready',
    accent: 'from-violet-500 to-indigo-500', soft: 'bg-violet-500/10', text: 'text-violet-500',
  },
  {
    id: 'doctor', label: 'Doctor', plural: 'Doctors', icon: Stethoscope, person: 'Dr. Mehta',
    task: 'Summarise the latest type-2 diabetes guidelines',
    steps: ['Searching medical journals', 'Comparing current guidelines', 'Drafting a clinical summary', 'Adding citations'],
    result: 'Cited summary ready',
    accent: 'from-emerald-500 to-teal-500', soft: 'bg-emerald-500/10', text: 'text-emerald-500',
  },
  {
    id: 'engineer', label: 'Engineer', plural: 'Engineers', icon: CodeXml, person: 'Riya',
    task: 'Find and fix the memory leak in our API',
    steps: ['Scanning the codebase', 'Profiling memory usage', 'Writing the patch', 'Running all tests'],
    result: 'Fix ready · 48/48 tests pass',
    accent: 'from-sky-500 to-blue-600', soft: 'bg-sky-500/10', text: 'text-sky-500',
  },
  {
    id: 'teacher', label: 'Teacher', plural: 'Teachers', icon: Presentation, person: 'Ms. Kapoor',
    task: 'Plan a week of Class 8 science lessons',
    steps: ['Mapping chapter objectives', 'Designing 5 lesson plans', 'Creating worksheets', 'Building a weekly quiz'],
    result: 'Lesson pack ready',
    accent: 'from-amber-500 to-orange-500', soft: 'bg-amber-500/10', text: 'text-amber-500',
  },
  {
    id: 'business', label: 'Business', plural: 'Founders', icon: BriefcaseBusiness, person: 'Kabir',
    task: 'Build a go-to-market plan for our new app',
    steps: ['Researching the market', 'Analysing 6 competitors', 'Modelling pricing', 'Drafting the launch roadmap'],
    result: 'GTM plan ready',
    accent: 'from-fuchsia-500 to-pink-500', soft: 'bg-fuchsia-500/10', text: 'text-fuchsia-500',
  },
]

// Grid cells that glow on their own (column, row, delay) — fixed so server and client render the same
const LIT_CELLS: [number, number, number][] = [
  [2, 2, 0], [5, 1, 1.2], [9, 3, 2.4], [14, 2, 0.6], [18, 4, 1.8], [21, 1, 3],
  [3, 7, 2.1], [7, 9, 0.9], [12, 8, 2.7], [16, 10, 1.5], [20, 7, 0.3], [24, 9, 2.2],
]
const CELL = 56
const EASE = [0.22, 1, 0.36, 1] as const

const gridLines = (color: string) => ({
  backgroundImage: `linear-gradient(to right, ${color} 1px, transparent 1px), linear-gradient(to bottom, ${color} 1px, transparent 1px)`,
  backgroundSize: `${CELL}px ${CELL}px`,
})

/* ───────────────────────── background ───────────────────────── */

function GridBackground({ mx, my }: { mx: MotionValue<number>; my: MotionValue<number> }) {
  const spotlight = useMotionTemplate`radial-gradient(260px circle at ${mx}px ${my}px, black, transparent 75%)`
  const fadeMask = 'radial-gradient(ellipse 75% 65% at 50% 35%, black 30%, transparent 85%)'
  const floorMask = 'linear-gradient(to top, black 10%, transparent 80%)'

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* base wash */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(99,102,241,0.16),transparent_70%)] dark:bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(99,102,241,0.28),transparent_70%)]" />

      {/* flat grid, faded toward the edges */}
      <div
        className="absolute inset-0 [--grid:rgba(79,70,229,0.09)] dark:[--grid:rgba(255,255,255,0.06)]"
        style={{ ...gridLines('var(--grid)'), maskImage: fadeMask, WebkitMaskImage: fadeMask }}
      >
        {LIT_CELLS.map(([c, r, d]) => (
          <span
            key={`${c}-${r}`}
            className="absolute bg-indigo-500/15 opacity-0 animate-[cell-glow_6s_ease-in-out_infinite] dark:bg-indigo-400/15"
            style={{ left: c * CELL + 1, top: r * CELL + 1, width: CELL - 1, height: CELL - 1, animationDelay: `${d}s` }}
          />
        ))}
      </div>

      {/* grid lit up around the cursor */}
      <motion.div
        className="absolute inset-0 [--grid-hi:rgba(99,102,241,0.45)] dark:[--grid-hi:rgba(165,180,252,0.35)]"
        style={{ ...gridLines('var(--grid-hi)'), maskImage: spotlight, WebkitMaskImage: spotlight }}
      />

      {/* 3D perspective floor */}
      <div className="absolute inset-x-0 bottom-0 h-[42%] overflow-hidden [perspective:600px]">
        <div
          className="absolute inset-x-[-50%] bottom-[-10%] h-[160%] origin-bottom animate-[grid-scroll_3s_linear_infinite] [transform:rotateX(62deg)] [--floor:rgba(124,58,237,0.18)] dark:[--floor:rgba(167,139,250,0.22)]"
          style={{ ...gridLines('var(--floor)'), maskImage: floorMask, WebkitMaskImage: floorMask }}
        />
      </div>

      {/* glow orbs */}
      <div className="absolute -left-40 top-1/4 h-[520px] w-[520px] rounded-full bg-blue-500/15 blur-[120px] dark:bg-blue-600/20" />
      <div className="absolute -right-32 top-10 h-[480px] w-[480px] rounded-full bg-violet-500/15 blur-[120px] dark:bg-violet-600/25" />
    </div>
  )
}

/* ───────────────────────── 3D agent showcase ───────────────────────── */

function AgentShowcase({ index }: { index: number }) {
  const p = PROFESSIONS[index]
  const [typed, setTyped] = useState('')
  const [done, setDone] = useState(0) // steps finished
  const reduce = useReducedMotion()

  // Type the task, then tick the steps off one by one
  useEffect(() => {
    let cancelled = false
    const timers: number[] = []
    if (reduce) {
      setTyped(p.task)
      setDone(p.steps.length)
      return
    }
    setTyped('')
    setDone(0)

    let i = 0
    const type = () => {
      if (cancelled) return
      i += 1
      setTyped(p.task.slice(0, i))
      if (i < p.task.length) timers.push(window.setTimeout(type, 28))
      else p.steps.forEach((_, s) => timers.push(window.setTimeout(() => { if (!cancelled) setDone(s + 1) }, 700 + s * 850)))
    }
    timers.push(window.setTimeout(type, 350))
    return () => { cancelled = true; timers.forEach(t => window.clearTimeout(t)) }
  }, [p, reduce])

  const Icon = p.icon
  const typingDone = typed.length === p.task.length
  const finished = done >= p.steps.length

  return (
    <div className="relative rounded-[22px] border border-white/60 bg-white/80 shadow-[0_40px_120px_-30px_rgba(76,29,149,0.45)] backdrop-blur-xl dark:border-white/10 dark:bg-[#121027]/85">
      {/* window chrome */}
      <div className="flex items-center gap-2 border-b border-slate-200/70 px-4 py-3 dark:border-white/10">
        <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
        <span className="ml-3 truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">IndusAI · {p.label} Agent</span>
        <span className="ml-auto flex shrink-0 items-center gap-1 rounded-full bg-slate-100 p-0.5 text-[10px] font-medium dark:bg-white/5">
          <span className="flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-slate-800 shadow-sm dark:bg-white/10 dark:text-white"><Bot size={10} /> Agent</span>
          <span className="flex items-center gap-1 px-2 py-0.5 text-slate-400"><MessageSquare size={10} /> Chat</span>
        </span>
      </div>

      <div className="flex">
        {/* mini sidebar */}
        <div className="hidden w-[52px] shrink-0 flex-col items-center gap-3 border-r border-slate-200/70 py-4 sm:flex dark:border-white/10">
          <span className={`flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br ${p.accent} text-white transition-colors`}><Icon size={14} /></span>
          {[0, 1, 2, 3, 4].map(i => <span key={i} className="h-1.5 w-6 rounded-full bg-slate-200 dark:bg-white/10" />)}
        </div>

        <div className="min-w-0 flex-1 p-5 pb-12">
          <AnimatePresence mode="wait">
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35 }}
            >
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Good morning,</p>
              <p className="text-base font-semibold text-slate-900 dark:text-white">{p.person} 👋</p>

              {/* task input */}
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 shadow-sm dark:border-white/10 dark:bg-white/5">
                <Sparkles size={14} className={`shrink-0 ${p.text}`} />
                <span className="min-w-0 flex-1 truncate text-[12px] text-slate-700 dark:text-slate-200">
                  {typed}
                  {!typingDone && <span className="ml-0.5 inline-block h-3 w-px translate-y-0.5 animate-pulse bg-slate-500" />}
                </span>
                <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${p.accent} text-white`}><ArrowRight size={11} /></span>
              </div>

              {/* agent steps */}
              <div className="mt-4 space-y-1.5">
                {p.steps.map((s, i) => {
                  const state = i < done ? 'done' : i === done && typingDone ? 'active' : 'idle'
                  return (
                    <div key={s} className={`flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[12px] transition-colors duration-300 ${state === 'active' ? p.soft : ''}`}>
                      <span className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${state === 'done' ? `bg-gradient-to-br ${p.accent} text-white` : 'border border-slate-300 dark:border-white/20'}`}>
                        {state === 'done' && <Check size={10} strokeWidth={3} />}
                        {state === 'active' && <LoaderCircle size={10} className={`animate-spin ${p.text}`} />}
                      </span>
                      <span className={state === 'idle' ? 'text-slate-400 dark:text-slate-500' : 'text-slate-700 dark:text-slate-200'}>{s}</span>
                    </div>
                  )
                })}
              </div>

              {/* progress */}
              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
                <motion.div
                  className={`h-full rounded-full bg-gradient-to-r ${p.accent}`}
                  initial={{ width: 0 }}
                  animate={{ width: `${(done / p.steps.length) * 100}%` }}
                  transition={{ duration: 0.5, ease: 'easeOut' }}
                />
              </div>
              <p className="mt-2 text-[10px] text-slate-500 dark:text-slate-400">
                {finished ? 'Task complete' : `Agent working · step ${Math.min(done + 1, p.steps.length)} of ${p.steps.length}`}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* result toast, floating in front of the card */}
      <AnimatePresence>
        {finished && (
          <motion.div
            key={`${p.id}-done`}
            initial={{ opacity: 0, y: 16, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="absolute -bottom-7 left-6 flex items-center gap-2.5 rounded-xl border border-white/70 bg-white px-3.5 py-2.5 shadow-xl shadow-indigo-900/15 dark:border-white/10 dark:bg-[#1a1735]"
            style={{ transform: 'translateZ(60px)' }}
          >
            <span className={`flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br ${p.accent} text-white`}><Check size={14} strokeWidth={3} /></span>
            <span>
              <span className="block text-[12px] font-semibold text-slate-900 dark:text-white">{p.result}</span>
              <span className="block text-[10px] text-slate-500 dark:text-slate-400">Delivered by your {p.label} Agent</span>
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ───────────────────────── hero ───────────────────────── */

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  // cursor position (grid spotlight) and normalised position for the 3D tilt (-0.5..0.5)
  const mx = useMotionValue(-1000)
  const my = useMotionValue(-1000)
  const tx = useMotionValue(0)
  const ty = useMotionValue(0)
  const tiltX = useSpring(useTransform(ty, [-0.5, 0.5], [10, -10]), { stiffness: 120, damping: 18 })
  const tiltY = useSpring(useTransform(tx, [-0.5, 0.5], [-14, 14]), { stiffness: 120, damping: 18 })

  // scroll-driven 3D: the showcase tips back and shrinks, the copy drifts up and fades
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end start'] })
  const scrollRotate = useTransform(scrollYProgress, [0, 1], [0, 28])
  const showcaseScale = useTransform(scrollYProgress, [0, 1], [1, 0.86])
  const showcaseY = useTransform(scrollYProgress, [0, 1], [0, 120])
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -90])
  const copyOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0])
  const floatFar = useTransform(scrollYProgress, [0, 1], [0, -160])
  const floatNear = useTransform(scrollYProgress, [0, 1], [0, 80])
  const rotateX = useTransform(() => tiltX.get() + scrollRotate.get())

  // rotate through professions until the visitor picks one
  useEffect(() => {
    if (paused || reduce) return
    const t = window.setInterval(() => setIndex(i => (i + 1) % PROFESSIONS.length), 7000)
    return () => window.clearInterval(t)
  }, [paused, reduce])

  const onMove = (e: React.MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    mx.set(e.clientX - r.left)
    my.set(e.clientY - r.top)
    tx.set((e.clientX - r.left) / r.width - 0.5)
    ty.set((e.clientY - r.top) / r.height - 0.5)
  }
  const onLeave = () => {
    mx.set(-1000); my.set(-1000); tx.set(0); ty.set(0)
  }

  const p = PROFESSIONS[index]
  const fade = (delay: number) => ({
    initial: { opacity: 0, y: reduce ? 0 : 24, filter: 'blur(6px)' },
    animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
    transition: { duration: 0.7, delay, ease: EASE },
  })

  return (
    <section
      ref={sectionRef}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className="relative isolate overflow-hidden bg-[#fafaff] dark:bg-[#07061a]"
    >
      <GridBackground mx={mx} my={my} />

      <div className="relative z-10 mx-auto grid w-full max-w-[88rem] grid-cols-1 items-center gap-16 px-5 pb-24 pt-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:px-8 lg:pt-20">
        {/* ── copy ── */}
        <motion.div style={reduce ? undefined : { y: copyY, opacity: copyOpacity }} className="min-w-0 max-w-xl">
          <motion.div {...fade(0)} className="inline-flex items-center gap-2 rounded-full border border-indigo-200/70 bg-white/70 py-1 pl-1 pr-3 text-xs font-medium text-indigo-700 shadow-sm backdrop-blur dark:border-indigo-400/20 dark:bg-white/5 dark:text-indigo-200">
            <span className="rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 px-2 py-0.5 text-[10px] font-semibold text-white">NEW</span>
            Profession-specific AI agents
          </motion.div>

          <motion.h1 {...fade(0.08)} className="mt-6 text-[2.6rem] font-bold leading-[1.05] tracking-tight text-slate-900 sm:text-6xl lg:text-[4rem] dark:text-white">
            Not just a chatbot.
            <br />
            An AI agent for
            <span className="relative block h-[1.2em] overflow-hidden [perspective:600px]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={p.id}
                  initial={{ y: '100%', opacity: 0, rotateX: -70 }}
                  animate={{ y: '0%', opacity: 1, rotateX: 0 }}
                  exit={{ y: '-100%', opacity: 0, rotateX: 70 }}
                  transition={{ duration: 0.55, ease: EASE }}
                  className={`absolute left-0 top-0 bg-gradient-to-r ${p.accent} bg-clip-text pb-2 text-transparent`}
                >
                  {p.plural}.
                </motion.span>
              </AnimatePresence>
            </span>
          </motion.h1>

          <motion.p {...fade(0.16)} className="mt-5 max-w-lg text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
            Tell IndusAI what you need. Your agent plans it, researches it and delivers the finished work, in a workspace built around{' '}
            <span className="font-semibold text-slate-900 dark:text-white">your profession</span>.
          </motion.p>

          {/* profession picker */}
          <motion.div {...fade(0.24)} className="mt-7 flex flex-wrap gap-2" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
            {PROFESSIONS.map((item, i) => {
              const Ico = item.icon
              const active = i === index
              return (
                <button
                  key={item.id}
                  onClick={() => { setIndex(i); setPaused(true) }}
                  aria-pressed={active}
                  className={`relative flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition-colors
                    ${active
                      ? 'border-transparent text-white shadow-lg shadow-indigo-500/25'
                      : 'border-slate-200 bg-white/70 text-slate-600 backdrop-blur hover:border-slate-300 hover:text-slate-900 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:text-white'}`}
                >
                  {active && (
                    <motion.span layoutId="hero-profession-pill" className={`absolute inset-0 rounded-full bg-gradient-to-r ${item.accent}`} transition={{ type: 'spring', stiffness: 380, damping: 30 }} />
                  )}
                  <Ico size={14} className="relative" />
                  <span className="relative">{item.label}</span>
                </button>
              )
            })}
          </motion.div>

          {/* CTAs */}
          <motion.div {...fade(0.32)} className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/signup"
              className="group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-7 py-3.5 text-sm font-semibold text-white shadow-xl shadow-violet-600/30 transition-transform hover:scale-[1.03]"
            >
              <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
              <span className="relative">Get your agent free</span>
              <ArrowRight size={16} className="relative transition-transform group-hover:translate-x-1" />
            </Link>
            <a
              href="#how-it-works"
              className="inline-flex items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white/70 px-7 py-3.5 text-sm font-semibold text-slate-700 backdrop-blur transition-colors hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-900 text-white dark:bg-white dark:text-slate-900"><Play size={8} className="ml-0.5 fill-current" /></span>
              Watch it work
            </a>
          </motion.div>

          {/* trust */}
          <motion.div {...fade(0.4)} className="mt-9 flex items-center gap-4">
            <div className="flex -space-x-2">
              {[['AK', 'from-violet-500 to-indigo-500'], ['DM', 'from-emerald-500 to-teal-500'], ['RS', 'from-sky-500 to-blue-600'], ['NK', 'from-amber-500 to-orange-500']].map(([n, g]) => (
                <span key={n} className={`flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#fafaff] bg-gradient-to-br ${g} text-[10px] font-semibold text-white dark:border-[#07061a]`}>
                  {n}
                </span>
              ))}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-0.5 text-amber-400">
                {[0, 1, 2, 3, 4].map(i => <Star key={i} size={12} className="fill-current" />)}
              </span>
              Trusted by <span className="font-semibold text-slate-800 dark:text-slate-100">10,000+</span> professionals
            </div>
          </motion.div>
        </motion.div>

        {/* ── 3D showcase ── */}
        <motion.div
          initial={{ opacity: 0, rotateX: reduce ? 0 : 30, y: reduce ? 0 : 60 }}
          animate={{ opacity: 1, rotateX: 0, y: 0 }}
          transition={{ duration: 1, delay: 0.2, ease: EASE }}
          className="relative mx-auto w-full max-w-[560px] [perspective:1400px]"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <motion.div
            style={reduce ? undefined : { rotateX, rotateY: tiltY, scale: showcaseScale, y: showcaseY }}
            className="relative [transform-style:preserve-3d]"
          >
            {/* colour glow behind the card follows the selected profession */}
            <div className={`absolute -inset-10 -z-10 rounded-full bg-gradient-to-br ${p.accent} opacity-25 blur-3xl`} />

            {/* robot sits on the card's top edge; drawn first so the card hides the cut-off at its shoulders */}
            <div className="pointer-events-none absolute bottom-full right-10 hidden translate-y-2 sm:block">
              <RobotMascot variant="bust" className="h-28 w-28 drop-shadow-[0_10px_18px_rgba(76,29,149,0.3)]" />
            </div>

            <AgentShowcase index={index} />

            {/* floating depth layers */}
            <motion.div style={reduce ? undefined : { y: floatNear }} className="absolute -top-16 left-2 hidden md:block">
              <div className="flex items-center gap-2.5 rounded-xl border border-white/70 bg-white/90 px-3 py-2.5 shadow-xl shadow-indigo-900/15 backdrop-blur dark:border-white/10 dark:bg-[#1a1735]/90">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-500"><Workflow size={14} /></span>
                <span>
                  <span className="block text-[11px] font-semibold text-slate-900 dark:text-white">Plans · Researches · Delivers</span>
                  <span className="block text-[10px] text-slate-500 dark:text-slate-400">Multi-step agent workflow</span>
                </span>
              </div>
            </motion.div>

            <motion.div style={reduce ? undefined : { y: floatFar }} className="absolute -right-10 bottom-10 hidden md:block">
              <div className="flex items-center gap-2 rounded-full border border-white/70 bg-white/90 px-3 py-1.5 text-[11px] font-medium text-slate-700 shadow-lg backdrop-blur dark:border-white/10 dark:bg-[#1a1735]/90 dark:text-slate-200">
                <ShieldCheck size={13} className="text-emerald-500" /> Private &amp; secure
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>

      {/* stats */}
      <div className="relative z-10 mx-auto w-full max-w-[88rem] px-5 pb-16 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.7, ease: EASE }}
          className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-200/80 shadow-sm sm:grid-cols-4 dark:border-white/10 dark:bg-white/10"
        >
          {[
            { value: '5', label: 'Professions, one platform' },
            { value: '10,000+', label: 'Professionals onboard' },
            { value: '5M+', label: 'Tasks completed' },
            { value: '99.9%', label: 'Uptime' },
          ].map(s => (
            <div key={s.label} className="bg-white/90 px-6 py-5 backdrop-blur dark:bg-[#0d0b22]/90">
              <p className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-2xl font-bold text-transparent dark:from-indigo-300 dark:to-violet-300">{s.value}</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{s.label}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

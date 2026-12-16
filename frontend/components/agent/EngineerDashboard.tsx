'use client'

import { useEffect, useMemo, useRef, useState, type ComponentType } from 'react'
import {
    House, Bot, CodeXml, Wrench, FolderKanban, FileSearch, FileText, CalendarDays, Rocket, Settings,
    LogOut, ChevronDown, Search, Bell, Send, ArrowRight, Bug, BookOpen, ShieldCheck, Zap, CloudUpload,
    CheckCircle2, Clock, Trophy, TrendingUp, Sparkles, Menu, X, ArrowLeft, Sun, Moon, Laptop, History,
} from 'lucide-react'
import { useTheme } from 'next-themes'
import { WorkspaceModeToggle } from './WorkspaceModeToggle'
import { LogoMark } from '@/components/brand/Logo'
import { DevLaptop, TechTile, ReactLogo, NextLogo, PythonLogo, GithubLogo } from './DevArt'
import type { AgentChat } from './AgentDashboard'

type Icon = ComponentType<{ size?: number; className?: string; strokeWidth?: number }>

type Props = {
    user: { name?: string; email?: string } | null
    roleLabel: string
    chats: AgentChat[]
    onSubmitTask: (task: string) => void
    onSwitchToChat: () => void
    onOpenChat: (chat: AgentChat) => void
    onOpenSettings: () => void
    onLogout: () => void
}

/* ───────────────────────── data ───────────────────────── */

const NAV: { id: string; label: string; icon: Icon; badge?: string }[] = [
    { id: 'home', label: 'Home', icon: House },
    { id: 'agent', label: 'AI Agent', icon: Bot, badge: 'New' },
    { id: 'code', label: 'Code Studio', icon: CodeXml },
    { id: 'tools', label: 'Dev Tools', icon: Wrench },
    { id: 'projects', label: 'Project Manager', icon: FolderKanban },
    { id: 'research', label: 'Technical Research', icon: FileSearch },
    { id: 'docs', label: 'Documentation', icon: FileText },
    { id: 'planner', label: 'Productivity Planner', icon: CalendarDays },
    { id: 'career', label: 'Career Growth', icon: Rocket },
    { id: 'settings', label: 'Settings', icon: Settings },
]

const SECTION_INFO: Record<string, { desc: string; cta: string; prompt: string }> = {
    code: { desc: 'Write, refactor and review code with AI.', cta: 'Generate Code', prompt: 'Write code for: ' },
    tools: { desc: 'Regex, SQL, JSON, cron and other dev utilities.', cta: 'Use a Tool', prompt: 'Help me write a regex / SQL query for: ' },
    projects: { desc: 'Plan sprints, tasks and milestones.', cta: 'Plan a Project', prompt: 'Break this project into tasks and milestones: ' },
    research: { desc: 'Compare libraries, architectures and approaches.', cta: 'Start Research', prompt: 'Compare and recommend the best approach for: ' },
    docs: { desc: 'Generate READMEs, API docs and comments.', cta: 'Write Docs', prompt: 'Write documentation for: ' },
    planner: { desc: 'Organize your day, standups and deadlines.', cta: 'Plan My Day', prompt: 'Plan my development day. Tasks: ' },
    career: { desc: 'Interview prep, resume review and learning paths.', cta: 'Grow My Career', prompt: 'Create a learning roadmap for me to become a better ' },
}

const ACTIONS: { title: string; desc: string; icon: Icon; tone: string; prompt: string }[] = [
    { title: 'Generate Code', desc: 'Create clean, optimized code', icon: CodeXml, tone: 'text-blue-500 dark:text-blue-400', prompt: 'Generate clean, optimized code for: ' },
    { title: 'Debug Code', desc: 'Find and fix errors', icon: Bug, tone: 'text-rose-500 dark:text-rose-400', prompt: 'Find and fix the bug in this code: ' },
    { title: 'Explain Code', desc: 'Understand complex logic', icon: BookOpen, tone: 'text-sky-500 dark:text-sky-400', prompt: 'Explain this code step by step: ' },
    { title: 'Build Project', desc: 'Start a new project', icon: Rocket, tone: 'text-violet-500 dark:text-violet-400', prompt: 'Help me start a new project: ' },
    { title: 'Code Review', desc: 'Get AI code review', icon: ShieldCheck, tone: 'text-emerald-500 dark:text-emerald-400', prompt: 'Review this code and suggest improvements: ' },
    { title: 'Optimize Code', desc: 'Improve performance', icon: Zap, tone: 'text-amber-500 dark:text-amber-400', prompt: 'Optimize this code for performance: ' },
    { title: 'Search Docs', desc: 'Find dev documentation', icon: FileText, tone: 'text-fuchsia-500 dark:text-fuchsia-400', prompt: 'Find the documentation and an example for: ' },
    { title: 'Deploy App', desc: 'Deploy to cloud', icon: CloudUpload, tone: 'text-blue-500 dark:text-sky-400', prompt: 'Give me step-by-step instructions to deploy my app to ' },
]

// Sample data until projects / analytics have a backend
const PROJECT = { name: 'E-Commerce Platform', stack: 'Next.js • MongoDB • Tailwind', progress: 70, edited: '2h ago' }
const ANALYTICS = [
    { label: 'Commits', value: 28, dot: 'bg-violet-500' },
    { label: 'Deployments', value: 6, dot: 'bg-amber-400' },
    { label: 'Tasks', value: 24, dot: 'bg-blue-500' },
]
const CHART = [30, 52, 40, 70, 56, 74, 60, 82]
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const AGENT_TIPS = ['Use React.memo()', 'Optimize useEffect', 'Reduce re-renders']

/* ───────────────────────── helpers ───────────────────────── */

const greeting = (d: Date | null) => {
    const h = d?.getHours() ?? 9
    return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
}
const initials = (name?: string) =>
    (name || 'U').trim().split(/\s+/).slice(0, 2).map(p => p[0]?.toUpperCase()).join('')
const timeAgo = (iso?: string) => {
    if (!iso) return ''
    const m = Math.floor((Date.now() - new Date(iso).getTime()) / 60000)
    if (Number.isNaN(m)) return ''
    if (m < 1) return 'Just now'
    if (m < 60) return `${m}m ago`
    const h = Math.floor(m / 60)
    if (h < 24) return `${h}h ago`
    const d = Math.floor(h / 24)
    return d === 1 ? '1 day ago' : `${d} days ago`
}

/* ───────────────────────── component ───────────────────────── */

export function EngineerDashboard({ user, roleLabel, chats, onSubmitTask, onSwitchToChat, onOpenChat, onOpenSettings, onLogout }: Props) {
    const [activeNav, setActiveNav] = useState('home')
    const [mobileNavOpen, setMobileNavOpen] = useState(false)
    const [task, setTask] = useState('')
    const [agentTask, setAgentTask] = useState('')
    const [query, setQuery] = useState('')
    const [now, setNow] = useState<Date | null>(null)
    const [mounted, setMounted] = useState(false)
    const { resolvedTheme, setTheme } = useTheme()
    const isDark = mounted && resolvedTheme === 'dark'
    const taskRef = useRef<HTMLInputElement>(null)
    const agentRef = useRef<HTMLInputElement>(null)
    const searchRef = useRef<HTMLInputElement>(null)

    // "Md Arshad Raza" → "Arshad"
    const parts = (user?.name || 'there').trim().split(/\s+/)
    const firstName = parts.length > 1 && parts[0].length <= 3 ? parts[1] : parts[0]

    useEffect(() => {
        setMounted(true)
        setNow(new Date())
        const t = setInterval(() => setNow(new Date()), 60_000)
        return () => clearInterval(t)
    }, [])

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault()
                searchRef.current?.focus()
            }
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [])

    const q = query.trim().toLowerCase()
    const actions = useMemo(() => ACTIONS.filter(a => !q || `${a.title} ${a.desc}`.toLowerCase().includes(q)), [q])
    const recent = useMemo(() => chats.filter(c => !q || c.name.toLowerCase().includes(q)).slice(0, 3), [chats, q])

    const prefill = (ref: React.RefObject<HTMLInputElement | null>, set: (v: string) => void, text: string) => {
        setActiveNav('home')
        set(text)
        requestAnimationFrame(() => {
            const el = ref.current
            if (!el) return
            el.focus()
            el.setSelectionRange(text.length, text.length)
            el.scrollIntoView({ behavior: 'smooth', block: 'center' })
        })
    }
    const send = (value: string, clear: () => void, ref: React.RefObject<HTMLInputElement | null>) => {
        const t = value.trim()
        if (!t) return ref.current?.focus()
        onSubmitTask(t)
        clear()
    }
    const goNav = (id: string) => {
        setMobileNavOpen(false)
        if (id === 'settings') return onOpenSettings()
        if (id === 'agent') return onSwitchToChat()
        setActiveNav(id)
    }

    /* shared surfaces */
    const card = 'rounded-2xl border border-slate-200/80 bg-white shadow-[0_8px_30px_-14px_rgba(49,46,129,0.25)] dark:border-white/[0.08] dark:bg-[#12112e]/80 dark:shadow-[0_10px_40px_-20px_rgba(0,0,0,0.8)]'
    const heading = 'text-slate-900 dark:text-white'
    const muted = 'text-slate-500 dark:text-slate-400'
    const link = 'flex items-center gap-1 text-[13px] font-semibold text-indigo-600 hover:underline dark:text-indigo-300'

    /* ─── sidebar ─── */
    const sidebar = (
        <aside className="flex h-full w-[264px] flex-col border-r border-slate-200 bg-white text-slate-600 dark:border-white/[0.06] dark:bg-[#0c0b26] dark:text-slate-300">
            <div className="flex items-center justify-between px-6 pb-4 pt-6">
                <span className="group flex items-center gap-2.5">
                    <LogoMark size={36} className="shadow-[0_6px_18px_-4px_rgba(34,211,238,0.45)]" />
                    <span className="text-[22px] font-bold tracking-tight text-slate-900 dark:text-white">
                        Indus<span className="bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-600 bg-clip-text text-transparent dark:from-cyan-400 dark:via-sky-400 dark:to-blue-500">AI</span>
                    </span>
                </span>
                <button onClick={() => setMobileNavOpen(false)} className="lg:hidden" title="Close menu"><X size={18} /></button>
            </div>

            <button onClick={onOpenSettings} className="mx-3 mb-4 flex items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-slate-100 dark:hover:bg-white/5">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-semibold text-white ring-2 ring-indigo-200 dark:ring-white/15">
                    {initials(user?.name)}
                </span>
                <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-semibold text-slate-900 dark:text-white">{user?.name || 'Engineer'}</span>
                    <span className="block truncate text-[13px] text-slate-500 dark:text-slate-400">{roleLabel}</span>
                </span>
                <ChevronDown size={16} />
            </button>

            <nav className="flex-1 space-y-1 overflow-y-auto px-3 [scrollbar-width:none]">
                {NAV.map(item => {
                    const active = activeNav === item.id
                    const Icon = item.icon
                    return (
                        <button
                            key={item.id}
                            onClick={() => goNav(item.id)}
                            className={`flex w-full items-center gap-3.5 rounded-xl px-4 py-2.5 text-[15px] transition
                                ${active
                                    ? 'bg-gradient-to-r from-violet-600 to-blue-500 font-medium text-white shadow-lg shadow-violet-600/30'
                                    : 'hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-white/5 dark:hover:text-white'}`}
                        >
                            <Icon size={19} strokeWidth={1.7} />
                            <span className="flex-1 text-left">{item.label}</span>
                            {item.badge && <span className="rounded-full bg-blue-500 px-2 py-0.5 text-[10px] font-semibold text-white">{item.badge}</span>}
                        </button>
                    )
                })}
            </nav>

            <div className="relative mx-3 mt-4 overflow-hidden rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-violet-50 p-4 dark:border-white/10 dark:from-[#1b1650] dark:to-[#120f38]">
                <Rocket size={56} strokeWidth={1.3} className="absolute -right-2 -top-1 rotate-12 text-violet-400/60 dark:text-violet-400/50" />
                <p className="text-[15px] font-bold leading-snug text-slate-900 dark:text-white">Build Better.<br />Code Smarter.</p>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-slate-600 dark:text-slate-300">Let AI handle the complex, focus on what you love.</p>
                <a href="/pricing" className="mt-3 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-500 px-4 py-2 text-[13px] font-semibold text-white shadow-lg shadow-violet-600/30 transition hover:brightness-110">
                    Upgrade Now <ArrowRight size={14} />
                </a>
            </div>

            <div className="mx-3 my-4 flex items-center justify-between">
                <button onClick={onLogout} className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-[15px] hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-white/5 dark:hover:text-white">
                    <LogOut size={19} strokeWidth={1.7} /> Logout
                </button>
                <div className="flex items-center rounded-full border border-slate-200 p-0.5 dark:border-white/10" role="group" aria-label="Theme">
                    {([['light', Sun], ['dark', Moon]] as const).map(([t, I]) => {
                        const on = mounted && (t === 'dark') === isDark
                        return (
                            <button key={t} onClick={() => setTheme(t)} title={`${t} theme`} className={`flex h-7 w-7 items-center justify-center rounded-full transition ${on ? 'bg-indigo-500 text-white' : 'hover:text-slate-900 dark:hover:text-white'}`}>
                                <I size={14} />
                            </button>
                        )
                    })}
                </div>
            </div>
        </aside>
    )

    /* chart */
    const W = 330, H = 120
    const pts = CHART.map((v, i) => [8 + (i * (W - 16)) / (CHART.length - 1), H - 8 - (v / 100) * (H - 24)])
    const line = pts.map((p, i) => {
        if (!i) return `M${p[0]} ${p[1]}`
        const [px, py] = pts[i - 1]
        const cx = (px + p[0]) / 2
        return `C${cx} ${py} ${cx} ${p[1]} ${p[0]} ${p[1]}`
    }).join(' ')
    const area = `${line} L${pts[pts.length - 1][0]} ${H} L${pts[0][0]} ${H} Z`

    const stats: { value: string; label: string; icon: Icon; tone: string }[] = [
        { value: '42', label: 'Projects', icon: CodeXml, tone: 'text-violet-500 dark:text-violet-400' },
        { value: '95%', label: 'Success Rate', icon: CheckCircle2, tone: 'text-emerald-500' },
        { value: '12.5h', label: 'Time Saved', icon: Clock, tone: 'text-blue-500 dark:text-sky-400' },
        { value: String(chats.length), label: 'Tasks Done', icon: Zap, tone: 'text-amber-500 dark:text-amber-400' },
    ]

    /* ─── home ─── */
    const home = (
        <div className="grid grid-cols-1 gap-5 2xl:grid-cols-[minmax(0,1fr)_340px]">
            {/* left column */}
            <div className="min-w-0 space-y-5">
                {/* hero */}
                <section className="relative overflow-hidden rounded-[26px] border border-indigo-400/30 bg-gradient-to-br from-[#130f4a] via-[#24168a] to-[#3b1fb8] px-7 py-8 shadow-[0_24px_60px_-24px_rgba(67,56,202,0.8)] sm:px-9">
                    <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-violet-500/30 blur-3xl" />
                    <div className="pointer-events-none absolute -bottom-24 right-20 h-72 w-72 rounded-full bg-blue-500/30 blur-3xl" />
                    <div className="pointer-events-none absolute inset-y-0 right-[30%] w-px bg-gradient-to-b from-transparent via-cyan-300/40 to-transparent" />

                    <div className="relative z-10 max-w-[520px] md:max-w-[52%]">
                        <h1 className="text-[30px] font-extrabold leading-[1.12] sm:text-[38px]">
                            <span className="bg-gradient-to-r from-violet-200 to-indigo-200 bg-clip-text text-transparent">Your AI-Powered</span>
                            <br />
                            <span className="text-white">Developer </span>
                            <span className="bg-gradient-to-r from-violet-300 to-fuchsia-300 bg-clip-text text-transparent">Workspace</span>
                        </h1>
                        <p className="mt-4 max-w-md text-[15px] leading-relaxed text-indigo-100">Write code, debug, deploy, and build better with an intelligent AI agent by your side.</p>
                        <form
                            onSubmit={e => { e.preventDefault(); send(task, () => setTask(''), taskRef) }}
                            className="mt-6 flex items-center gap-3 rounded-full bg-white py-2 pl-5 pr-2 shadow-xl shadow-indigo-950/40"
                        >
                            <input
                                ref={taskRef}
                                value={task}
                                onChange={e => setTask(e.target.value)}
                                placeholder="Ask me to build, fix or optimize anything..."
                                className="min-w-0 flex-1 bg-transparent text-[14px] text-slate-800 outline-none placeholder:text-slate-500"
                            />
                            <button type="submit" title="Send" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 text-white transition hover:scale-105">
                                <Send size={15} />
                            </button>
                        </form>
                    </div>

                    {/* art: laptop with floating tech logos */}
                    <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[48%] md:block" aria-hidden>
                        <DevLaptop className="absolute bottom-[6%] left-1/2 w-[64%] -translate-x-[44%] drop-shadow-[0_0_40px_rgba(124,108,255,0.45)]" />
                        <TechTile className="absolute left-[16%] top-[14%] h-14 w-14 animate-[float_6s_ease-in-out_infinite]"><ReactLogo className="h-9 w-9" /></TechTile>
                        <TechTile className="absolute left-[38%] top-[6%] h-14 w-14 animate-[float_7s_ease-in-out_infinite_0.5s]"><NextLogo className="h-9 w-9" /></TechTile>
                        <TechTile className="absolute left-[60%] top-[9%] h-14 w-14 animate-[float_6.5s_ease-in-out_infinite_1s]"><PythonLogo className="h-9 w-9" /></TechTile>
                        <TechTile className="absolute right-[5%] top-[16%] h-14 w-14 animate-[float_7.5s_ease-in-out_infinite_0.3s] text-white"><GithubLogo className="h-9 w-9" /></TechTile>
                        <TechTile className="absolute left-[8%] top-[52%] h-10 w-10 animate-[float_5.5s_ease-in-out_infinite_1.2s] text-cyan-200"><CodeXml size={18} /></TechTile>
                        <TechTile className="absolute right-[4%] top-[56%] h-11 w-11 animate-[float_6s_ease-in-out_infinite_0.8s] text-sky-200"><GithubLogo className="h-6 w-6" /></TechTile>
                    </div>
                </section>

                {/* quick actions */}
                <section>
                    <h2 className={`mb-3 flex items-center gap-2 text-[20px] font-bold ${heading}`}>
                        <Sparkles size={22} className="fill-violet-400/50 text-violet-500" /> Quick Actions
                    </h2>
                    {actions.length ? (
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                            {actions.map(a => {
                                const Icon = a.icon
                                return (
                                    <button
                                        key={a.title}
                                        onClick={() => prefill(taskRef, setTask, a.prompt)}
                                        className={`${card} group flex items-center gap-3.5 p-4 text-left transition duration-300 hover:-translate-y-1 hover:border-indigo-300 dark:hover:border-indigo-400/40`}
                                    >
                                        <Icon size={30} strokeWidth={1.8} className={`${a.tone} shrink-0 transition duration-300 group-hover:scale-110 group-hover:-rotate-6`} />
                                        <span className="min-w-0">
                                            <span className={`block text-[15px] font-semibold ${heading}`}>{a.title}</span>
                                            <span className={`block text-[12.5px] leading-snug ${muted}`}>{a.desc}</span>
                                        </span>
                                    </button>
                                )
                            })}
                        </div>
                    ) : (
                        <p className={`${card} p-5 text-sm ${muted}`}>No actions match “{query}”.</p>
                    )}
                </section>

                {/* projects + analytics */}
                <div className="grid grid-cols-1 gap-5 xl:grid-cols-[0.85fr_1.15fr]">
                    <section className={`${card} p-5`}>
                        <div className="flex items-center justify-between">
                            <h2 className={`text-[17px] font-bold ${heading}`}>Active Projects</h2>
                            <button onClick={() => setActiveNav('projects')} className={link}>View All <ArrowRight size={14} /></button>
                        </div>
                        <div className="mt-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 dark:border-white/[0.06] dark:bg-white/[0.03]">
                            <div className="flex items-center gap-4">
                                <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 via-blue-500 to-violet-600 text-white shadow-lg shadow-blue-500/30">
                                    <Laptop size={30} strokeWidth={1.6} />
                                </span>
                                <span className="min-w-0">
                                    <span className={`block text-[15px] font-semibold ${heading}`}>{PROJECT.name}</span>
                                    <span className={`block text-[12.5px] ${muted}`}>{PROJECT.stack}</span>
                                </span>
                            </div>
                            <div className="mt-4 flex items-center gap-3">
                                <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                                    <div className="h-full rounded-full bg-gradient-to-r from-sky-400 to-blue-500" style={{ width: `${PROJECT.progress}%` }} />
                                </div>
                                <span className={`text-[13px] font-semibold ${heading}`}>{PROJECT.progress}%</span>
                                <button
                                    onClick={() => prefill(taskRef, setTask, `Continue my ${PROJECT.name} project (${PROJECT.stack}). Next task: `)}
                                    className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2 text-[13px] font-semibold text-white shadow-md shadow-violet-600/30 hover:brightness-110"
                                >
                                    Continue <ArrowRight size={14} />
                                </button>
                            </div>
                        </div>
                        <p className={`mt-3 flex items-center gap-1.5 text-[12.5px] ${muted}`}><Clock size={14} /> Last edited: {PROJECT.edited}</p>
                    </section>

                    <section className={`${card} p-5`}>
                        <div className="flex items-center justify-between">
                            <h2 className={`text-[17px] font-bold ${heading}`}>Development Analytics</h2>
                            <span className={`flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-[12px] font-medium dark:border-white/10 ${muted}`}>
                                Last 7 Days <ChevronDown size={14} />
                            </span>
                        </div>
                        <div className="mt-3 grid grid-cols-1 items-center gap-4 sm:grid-cols-[1fr_140px]">
                            <div>
                                <svg viewBox={`0 0 ${W} ${H}`} className="h-[120px] w-full" aria-label="Development activity over the last 7 days">
                                    <defs>
                                        <linearGradient id="eng-line" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#8b5cf6" /><stop offset="1" stopColor="#6366f1" /></linearGradient>
                                        <linearGradient id="eng-area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6366f1" stopOpacity="0.3" /><stop offset="1" stopColor="#6366f1" stopOpacity="0" /></linearGradient>
                                    </defs>
                                    {[0.25, 0.5, 0.75].map(f => <line key={f} x1="0" x2={W} y1={H * f} y2={H * f} className="stroke-slate-200 dark:stroke-white/[0.06]" strokeDasharray="3 5" />)}
                                    <path d={area} fill="url(#eng-area)" />
                                    <path d={line} fill="none" stroke="url(#eng-line)" strokeWidth="3" strokeLinecap="round" />
                                    {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="4.5" className="fill-white dark:fill-[#12112e]" stroke="#7c3aed" strokeWidth="2.5" />)}
                                </svg>
                                <div className={`mt-1 flex justify-between px-1 text-[11px] ${muted}`}>{DAYS.map(d => <span key={d}>{d}</span>)}</div>
                            </div>
                            <ul className="space-y-3">
                                {ANALYTICS.map(a => (
                                    <li key={a.label} className="flex items-center gap-2 text-[13px] text-slate-700 dark:text-slate-300">
                                        <span className={`h-2.5 w-2.5 rounded-full ${a.dot}`} />
                                        <span className="flex-1">{a.label}</span>
                                        <span className="font-semibold">{a.value}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </section>
                </div>
            </div>

            {/* right column */}
            <div className="grid grid-cols-1 content-start gap-5 md:grid-cols-2 2xl:grid-cols-1">
                <section className={`${card} p-4`}>
                    <div className="flex items-center justify-between">
                        <h2 className={`text-[17px] font-bold ${heading}`}>Developer Stats</h2>
                        <button onClick={() => setActiveNav('projects')} className={link}>View Analytics <ArrowRight size={14} /></button>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-3">
                        {stats.map(s => {
                            const Icon = s.icon
                            return (
                                <div key={s.label} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 transition hover:-translate-y-0.5 dark:border-white/[0.06] dark:bg-white/[0.03]">
                                    <Icon size={26} strokeWidth={2} className={s.tone} />
                                    <p className={`mt-2 text-[22px] font-bold ${heading}`}>{s.value}</p>
                                    <p className={`text-[12.5px] ${muted}`}>{s.label}</p>
                                </div>
                            )
                        })}
                    </div>
                </section>

                <section className="relative flex items-center gap-3 overflow-hidden rounded-2xl border border-indigo-200 bg-gradient-to-r from-indigo-50 to-violet-100 p-4 dark:border-indigo-400/20 dark:from-[#17134a] dark:to-[#2a1a7a]">
                    <Trophy size={34} className="shrink-0 fill-amber-300 text-amber-500" />
                    <div>
                        <p className={`text-[15px] font-semibold ${heading}`}>Keep Going!</p>
                        <p className={`text-[12.5px] ${muted}`}>You&apos;re on a great track this week.</p>
                    </div>
                    <TrendingUp size={54} strokeWidth={1.6} className="absolute -bottom-1 right-3 text-violet-400/60" />
                </section>

                <section className={`${card} flex flex-col p-4 md:col-span-2 2xl:col-span-1`}>
                    <div className="flex items-center justify-between">
                        <h2 className={`text-[17px] font-bold ${heading}`}>Developer AI Agent</h2>
                        <span className="flex items-center gap-1.5 text-[12px] font-semibold text-emerald-500">
                            <span className="h-2 w-2 rounded-full bg-emerald-500" /> Online
                        </span>
                    </div>
                    <div className="mt-4 flex items-start gap-2.5">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-[11px] font-semibold text-white">{initials(user?.name)}</span>
                        <p className="rounded-2xl rounded-tl-sm bg-indigo-50 px-3.5 py-2.5 text-[13px] text-slate-800 dark:bg-white/[0.06] dark:text-slate-100">Help me optimize this React component for better performance.</p>
                    </div>
                    <div className="mt-3 flex items-start gap-2.5">
                        <Sparkles size={30} className="shrink-0 fill-violet-400/60 text-violet-500" />
                        <div className="rounded-2xl rounded-tl-sm border border-slate-100 bg-white px-3.5 py-3 text-[13px] text-slate-700 dark:border-white/[0.06] dark:bg-white/[0.03] dark:text-slate-200">
                            I&apos;ve analyzed your code. Here are the optimizations:
                            <ul className="mt-2 space-y-1.5">
                                {AGENT_TIPS.map(t => (
                                    <li key={t} className="flex items-center gap-2"><CheckCircle2 size={15} className="text-emerald-500" /> {t}</li>
                                ))}
                            </ul>
                            <button
                                onClick={() => prefill(agentRef, setAgentTask, 'Optimize this React component for performance (memo, useEffect, re-renders): ')}
                                className="mt-3 inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-3 py-1.5 text-[12px] font-semibold text-indigo-600 hover:bg-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-200 dark:hover:bg-indigo-500/25"
                            >
                                View Solution <ArrowRight size={13} />
                            </button>
                        </div>
                    </div>
                    <form
                        onSubmit={e => { e.preventDefault(); send(agentTask, () => setAgentTask(''), agentRef) }}
                        className="mt-4 flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 py-1.5 pl-4 pr-1.5 dark:border-white/10 dark:bg-white/[0.04]"
                    >
                        <input
                            ref={agentRef}
                            value={agentTask}
                            onChange={e => setAgentTask(e.target.value)}
                            placeholder="Type your request..."
                            className="min-w-0 flex-1 bg-transparent text-[13px] text-slate-800 outline-none placeholder:text-slate-400 dark:text-slate-100"
                        />
                        <button type="submit" title="Send" className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 text-white transition hover:scale-105">
                            <Send size={14} />
                        </button>
                    </form>
                </section>

                <section className={`${card} p-4 md:col-span-2 2xl:col-span-1`}>
                    <div className="flex items-center justify-between">
                        <h2 className={`flex items-center gap-2 text-[15px] font-bold ${heading}`}><History size={17} className="text-indigo-500" /> Recent Tasks</h2>
                        <button onClick={onSwitchToChat} className={link}>View All <ArrowRight size={13} /></button>
                    </div>
                    <ul className="mt-3 space-y-1">
                        {recent.length === 0 && <li className={`rounded-xl bg-slate-50 px-3 py-3 text-center text-[12.5px] dark:bg-white/[0.03] ${muted}`}>No tasks yet. Ask the agent anything above.</li>}
                        {recent.map(c => (
                            <li key={c._id}>
                                <button onClick={() => onOpenChat(c)} className="flex w-full items-center gap-3 rounded-xl px-2 py-1.5 text-left hover:bg-slate-50 dark:hover:bg-white/5">
                                    <CodeXml size={15} className="shrink-0 text-indigo-500" />
                                    <span className={`min-w-0 flex-1 truncate text-[13px] ${heading}`}>{c.name}</span>
                                    <span className={`shrink-0 text-[11.5px] ${muted}`}>{timeAgo(c.updatedAt || c.createdAt)}</span>
                                </button>
                            </li>
                        ))}
                    </ul>
                </section>

                <section className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-gradient-to-br from-white to-indigo-50 p-4 md:col-span-2 2xl:col-span-1 dark:border-white/[0.08] dark:from-[#12112e] dark:to-[#1d1660]">
                    <div className="flex items-center justify-between">
                        <h2 className={`text-[15px] font-bold ${heading}`}>Learning Hub</h2>
                        <button onClick={() => setActiveNav('career')} className={link}>View More <ArrowRight size={13} /></button>
                    </div>
                    <div className="mt-3 flex items-center gap-3 pr-20">
                        <BookOpen size={30} className="shrink-0 text-blue-500" />
                        <div>
                            <p className={`text-[13.5px] font-semibold ${heading}`}>System Design Fundamentals</p>
                            <p className={`text-[11.5px] ${muted}`}>Master system design concepts with practical examples.</p>
                            <button
                                onClick={() => prefill(taskRef, setTask, 'Teach me system design fundamentals with practical examples, starting with ')}
                                className="mt-2 inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 px-3 py-1 text-[11.5px] font-semibold text-white hover:brightness-110"
                            >
                                Start Learning <ArrowRight size={12} />
                            </button>
                        </div>
                    </div>
                    <DevLaptop className="pointer-events-none absolute -bottom-3 -right-4 w-28 opacity-90" />
                </section>
            </div>
        </div>
    )

    /* ─── a section's own page (basic for now) ─── */
    const navItem = NAV.find(n => n.id === activeNav)
    const info = SECTION_INFO[activeNav]
    const sectionPage = navItem && info && (
        <div className={`${card} mx-auto mt-10 max-w-2xl p-8 text-center`}>
            <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-violet-600 to-blue-500 text-white shadow-lg shadow-indigo-500/30">
                <navItem.icon size={38} strokeWidth={1.7} />
            </span>
            <h1 className={`mt-5 text-2xl font-bold ${heading}`}>{navItem.label}</h1>
            <p className={`mt-2 ${muted}`}>{info.desc} A full workspace for this is coming soon. For now, describe your task and IndusAI will handle it.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button onClick={() => prefill(taskRef, setTask, info.prompt)} className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/30 hover:brightness-110">
                    {info.cta} <ArrowRight size={15} />
                </button>
                <button onClick={() => setActiveNav('home')} className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/5">
                    <ArrowLeft size={15} /> Back to Home
                </button>
            </div>
        </div>
    )

    return (
        <div className="flex h-full w-full overflow-hidden bg-[radial-gradient(ellipse_at_top,#eef0ff_0%,#f6f7fc_45%,#f3f4fb_100%)] font-sans dark:bg-[radial-gradient(ellipse_at_top_right,#1a1550_0%,#0b0a22_45%,#08071a_100%)]">
            <div className="hidden lg:block">{sidebar}</div>
            {mobileNavOpen && (
                <div className="fixed inset-0 z-50 flex lg:hidden">
                    <div className="h-full">{sidebar}</div>
                    <button className="flex-1 bg-black/50" onClick={() => setMobileNavOpen(false)} aria-label="Close menu" />
                </div>
            )}

            <div className="min-w-0 flex-1 overflow-y-auto">
                <div className="mx-auto max-w-[1480px] px-4 pb-10 pt-5 sm:px-8">
                    {/* top bar */}
                    <div className="flex items-center gap-3">
                        <button onClick={() => setMobileNavOpen(true)} className="text-slate-600 lg:hidden dark:text-slate-300" title="Open menu"><Menu size={20} /></button>
                        <WorkspaceModeToggle mode="agent" onChange={m => { if (m === 'chat') onSwitchToChat() }} className="shrink-0" />
                        <div className="ml-auto flex min-w-0 flex-1 items-center gap-3 rounded-full border border-slate-200 bg-white px-4 py-2.5 shadow-sm sm:max-w-md sm:px-5 dark:border-white/10 dark:bg-white/[0.04]">
                            <Search size={18} className="text-slate-500 dark:text-slate-400" />
                            <input
                                ref={searchRef}
                                value={query}
                                onChange={e => setQuery(e.target.value)}
                                placeholder="Search anything..."
                                className="min-w-0 flex-1 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-500 dark:text-slate-100 dark:placeholder:text-slate-400"
                            />
                            <kbd className="hidden rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 sm:block dark:bg-white/10 dark:text-slate-300">Ctrl K</kbd>
                        </div>
                        <span className="hidden h-7 w-px bg-slate-300 sm:block dark:bg-white/10" />
                        <button className="relative hidden text-slate-700 hover:text-indigo-600 sm:block dark:text-slate-300" title="Notifications">
                            <Bell size={22} />
                            <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-rose-500 ring-2 ring-white dark:ring-[#0b0a22]" />
                        </button>
                        <button onClick={onOpenSettings} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 text-sm font-semibold text-white shadow-md shadow-indigo-500/30" title="Profile">
                            {initials(user?.name)}
                        </button>
                    </div>

                    {activeNav === 'home' && (
                        <div className="mb-5 mt-3">
                            <h1 className={`text-[28px] font-extrabold sm:text-[32px] ${heading}`}>
                                {greeting(now)}, {firstName}! <span className="inline-block">💻</span>
                            </h1>
                            <p className={`mt-1 text-[15px] sm:text-[16px] ${muted}`}>Your AI {roleLabel} Assistant is here to supercharge your development workflow.</p>
                        </div>
                    )}

                    {activeNav === 'home' ? home : sectionPage}
                </div>
            </div>
        </div>
    )
}

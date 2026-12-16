'use client'

import { useEffect, useMemo, useRef, useState, type ComponentType } from 'react'
import {
    House, FlaskConical, FileText, Presentation, BarChart3, CalendarDays, BookOpen, Bot, Settings,
    LogOut, ChevronDown, Search, Bell, Sparkles, Send, ArrowRight, Crown, Clock, CheckCircle2,
    Zap, Menu, X, ArrowLeft, GraduationCap, LineChart, ClipboardCheck, Library, Atom, Globe2, PenLine,
} from 'lucide-react'
import { WorkspaceModeToggle } from './WorkspaceModeToggle'
import { LogoMark } from '@/components/brand/Logo'
import type { AgentChat } from './AgentDashboard'

type Icon = ComponentType<{ size?: number; className?: string; strokeWidth?: number }>

type Props = {
    user: { name?: string; email?: string } | null
    chats: AgentChat[]
    onSubmitTask: (task: string) => void
    onSwitchToChat: () => void
    onOpenChat: (chat: AgentChat) => void
    onOpenSettings: () => void
    onLogout: () => void
}

/* ───────────────────────── data ───────────────────────── */

type Tool = {
    id: string; nav: string; title: string; desc: string; cta: string; icon: Icon
    tile: string; prompt: string
}

const TOOLS: Tool[] = [
    { id: 'lesson', nav: 'Lesson Lab', title: 'Lesson Plan Agent', desc: 'Create structured lesson plans & activities.', cta: 'Start Lesson', icon: GraduationCap, tile: 'from-indigo-500 to-blue-500', prompt: 'Create a structured lesson plan with activities for: ' },
    { id: 'quiz', nav: 'Quiz & Grading', title: 'Quiz & Grading Agent', desc: 'Generate tests, worksheets & auto-grade.', cta: 'Generate Quiz', icon: ClipboardCheck, tile: 'from-sky-500 to-blue-600', prompt: 'Generate a quiz with an answer key on: ' },
    { id: 'slides', nav: 'Presentation Studio', title: 'Presentation Studio', desc: 'Create engaging classroom slides.', cta: 'Create Slides', icon: Presentation, tile: 'from-blue-500 to-indigo-600', prompt: 'Create an engaging classroom slide outline on ' },
    { id: 'planner', nav: 'Class Planner', title: 'Classroom Planner', desc: 'Manage timetables, schedules & reminders.', cta: 'Plan Now', icon: CalendarDays, tile: 'from-violet-500 to-indigo-500', prompt: 'Make a weekly class timetable. My classes: ' },
    { id: 'analytics', nav: 'Student Analytics', title: 'Student Analytics Agent', desc: 'Analyze student grades & progress.', cta: 'Analyze Progress', icon: BarChart3, tile: 'from-blue-600 to-cyan-500', prompt: 'Analyze these student marks and suggest who needs help: ' },
    { id: 'curriculum', nav: 'Curriculum Hub', title: 'Curriculum Knowledge', desc: 'Explore syllabus & teaching guides.', cta: 'Explore', icon: Library, tile: 'from-indigo-600 to-violet-600', prompt: 'Explain the syllabus and teaching approach for ' },
]

const NAV: { id: string; label: string; icon: Icon }[] = [
    { id: 'home', label: 'Home', icon: House },
    { id: 'lesson', label: 'Lesson Lab', icon: FlaskConical },
    { id: 'quiz', label: 'Quiz & Grading', icon: FileText },
    { id: 'slides', label: 'Presentation Studio', icon: Presentation },
    { id: 'analytics', label: 'Student Analytics', icon: BarChart3 },
    { id: 'planner', label: 'Class Planner', icon: CalendarDays },
    { id: 'curriculum', label: 'Curriculum Hub', icon: BookOpen },
    { id: 'assistant', label: 'AI Assistant', icon: Bot },
    { id: 'settings', label: 'Settings', icon: Settings },
]

const QUICK_ASKS: { label: string; icon: Icon; prompt: string }[] = [
    { label: 'Create a lesson plan', icon: FlaskConical, prompt: 'Create a lesson plan for ' },
    { label: 'Generate a 10-question quiz', icon: FileText, prompt: 'Generate a 10-question quiz with answers on ' },
    { label: 'Explain a complex topic simply', icon: BookOpen, prompt: 'Explain this topic simply for my students: ' },
    { label: 'Plan my weekly timetable', icon: CalendarDays, prompt: 'Plan my weekly teaching timetable. My classes: ' },
]

// Sample numbers until usage tracking has a backend
const INSIGHTS = [
    { label: 'Lesson Prep', value: 40, dot: 'bg-violet-500' },
    { label: 'Grading', value: 35, dot: 'bg-indigo-400' },
    { label: 'Class Activities', value: 25, dot: 'bg-blue-500' },
]
const CHART = [22, 52, 46, 68, 62, 88, 74]

/* ───────────────────────── helpers ───────────────────────── */

function greeting(d: Date | null) {
    const h = d?.getHours() ?? 9
    if (h < 12) return 'Good morning'
    if (h < 17) return 'Good afternoon'
    return 'Good evening'
}

function initials(name?: string) {
    if (!name) return 'DR'
    return name.trim().split(/\s+/).slice(-2).map(p => p[0]?.toUpperCase()).join('')
}

function timeAgo(iso?: string) {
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

const activityIcon = (name: string): { icon: Icon; tone: string } => {
    if (/quiz|test|grade|worksheet|mcq/i.test(name)) return { icon: CheckCircle2, tone: 'bg-emerald-50 text-emerald-500' }
    if (/marks|report|analy|progress|result/i.test(name)) return { icon: BarChart3, tone: 'bg-blue-50 text-blue-500' }
    return { icon: FileText, tone: 'bg-violet-50 text-violet-500' }
}

/* ───────────────────────── component ───────────────────────── */

export function TeacherDashboard({ user, chats, onSubmitTask, onSwitchToChat, onOpenChat, onOpenSettings, onLogout }: Props) {
    const [activeNav, setActiveNav] = useState('home')
    const [mobileNavOpen, setMobileNavOpen] = useState(false)
    const [task, setTask] = useState('')
    const [assistantTask, setAssistantTask] = useState('')
    const [query, setQuery] = useState('')
    const [now, setNow] = useState<Date | null>(null)
    const taskRef = useRef<HTMLInputElement>(null)
    const assistantRef = useRef<HTMLInputElement>(null)
    const searchRef = useRef<HTMLInputElement>(null)

    // "Md Arshad Raza" → full "Arshad Raza", short "Raza"
    const parts = (user?.name || 'Teacher').trim().split(/\s+/)
    const cleanParts = parts.length > 1 && parts[0].length <= 3 ? parts.slice(1) : parts
    const fullName = cleanParts.join(' ')
    const lastName = cleanParts[cleanParts.length - 1]

    useEffect(() => {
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
    const tools = useMemo(() => TOOLS.filter(t => !q || `${t.title} ${t.desc}`.toLowerCase().includes(q)), [q])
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
        if (id === 'assistant') return onSwitchToChat()
        setActiveNav(id)
    }

    /* ─── sidebar ─── */
    const sidebar = (
        <aside className="flex h-full w-[256px] flex-col bg-gradient-to-b from-[#0d0b24] via-[#110d2c] to-[#0c0a1f] text-slate-300">
            <div className="flex items-center justify-between px-6 pb-5 pt-6">
                <span className="group flex items-center gap-2.5">
                    <LogoMark size={34} className="shadow-[0_6px_18px_-4px_rgba(34,211,238,0.45)]" />
                    <span className="text-[22px] font-bold tracking-tight text-white">
                        Indus<span className="bg-gradient-to-r from-cyan-400 via-sky-400 to-blue-500 bg-clip-text text-transparent">AI</span>
                    </span>
                </span>
                <button onClick={() => setMobileNavOpen(false)} className="text-slate-400 hover:text-white lg:hidden" title="Close menu">
                    <X size={18} />
                </button>
            </div>

            <button onClick={onOpenSettings} className="mx-3 mb-5 flex items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-white/5">
                <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-indigo-600 text-sm font-semibold text-white ring-2 ring-white/15">
                    {initials(fullName)}
                    <GraduationCap size={14} className="absolute -bottom-0.5 -right-0.5 rounded-full bg-[#0d0b24] p-0.5 text-sky-300" />
                </span>
                <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-semibold text-white">Prof. {fullName}</span>
                    <span className="block text-[13px] text-slate-400">Teacher</span>
                </span>
                <ChevronDown size={16} className="text-slate-400" />
            </button>

            <nav className="flex-1 space-y-1 overflow-y-auto px-3 [scrollbar-width:none]">
                {NAV.map(item => {
                    const active = activeNav === item.id
                    const Icon = item.icon
                    return (
                        <button
                            key={item.id}
                            onClick={() => goNav(item.id)}
                            className={`flex w-full items-center gap-3.5 rounded-xl px-4 py-2.5 text-left text-[15px] leading-snug transition
                                ${active
                                    ? 'bg-gradient-to-r from-violet-600 to-blue-500 font-medium text-white shadow-lg shadow-violet-600/30'
                                    : 'text-slate-300 hover:bg-white/5 hover:text-white'}`}
                        >
                            <Icon size={19} strokeWidth={1.7} />
                            {item.label}
                        </button>
                    )
                })}
            </nav>

            <div className="mx-3 mt-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                <p className="flex items-center gap-2 text-sm font-semibold text-white">
                    <Crown size={18} className="fill-amber-400 text-amber-400" /> Unlock More Power
                </p>
                <p className="mt-2 text-[13px] leading-relaxed text-slate-300">Upgrade to Pro for advanced teaching tools.</p>
                <a
                    href="/pricing"
                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-500 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/30 transition hover:brightness-110"
                >
                    Upgrade Now <ArrowRight size={15} />
                </a>
            </div>

            <button onClick={onLogout} className="mx-3 my-4 flex items-center gap-3.5 rounded-xl px-4 py-2.5 text-[15px] text-slate-300 hover:bg-white/5 hover:text-white">
                <LogOut size={19} strokeWidth={1.7} /> Logout
            </button>
        </aside>
    )

    /* ─── shared cards ─── */
    const card = 'rounded-2xl border border-white bg-white/80 shadow-[0_8px_30px_-12px_rgba(76,64,180,0.18)] backdrop-blur dark:border-white/10 dark:bg-white/[0.04]'

    const toolCard = (t: Tool) => {
        const Icon = t.icon
        return (
            <div key={t.id} className={`${card} group flex gap-4 p-5 transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-14px_rgba(76,64,180,0.35)]`}>
                <span className={`relative flex h-[68px] w-[68px] shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${t.tile} text-white shadow-lg shadow-indigo-500/30 transition duration-300 group-hover:rotate-[-6deg] group-hover:scale-105`}>
                    <span className="absolute inset-x-2 top-1 h-1/2 rounded-t-xl bg-white/20" />
                    <Icon size={32} strokeWidth={1.7} />
                </span>
                <div className="min-w-0 flex-1">
                    <h3 className="text-[16px] font-bold leading-snug text-slate-900 dark:text-white">{t.title}</h3>
                    <p className="mt-1 text-[13px] leading-snug text-slate-500 dark:text-slate-400">{t.desc}</p>
                    <button
                        onClick={() => prefill(taskRef, setTask, t.prompt)}
                        className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-4 py-1.5 text-[13px] font-semibold text-indigo-700 transition hover:bg-indigo-600 hover:text-white dark:bg-indigo-500/15 dark:text-indigo-200"
                    >
                        {t.cta} <ArrowRight size={14} className="transition group-hover:translate-x-0.5" />
                    </button>
                </div>
            </div>
        )
    }

    /* chart path */
    const W = 360, H = 130
    const pts = CHART.map((v, i) => [10 + (i * (W - 20)) / (CHART.length - 1), H - 10 - (v / 100) * (H - 30)])
    const line = pts.map((p, i) => {
        if (i === 0) return `M${p[0]} ${p[1]}`
        const [px, py] = pts[i - 1]
        const cx = (px + p[0]) / 2
        return `C${cx} ${py} ${cx} ${p[1]} ${p[0]} ${p[1]}`
    }).join(' ')
    const area = `${line} L${pts[pts.length - 1][0]} ${H} L${pts[0][0]} ${H} Z`

    const stats: { value: string; label: string; icon: Icon; tone: string }[] = [
        { value: '12+', label: 'Teaching Tools', icon: FlaskConical, tone: 'bg-violet-100 text-violet-600' },
        { value: '96%', label: 'Task Success', icon: CheckCircle2, tone: 'bg-emerald-100 text-emerald-600' },
        { value: '2.5h', label: 'Saved Today', icon: Clock, tone: 'bg-blue-100 text-blue-600' },
        { value: String(chats.length), label: 'Lessons Planned', icon: Zap, tone: 'bg-amber-100 text-amber-500' },
    ]

    /* ─── home ─── */
    const home = (
        <div className="space-y-6">
            {/* hero + stats */}
            <div className="grid grid-cols-1 gap-5 2xl:grid-cols-[minmax(0,1fr)_300px]">
                <section className="relative min-h-[240px] rounded-[26px] px-7 py-7 shadow-[0_20px_50px_-20px_rgba(49,46,129,0.7)] sm:px-9">
                    {/* background is clipped; the robot is not, so its head rises above the card */}
                    <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[26px] bg-gradient-to-br from-[#1a1257] via-[#2a1f9c] to-[#2563eb]">
                        <div className="absolute -left-20 -top-24 h-72 w-72 rounded-full bg-violet-500/30 blur-3xl" />
                        <div className="absolute -bottom-28 right-10 h-72 w-72 rounded-full bg-sky-400/30 blur-3xl" />
                    </div>

                    <div className="relative z-10 max-w-[540px] md:max-w-[50%]">
                        <h1 className="text-[30px] font-extrabold leading-[1.1] text-white sm:text-[38px]">
                            Your AI-Powered
                            <br />
                            <span className="bg-gradient-to-r from-violet-300 to-fuchsia-300 bg-clip-text text-transparent">Teacher</span> Workspace
                        </h1>
                        <p className="mt-4 text-[15px] text-indigo-100 sm:text-[17px]">Plan. Teach. Assess. Inspire. All in one place.</p>
                        <form
                            onSubmit={e => { e.preventDefault(); send(task, () => setTask(''), taskRef) }}
                            className="mt-6 flex items-center gap-3 rounded-full bg-white py-2 pl-5 pr-2 shadow-xl shadow-indigo-950/30"
                        >
                            <Sparkles size={18} className="shrink-0 fill-violet-200 text-violet-500" />
                            <input
                                ref={taskRef}
                                value={task}
                                onChange={e => setTask(e.target.value)}
                                placeholder="Ask IndusAI anything related to teaching..."
                                className="min-w-0 flex-1 bg-transparent text-[14px] text-slate-800 outline-none placeholder:text-slate-500"
                            />
                            <button type="submit" title="Send" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 text-white transition hover:scale-105">
                                <Send size={15} />
                            </button>
                        </form>
                    </div>

                    {/* art */}
                    <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[52%] md:block" aria-hidden>
                        <GraduationCap size={64} strokeWidth={1.4} className="absolute left-[6%] top-[24%] hidden -rotate-12 text-indigo-200 drop-shadow-[0_0_18px_rgba(165,180,252,0.7)] lg:block animate-[float_6s_ease-in-out_infinite]" />
                        <BookOpen size={52} strokeWidth={1.4} className="absolute bottom-[14%] left-[12%] hidden text-white/90 drop-shadow-[0_0_16px_rgba(255,255,255,0.5)] lg:block animate-[float_7s_ease-in-out_infinite_0.6s]" />
                        <Atom size={60} strokeWidth={1.3} className="absolute right-[5%] top-[14%] hidden text-sky-200 drop-shadow-[0_0_18px_rgba(125,211,252,0.7)] lg:block animate-[spin_18s_linear_infinite]" />
                        <Globe2 size={54} strokeWidth={1.3} className="absolute bottom-[16%] right-[7%] hidden text-emerald-200 drop-shadow-[0_0_16px_rgba(110,231,183,0.6)] lg:block animate-[float_6.5s_ease-in-out_infinite_1s]" />
                        <Sparkles size={16} className="absolute left-[30%] top-[16%] text-white/70 animate-[twinkle_3s_ease-in-out_infinite]" />
                        <Sparkles size={12} className="absolute right-[24%] top-[46%] text-white/60 animate-[twinkle_4s_ease-in-out_infinite_1s]" />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src="/agents/teacher-robot.webp"
                            alt="IndusAI teacher robot"
                            className="absolute bottom-0 left-[54%] h-[290px] w-auto -translate-x-1/2 select-none drop-shadow-[0_10px_40px_rgba(129,140,248,0.45)]"
                            draggable={false}
                        />
                    </div>
                </section>

                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 2xl:grid-cols-2">
                    {stats.map(s => {
                        const Icon = s.icon
                        return (
                            <div key={s.label} className={`${card} p-4 transition hover:-translate-y-0.5`}>
                                <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${s.tone}`}>
                                    <Icon size={22} strokeWidth={2} />
                                </span>
                                <p className="mt-3 text-[24px] font-bold text-slate-900 dark:text-white">{s.value}</p>
                                <p className="text-[13px] text-slate-500 dark:text-slate-400">{s.label}</p>
                            </div>
                        )
                    })}
                </div>
            </div>

            {/* tools + assistant */}
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_400px]">
                <section>
                    <div className="mb-4 flex items-center justify-between">
                        <h2 className="flex items-center gap-2 text-[21px] font-bold text-slate-900 dark:text-white">
                            <Sparkles size={22} className="fill-violet-300 text-violet-500" /> Your AI Tools
                        </h2>
                        <button onClick={() => setActiveNav('research')} className="flex items-center gap-1 text-[13px] font-semibold text-indigo-600 hover:underline dark:text-indigo-300">
                            Explore All <ArrowRight size={14} />
                        </button>
                    </div>
                    {tools.length ? (
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-3">{tools.map(toolCard)}</div>
                    ) : (
                        <p className={`${card} p-6 text-sm text-slate-500`}>No tools match “{query}”.</p>
                    )}
                </section>

                <section className={`${card} flex flex-col p-5`}>
                    <div className="flex items-center justify-between">
                        <h2 className="flex items-center gap-2 text-[18px] font-bold text-indigo-900 dark:text-white">
                            <Sparkles size={20} className="fill-violet-300 text-violet-500" /> IndusAI Assistant
                        </h2>
                        <span className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[12px] font-semibold text-emerald-600">
                            <span className="h-2 w-2 rounded-full bg-emerald-500" /> Online
                        </span>
                    </div>
                    <div className="mt-5 flex items-center gap-3">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-indigo-600 text-xs font-semibold text-white">{initials(fullName)}</span>
                        <p className="rounded-2xl rounded-tl-sm border border-slate-100 bg-white px-4 py-2.5 text-[14px] text-slate-800 shadow-sm dark:border-white/10 dark:bg-white/5 dark:text-slate-100">
                            How can I help you today, Teacher?
                        </p>
                    </div>
                    <div className="mb-5 mt-4 flex flex-col items-start gap-2.5 pl-14">
                        {QUICK_ASKS.map(a => {
                            const Icon = a.icon
                            return (
                                <button
                                    key={a.label}
                                    onClick={() => prefill(assistantRef, setAssistantTask, a.prompt)}
                                    className="flex items-center gap-2.5 rounded-full border border-indigo-100 bg-white px-4 py-2 text-[13px] text-slate-700 transition hover:-translate-y-0.5 hover:border-indigo-300 hover:text-indigo-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
                                >
                                    <Icon size={15} className="text-indigo-500" /> {a.label}
                                </button>
                            )
                        })}
                    </div>
                    <form
                        onSubmit={e => { e.preventDefault(); send(assistantTask, () => setAssistantTask(''), assistantRef) }}
                        className="mt-auto flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1.5 pl-4 pr-1.5 dark:border-white/10 dark:bg-white/5"
                    >
                        <input
                            ref={assistantRef}
                            value={assistantTask}
                            onChange={e => setAssistantTask(e.target.value)}
                            placeholder="Type your request..."
                            className="min-w-0 flex-1 bg-transparent text-[13px] text-slate-800 outline-none placeholder:text-slate-400 dark:text-slate-100"
                        />
                        <button type="submit" title="Send" className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 text-white transition hover:scale-105">
                            <Send size={15} />
                        </button>
                    </form>
                    <p className="mt-2.5 flex items-center justify-center gap-1 text-[11px] text-slate-400">
                        <Sparkles size={11} className="text-violet-400" /> Powered by IndusAI
                    </p>
                </section>
            </div>

            {/* activity, insights, promo */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 xl:grid-cols-[1fr_1.45fr_1fr]">
                <section className={`${card} p-5`}>
                    <div className="flex items-center justify-between">
                        <h2 className="flex items-center gap-2 text-[17px] font-bold text-slate-900 dark:text-white">
                            <Clock size={20} className="text-indigo-500" /> Your Recent Activity
                        </h2>
                        <button onClick={onSwitchToChat} className="flex items-center gap-1 text-[13px] font-semibold text-indigo-600 hover:underline dark:text-indigo-300">
                            View All <ArrowRight size={14} />
                        </button>
                    </div>
                    <ul className="mt-4 space-y-2">
                        {recent.length === 0 && (
                            <li className="rounded-xl bg-slate-50 px-3 py-4 text-center text-[13px] text-slate-500 dark:bg-white/5">
                                No tasks yet. Ask IndusAI anything above to get started.
                            </li>
                        )}
                        {recent.map(c => {
                            const { icon: Icon, tone } = activityIcon(c.name)
                            return (
                                <li key={c._id}>
                                    <button onClick={() => onOpenChat(c)} className="flex w-full items-center gap-3 rounded-xl px-1.5 py-1.5 text-left hover:bg-slate-50 dark:hover:bg-white/5">
                                        <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${tone}`}><Icon size={16} /></span>
                                        <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-slate-800 dark:text-slate-100">{c.name}</span>
                                        <span className="shrink-0 text-[12px] text-slate-400">{timeAgo(c.updatedAt || c.createdAt)}</span>
                                    </button>
                                </li>
                            )
                        })}
                    </ul>
                </section>

                <section className={`${card} p-5`}>
                    <div className="flex items-center justify-between">
                        <h2 className="flex items-center gap-2 text-[17px] font-bold text-slate-900 dark:text-white">
                            <LineChart size={20} className="text-indigo-500" /> Class Insights
                        </h2>
                        <span className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-[12px] font-medium text-slate-700 dark:border-white/10 dark:text-slate-300">
                            Last 7 Days <ChevronDown size={14} />
                        </span>
                    </div>
                    <div className="mt-3 grid grid-cols-1 items-center gap-4 sm:grid-cols-[1fr_150px]">
                        <svg viewBox={`0 0 ${W} ${H}`} className="h-[130px] w-full" aria-label="Activity over the last 7 days">
                            <defs>
                                <linearGradient id="doc-chart-line" x1="0" y1="0" x2="1" y2="0">
                                    <stop offset="0" stopColor="#7c3aed" /><stop offset="1" stopColor="#2563eb" />
                                </linearGradient>
                                <linearGradient id="doc-chart-area" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0" stopColor="#6366f1" stopOpacity="0.22" /><stop offset="1" stopColor="#6366f1" stopOpacity="0" />
                                </linearGradient>
                            </defs>
                            {pts.map(([x], i) => <line key={i} x1={x} x2={x} y1="8" y2={H} stroke="#e2e8f0" strokeDasharray="3 4" />)}
                            <path d={area} fill="url(#doc-chart-area)" />
                            <path d={line} fill="none" stroke="url(#doc-chart-line)" strokeWidth="3" strokeLinecap="round" />
                            {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="4.5" fill="#fff" stroke="#4f46e5" strokeWidth="2.5" />)}
                        </svg>
                        <ul className="space-y-3">
                            {INSIGHTS.map(i => (
                                <li key={i.label} className="flex items-center gap-2 text-[13px] text-slate-700 dark:text-slate-300">
                                    <span className={`h-2.5 w-2.5 rounded-full ${i.dot}`} />
                                    <span className="flex-1">{i.label}</span>
                                    <span className="font-semibold">{i.value}%</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>

                <section className="relative min-h-[150px] overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-500 to-violet-400 p-6 text-white shadow-[0_18px_40px_-16px_rgba(59,70,229,0.6)] lg:col-span-2 xl:col-span-1">
                    <PenLine size={36} className="text-white/70" strokeWidth={1.5} />
                    <h3 className="mt-1 text-[22px] font-bold leading-tight">Keep Teaching,<br />Keep Inspiring!</h3>
                    <p className="mt-1 text-[13px] text-indigo-100">Knowledge shapes the future.</p>
                    <GraduationCap size={130} strokeWidth={1.2} className="absolute -bottom-6 -right-4 rotate-[-12deg] text-white/40" />
                </section>
            </div>
        </div>
    )

    /* ─── a tool's own page (basic for now) ─── */
    const activeTool = TOOLS.find(t => t.id === activeNav)
    const toolPage = activeTool && (
        <div className={`${card} mx-auto max-w-2xl p-8 text-center`}>
            <span className={`mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br ${activeTool.tile} text-white shadow-lg shadow-indigo-500/30`}>
                <activeTool.icon size={38} strokeWidth={1.7} />
            </span>
            <h1 className="mt-5 text-2xl font-bold text-slate-900 dark:text-white">{activeTool.nav}</h1>
            <p className="mt-2 text-slate-500 dark:text-slate-400">{activeTool.desc} A full workspace for this is coming soon. For now, describe your task and IndusAI will handle it.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                    onClick={() => prefill(taskRef, setTask, activeTool.prompt)}
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/30 hover:brightness-110"
                >
                    {activeTool.cta} <ArrowRight size={15} />
                </button>
                <button onClick={() => setActiveNav('home')} className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:text-slate-200">
                    <ArrowLeft size={15} /> Back to Home
                </button>
            </div>
        </div>
    )

    return (
        <div className="flex h-full w-full overflow-hidden bg-[radial-gradient(ellipse_at_top_left,#efeaff_0%,#f5f6ff_40%,#eef3ff_100%)] font-sans dark:bg-[#0b0a16] dark:bg-none">
            <div className="hidden lg:block">{sidebar}</div>
            {mobileNavOpen && (
                <div className="fixed inset-0 z-50 flex lg:hidden">
                    <div className="h-full">{sidebar}</div>
                    <button className="flex-1 bg-black/50" onClick={() => setMobileNavOpen(false)} aria-label="Close menu" />
                </div>
            )}

            <div className="min-w-0 flex-1 overflow-y-auto">
                <div className="mx-auto max-w-[1440px] px-4 pb-10 pt-5 sm:px-8">
                    {/* top bar */}
                    <div className="flex items-center gap-3">
                        <button onClick={() => setMobileNavOpen(true)} className="text-slate-600 lg:hidden dark:text-slate-300" title="Open menu">
                            <Menu size={20} />
                        </button>
                        <WorkspaceModeToggle mode="agent" onChange={m => { if (m === 'chat') onSwitchToChat() }} className="shrink-0" />
                        <div className="ml-auto flex min-w-0 flex-1 items-center gap-3 rounded-full border border-white bg-white/80 px-4 py-2.5 sm:max-w-md sm:px-5 shadow-sm dark:border-white/10 dark:bg-white/5">
                            <Search size={18} className="text-slate-500" />
                            <input
                                ref={searchRef}
                                value={query}
                                onChange={e => setQuery(e.target.value)}
                                placeholder="Search anything..."
                                className="min-w-0 flex-1 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-500 dark:text-slate-100"
                            />
                            <kbd className="hidden rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 sm:block dark:bg-white/10 dark:text-slate-300">Ctrl K</kbd>
                        </div>
                        <span className="hidden h-7 w-px bg-slate-300 sm:block dark:bg-white/10" />
                        <button className="relative hidden text-slate-700 hover:text-indigo-600 sm:block dark:text-slate-300" title="Notifications">
                            <Bell size={22} />
                            <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-rose-500 ring-2 ring-white dark:ring-[#0b0a16]" />
                        </button>
                        <button onClick={onOpenSettings} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-semibold text-white shadow-md shadow-indigo-500/30" title="Profile">
                            {initials(fullName)}
                        </button>
                    </div>

                    {activeNav === 'home' && (
                        <div className="mb-5 mt-2">
                            <h1 className="text-[28px] font-extrabold text-slate-900 sm:text-[32px] dark:text-white">
                                {greeting(now)}, Prof. {lastName}! <span className="inline-block origin-[70%_70%] animate-[wave_2.2s_ease-in-out_infinite]">👋</span>
                            </h1>
                            <p className="mt-1 text-[15px] text-slate-600 sm:text-[17px] dark:text-slate-400">Your AI Teaching Assistant is here to make your work smarter.</p>
                        </div>
                    )}

                    <div className={activeNav === 'home' ? '' : 'mt-10'}>{activeNav === 'home' ? home : toolPage}</div>
                </div>
            </div>
        </div>
    )
}

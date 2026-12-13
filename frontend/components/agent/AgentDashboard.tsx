'use client'

import { useEffect, useMemo, useRef, useState, type ComponentType } from 'react'
import {
    House, Bot, BookOpenCheck, ClipboardList, FileText, FileQuestion, FlaskConical, CodeXml,
    Briefcase, TrendingUp, CalendarDays, FolderOpen, MessageCircle, Sparkles, Search, Bell,
    ChevronDown, Paperclip, Mic, Send, PenLine, Calculator, StickyNote, CircleHelp, CalendarCheck,
    Settings, ArrowRight, PanelLeftClose, PanelLeft, Flame, Award, Trophy, Zap, BookOpen,
    Target, Clock, Menu, X, Lightbulb, ArrowLeft, Moon, Sun,
} from 'lucide-react'
import { useTheme } from 'next-themes'
import { RobotMascot } from './RobotMascot'
import { WorkspaceModeToggle } from './WorkspaceModeToggle'

type Icon = ComponentType<{ size?: number; className?: string; strokeWidth?: number }>

export type AgentChat = { _id: string; name: string; createdAt?: string; updatedAt?: string }

type Props = {
    user: { name?: string; email?: string } | null
    chats: AgentChat[]
    onSubmitTask: (task: string) => void
    onSwitchToChat: () => void
    onOpenChat: (chat: AgentChat) => void
    onOpenSettings: () => void
}

/* ───────────────────────── data ───────────────────────── */

const NAV: { id: string; label: string; icon: Icon; badge?: string }[] = [
    { id: 'home', label: 'Home', icon: House },
    { id: 'agent', label: 'AI Agent', icon: Bot, badge: 'New' },
    { id: 'study', label: 'Study Hub', icon: BookOpenCheck },
    { id: 'assignments', label: 'Assignments', icon: ClipboardList },
    { id: 'notes', label: 'Notes & Docs', icon: FileText },
    { id: 'exams', label: 'Exams & Practice', icon: FileQuestion },
    { id: 'research', label: 'Research Lab', icon: FlaskConical },
    { id: 'code', label: 'Code Studio', icon: CodeXml },
    { id: 'career', label: 'Career Guide', icon: Briefcase },
    { id: 'progress', label: 'Progress Tracker', icon: TrendingUp },
    { id: 'calendar', label: 'Calendar', icon: CalendarDays },
    { id: 'resources', label: 'Resources', icon: FolderOpen },
]

const ORBIT: { label: string; icon: Icon; iconClass: string; pos: string; prompt: string }[] = [
    { label: 'Learn', icon: BookOpen, iconClass: 'text-sky-300', pos: 'left-[20%] top-[22%]', prompt: 'Teach me ' },
    { label: 'Research', icon: Search, iconClass: 'text-indigo-300', pos: 'left-[50%] top-[6%]', prompt: 'Research ' },
    { label: 'Solve', icon: PenLine, iconClass: 'text-amber-300', pos: 'left-[80%] top-[22%]', prompt: 'Solve this problem step by step: ' },
    { label: 'Write', icon: PenLine, iconClass: 'text-violet-300', pos: 'left-[12%] top-[58%]', prompt: 'Write ' },
    { label: 'Create', icon: Sparkles, iconClass: 'text-yellow-300', pos: 'left-[86%] top-[58%]', prompt: 'Create ' },
    { label: 'Plan', icon: CalendarDays, iconClass: 'text-sky-300', pos: 'left-[38%] top-[85%]', prompt: 'Make a plan for ' },
]

const CATEGORIES: { id: string; label: string; icon: Icon }[] = [
    { id: 'all', label: 'Smart Suggestions', icon: Sparkles },
    { id: 'study', label: 'Study', icon: BookOpen },
    { id: 'assignments', label: 'Assignments', icon: ClipboardList },
    { id: 'exams', label: 'Exams', icon: FileQuestion },
    { id: 'research', label: 'Research', icon: Search },
    { id: 'productivity', label: 'Productivity', icon: Target },
]
const MORE_CATEGORIES = [
    { id: 'code', label: 'Coding' },
    { id: 'writing', label: 'Writing' },
]

const ACTIONS: {
    title: string; desc: string; icon: Icon; tile: string; iconClass: string; cats: string[]; prompt: string
}[] = [
    { title: 'Study Anything', desc: 'Notes, explanations, summaries, mind maps', icon: BookOpen, tile: 'bg-violet-50 dark:bg-violet-500/15', iconClass: 'text-violet-500', cats: ['study'], prompt: 'Explain this topic in simple terms with examples: ' },
    { title: 'Solve Problems', desc: 'Math, physics, chemistry, coding & more', icon: Calculator, tile: 'bg-emerald-50 dark:bg-emerald-500/15', iconClass: 'text-emerald-500', cats: ['study', 'assignments'], prompt: 'Solve this step by step: ' },
    { title: 'Write & Improve', desc: 'Essays, reports, blogs, summaries', icon: PenLine, tile: 'bg-blue-50 dark:bg-blue-500/15', iconClass: 'text-blue-500', cats: ['assignments', 'writing'], prompt: 'Write and improve: ' },
    { title: 'Research Deep', desc: 'Topic research, papers, facts & insights', icon: Search, tile: 'bg-fuchsia-50 dark:bg-fuchsia-500/15', iconClass: 'text-fuchsia-500', cats: ['research'], prompt: 'Do deep research on: ' },
    { title: 'Create Notes', desc: 'Smart notes with AI, organized for you', icon: StickyNote, tile: 'bg-amber-50 dark:bg-amber-500/15', iconClass: 'text-amber-500', cats: ['study', 'productivity'], prompt: 'Create well-organized study notes on: ' },
    { title: 'Practice & Quiz', desc: 'MCQs, tests, flashcards, instant feedback', icon: CircleHelp, tile: 'bg-rose-50 dark:bg-rose-500/15', iconClass: 'text-rose-500', cats: ['exams'], prompt: 'Make a 10-question MCQ quiz with answers on: ' },
    { title: 'Code Assistance', desc: 'Write, debug, explain code in any language', icon: CodeXml, tile: 'bg-sky-50 dark:bg-sky-500/15', iconClass: 'text-sky-500', cats: ['code'], prompt: 'Help me with this code: ' },
    { title: 'Plan & Organize', desc: 'Timetable, goals, tasks & reminders', icon: CalendarCheck, tile: 'bg-green-50 dark:bg-green-500/15', iconClass: 'text-green-600', cats: ['productivity'], prompt: 'Make a study timetable for: ' },
]

// Sample data until planner / achievements / progress have a backend
const PLANNER = [
    { time: '10:00 AM', title: 'Math - Calculus', sub: 'Study Chapter 5', tone: 'bg-emerald-50 text-emerald-900 dark:bg-emerald-500/15 dark:text-emerald-100' },
    { time: '01:00 PM', title: 'Physics Assignment', sub: 'Submit by 5 PM', tone: 'bg-amber-50 text-amber-900 dark:bg-amber-500/15 dark:text-amber-100' },
    { time: '04:00 PM', title: 'Chemistry Quiz', sub: '10 Questions', tone: 'bg-violet-50 text-violet-900 dark:bg-violet-500/15 dark:text-violet-100' },
]
const ACHIEVEMENTS: { title: string; sub: string; icon: Icon; tile: string; iconClass: string }[] = [
    { title: 'Study Streak', sub: '7 Days', icon: Flame, tile: 'bg-orange-50 dark:bg-orange-500/15', iconClass: 'text-orange-500' },
    { title: 'Notes Master', sub: '25 Notes Created', icon: Award, tile: 'bg-amber-50 dark:bg-amber-500/15', iconClass: 'text-amber-500' },
    { title: 'Quiz Champion', sub: 'Score 90% in 5 quizzes', icon: Trophy, tile: 'bg-yellow-50 dark:bg-yellow-500/15', iconClass: 'text-yellow-500' },
]
const PROGRESS = [
    { label: 'Study Time', value: '12.5 hrs', dot: 'bg-indigo-500' },
    { label: 'Assignments', value: '8/10', dot: 'bg-orange-500' },
    { label: 'Practice', value: '15 Quizzes', dot: 'bg-emerald-500' },
    { label: 'Notes Created', value: '24', dot: 'bg-blue-500' },
]

const TAGS: { tag: string; icon: Icon; iconClass: string; test: RegExp }[] = [
    { tag: 'Code', icon: CodeXml, iconClass: 'text-sky-500', test: /code|python|java|program|debug|function|html|css|react|sql/i },
    { tag: 'Math', icon: Calculator, iconClass: 'text-amber-500', test: /math|integral|calculus|equation|algebra|solve|derivative/i },
    { tag: 'Notes', icon: StickyNote, iconClass: 'text-emerald-500', test: /note|summary|summar/i },
    { tag: 'Quiz', icon: CircleHelp, iconClass: 'text-rose-500', test: /quiz|mcq|test|exam/i },
    { tag: 'Research', icon: Search, iconClass: 'text-fuchsia-500', test: /research|paper|study on/i },
]
const tagFor = (name: string) =>
    TAGS.find(t => t.test.test(name)) ?? { tag: 'Study', icon: BookOpen, iconClass: 'text-indigo-500' }

/* ───────────────────────── helpers ───────────────────────── */

function greeting(d: Date) {
    const h = d.getHours()
    if (h < 12) return 'Good morning'
    if (h < 17) return 'Good afternoon'
    return 'Good evening'
}

function initials(name?: string) {
    if (!name) return 'U'
    return name.trim().split(/\s+/).slice(0, 2).map(p => p[0]?.toUpperCase()).join('')
}

function timeAgo(iso?: string) {
    if (!iso) return ''
    const diff = Date.now() - new Date(iso).getTime()
    if (Number.isNaN(diff)) return ''
    const m = Math.floor(diff / 60000)
    if (m < 1) return 'Just now'
    if (m < 60) return `${m}m ago`
    const h = Math.floor(m / 60)
    if (h < 24) return `${h}h ago`
    const d = Math.floor(h / 24)
    return d === 1 ? 'Yesterday' : `${d}d ago`
}

/* ───────────────────────── component ───────────────────────── */

export function AgentDashboard({ user, chats, onSubmitTask, onSwitchToChat, onOpenChat, onOpenSettings }: Props) {
    const [activeNav, setActiveNav] = useState('home')
    const [collapsed, setCollapsed] = useState(false)
    const [mobileNavOpen, setMobileNavOpen] = useState(false)
    const [task, setTask] = useState('')
    const [category, setCategory] = useState('all')
    const [moreOpen, setMoreOpen] = useState(false)
    const [query, setQuery] = useState('')
    const [listening, setListening] = useState(false)
    const [now, setNow] = useState<Date | null>(null)
    const { resolvedTheme, setTheme } = useTheme()
    const isDark = resolvedTheme === 'dark'

    const taskRef = useRef<HTMLInputElement>(null)
    const searchRef = useRef<HTMLInputElement>(null)
    const recognitionRef = useRef<any>(null)

    const name = user?.name || 'there'
    // "Md Arshad Raza" → "Md Arshad"; "Arshad Raza" → "Arshad"
    const nameParts = name.trim().split(/\s+/)
    const firstName = nameParts[0].length <= 3 && nameParts[1] ? nameParts.slice(0, 2).join(' ') : nameParts[0]

    useEffect(() => {
        setNow(new Date())
        const t = setInterval(() => setNow(new Date()), 60_000)
        return () => clearInterval(t)
    }, [])

    // Ctrl/Cmd + K focuses search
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
    const visibleActions = useMemo(
        () => ACTIONS.filter(a =>
            (category === 'all' || a.cats.includes(category)) &&
            (!q || `${a.title} ${a.desc}`.toLowerCase().includes(q))),
        [category, q],
    )
    const recentTasks = useMemo(
        () => chats.filter(c => !q || c.name.toLowerCase().includes(q)).slice(0, 4),
        [chats, q],
    )

    const prefill = (text: string) => {
        setTask(text)
        requestAnimationFrame(() => {
            const el = taskRef.current
            if (!el) return
            el.focus()
            el.setSelectionRange(text.length, text.length)
            el.scrollIntoView({ behavior: 'smooth', block: 'center' })
        })
    }

    const submit = () => {
        const t = task.trim()
        if (!t) {
            taskRef.current?.focus()
            return
        }
        onSubmitTask(t)
        setTask('')
    }

    const toggleMic = () => {
        const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
        if (!SR) {
            alert('Voice input is not supported in this browser.')
            return
        }
        if (listening) {
            recognitionRef.current?.stop()
            return
        }
        const rec = new SR()
        rec.lang = 'en-IN'
        rec.interimResults = false
        rec.onresult = (e: any) => {
            const text = Array.from(e.results).map((r: any) => r[0].transcript).join(' ')
            setTask(prev => (prev ? prev + ' ' : '') + text)
        }
        rec.onend = () => setListening(false)
        rec.onerror = () => setListening(false)
        recognitionRef.current = rec
        setListening(true)
        rec.start()
    }

    const toggleTheme = () => setTheme(isDark ? 'light' : 'dark')

    const goNav = (id: string) => {
        setActiveNav(id)
        setMobileNavOpen(false)
    }

    const plannerDate = now?.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
    const activeNavItem = NAV.find(n => n.id === activeNav)

    /* ─── sidebar ─── */
    const sidebar = (
        <aside
            className={`flex h-full flex-col bg-gradient-to-b from-[#0d0b24] via-[#110d2c] to-[#0c0a1f] text-slate-300 transition-[width] duration-300
                ${collapsed ? 'lg:w-[76px]' : 'lg:w-[256px]'} w-[256px]`}
        >
            {/* logo */}
            <div className={`flex items-center px-5 pt-5 pb-4 ${collapsed ? 'lg:justify-center lg:px-0' : 'justify-between'}`}>
                <div className="flex items-center gap-2">
                    <Sparkles size={22} className="text-violet-400" strokeWidth={2.2} />
                    <span className={`text-[22px] font-bold tracking-tight text-white ${collapsed ? 'lg:hidden' : ''}`}>
                        Indus<span className="bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">AI</span>
                    </span>
                </div>
                <button
                    onClick={() => setCollapsed(c => !c)}
                    className={`hidden lg:flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:bg-white/5 hover:text-white ${collapsed ? 'lg:hidden' : ''}`}
                    title="Collapse sidebar"
                >
                    <PanelLeftClose size={16} />
                </button>
                <button onClick={() => setMobileNavOpen(false)} className="lg:hidden text-slate-400 hover:text-white" title="Close menu">
                    <X size={18} />
                </button>
            </div>
            {collapsed && (
                <button
                    onClick={() => setCollapsed(false)}
                    className="mx-auto mb-2 hidden h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:bg-white/5 hover:text-white lg:flex"
                    title="Expand sidebar"
                >
                    <PanelLeft size={16} />
                </button>
            )}

            {/* profile */}
            <button
                onClick={onOpenSettings}
                className={`mx-3 mb-4 flex items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-white/5 ${collapsed ? 'lg:justify-center' : ''}`}
            >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-xs font-semibold text-white">
                    {initials(user?.name)}
                </span>
                <span className={`min-w-0 flex-1 ${collapsed ? 'lg:hidden' : ''}`}>
                    <span className="block truncate text-sm font-semibold text-white">{user?.name || 'Student'}</span>
                    <span className="block text-xs text-slate-400">Student Plan</span>
                </span>
                <ChevronDown size={14} className={`text-slate-400 ${collapsed ? 'lg:hidden' : ''}`} />
            </button>

            {/* nav */}
            <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 [scrollbar-width:none]">
                {NAV.map(item => {
                    const active = activeNav === item.id
                    const Icon = item.icon
                    return (
                        <button
                            key={item.id}
                            onClick={() => goNav(item.id)}
                            title={item.label}
                            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-[14px] transition-colors
                                ${collapsed ? 'lg:justify-center lg:px-0' : ''}
                                ${active
                                    ? 'bg-gradient-to-r from-indigo-500 to-violet-500 font-medium text-white shadow-lg shadow-indigo-500/25'
                                    : 'text-slate-300 hover:bg-white/5 hover:text-white'}`}
                        >
                            <Icon size={17} strokeWidth={1.8} />
                            <span className={`flex-1 text-left ${collapsed ? 'lg:hidden' : ''}`}>{item.label}</span>
                            {item.badge && (
                                <span className={`rounded-full bg-cyan-400 px-2 py-0.5 text-[10px] font-semibold text-[#0d0b24] ${collapsed ? 'lg:hidden' : ''}`}>
                                    {item.badge}
                                </span>
                            )}
                        </button>
                    )
                })}

                <div className="my-3 border-t border-white/10" />

                <button
                    onClick={onSwitchToChat}
                    title="AI Chat"
                    className={`flex w-full items-start gap-3 rounded-lg px-3 py-2 text-left hover:bg-white/5 ${collapsed ? 'lg:justify-center lg:px-0' : ''}`}
                >
                    <MessageCircle size={17} strokeWidth={1.8} className="mt-0.5 shrink-0" />
                    <span className={collapsed ? 'lg:hidden' : ''}>
                        <span className="block text-[14px] font-medium text-white">AI Chat (Recommended)</span>
                        <span className="block text-xs text-slate-400">General conversations</span>
                    </span>
                </button>
            </nav>

            {/* upgrade card */}
            <div className={`mx-3 mt-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4 ${collapsed ? 'lg:hidden' : ''}`}>
                <div className="flex items-start justify-between">
                    <div>
                        <p className="text-sm font-semibold text-white">Unlock More Power</p>
                        <p className="mt-1 text-xs leading-relaxed text-slate-400">Upgrade to Pro for advanced AI tools and larger limits.</p>
                    </div>
                    <Zap size={26} className="shrink-0 fill-violet-400/60 text-violet-300" />
                </div>
                <button
                    onClick={onOpenSettings}
                    className="mt-3 w-full rounded-lg bg-gradient-to-r from-indigo-500 to-violet-600 py-2 text-xs font-semibold text-white shadow-lg shadow-violet-600/30 hover:brightness-110"
                >
                    Upgrade Now
                </button>
            </div>

            {/* footer */}
            <div className={`flex items-center gap-3 px-5 py-4 text-slate-400 ${collapsed ? 'lg:flex-col' : ''}`}>
                <button onClick={onOpenSettings} className="hover:text-white" title="Settings"><Settings size={17} /></button>
                <button onClick={toggleTheme} className="hover:text-white" title="Toggle theme">
                    {isDark ? <Sun size={17} /> : <Moon size={17} />}
                </button>
                <button onClick={onSwitchToChat} className={`ml-auto hover:text-white ${collapsed ? 'lg:ml-0' : ''}`} title="Go to Chat Mode">
                    <ArrowRight size={17} />
                </button>
            </div>
        </aside>
    )

    /* ─── home content ─── */
    const home = (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_280px]">
            {/* left column */}
            <div className="min-w-0 space-y-6">
                {/* hero */}
                <section className="relative">
                    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#120b3a] via-[#1d1250] to-[#2a1466] px-6 pb-16 pt-8 sm:px-8 md:min-h-[250px]">
                        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-violet-600/30 blur-3xl" />
                        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-indigo-600/25 blur-3xl" />

                        <div className="relative grid items-center gap-6 md:grid-cols-[1fr_1.05fr]">
                            <div>
                                <h1 className="text-[28px] font-bold leading-tight text-white sm:text-[32px]">
                                    Your All-in-One
                                    <br />
                                    <span className="bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">AI</span> Student Agent
                                </h1>
                                <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-300">
                                    I don&apos;t just answer — I plan, research, create, and deliver complete solutions for your academic and personal growth.
                                </p>
                            </div>

                            {/* orbit */}
                            <div className="relative mx-auto hidden h-[220px] w-full max-w-[420px] md:block">
                                <svg className="absolute inset-0 h-full w-full" viewBox="0 0 420 220" preserveAspectRatio="none" aria-hidden>
                                    <ellipse cx="210" cy="112" rx="200" ry="92" fill="none" stroke="#8b5cf6" strokeOpacity="0.55" strokeWidth="1.2" strokeDasharray="3 5" />
                                    {[[10, 112], [410, 112], [120, 28], [300, 196]].map(([x, y], i) => (
                                        <circle key={i} cx={x} cy={y} r="3" fill="#a78bfa" />
                                    ))}
                                </svg>
                                <RobotMascot variant="bust" className="absolute left-1/2 top-1/2 h-[150px] w-[150px] -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_0_30px_rgba(139,92,246,0.45)]" />
                                {ORBIT.map(o => {
                                    const Icon = o.icon
                                    return (
                                        <button
                                            key={o.label}
                                            onClick={() => prefill(o.prompt)}
                                            className={`absolute ${o.pos} flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-xl border border-white/10 bg-[#1b1546]/90 px-3.5 py-2 text-[13px] font-medium text-white shadow-lg shadow-black/30 backdrop-blur transition hover:-translate-y-[60%] hover:border-violet-400/50`}
                                        >
                                            <Icon size={16} className={o.iconClass} />
                                            {o.label}
                                        </button>
                                    )
                                })}
                            </div>
                        </div>
                    </div>

                    {/* task input, overlapping hero */}
                    <form
                        onSubmit={e => { e.preventDefault(); submit() }}
                        className="relative z-10 mx-3 -mt-9 flex items-center gap-3 rounded-2xl border border-slate-200/70 bg-white px-4 py-3 shadow-xl shadow-indigo-900/10 sm:mx-4 dark:border-white/10 dark:bg-[#17142e]"
                    >
                        <Sparkles size={18} className="shrink-0 text-violet-500" />
                        <input
                            ref={taskRef}
                            value={task}
                            onChange={e => setTask(e.target.value)}
                            placeholder="Give me a task to complete..."
                            className="min-w-0 flex-1 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400 dark:text-slate-100"
                        />
                        <button type="button" title="Attach file (coming soon)" className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                            <Paperclip size={17} />
                        </button>
                        <button
                            type="button"
                            onClick={toggleMic}
                            title={listening ? 'Stop listening' : 'Voice input'}
                            className={listening ? 'animate-pulse text-rose-500' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'}
                        >
                            <Mic size={17} />
                        </button>
                        <button
                            type="submit"
                            title="Run task"
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 text-white shadow-md shadow-violet-500/40 hover:brightness-110"
                        >
                            <Send size={15} />
                        </button>
                    </form>
                </section>

                {/* categories */}
                <div className="flex flex-wrap items-center justify-center gap-2">
                    {CATEGORIES.map(c => {
                        const active = category === c.id
                        const Icon = c.icon
                        return (
                            <button
                                key={c.id}
                                onClick={() => setCategory(c.id)}
                                className={`flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-[13px] transition-colors
                                    ${active
                                        ? 'border-violet-200 bg-violet-50 font-medium text-violet-700 dark:border-violet-500/40 dark:bg-violet-500/15 dark:text-violet-200'
                                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-white/10 dark:bg-white/5 dark:text-slate-300'}`}
                            >
                                <Icon size={14} />
                                {c.label}
                            </button>
                        )
                    })}
                    <div className="relative">
                        <button
                            onClick={() => setMoreOpen(o => !o)}
                            className={`flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-[13px] transition-colors
                                ${MORE_CATEGORIES.some(m => m.id === category)
                                    ? 'border-violet-200 bg-violet-50 font-medium text-violet-700 dark:border-violet-500/40 dark:bg-violet-500/15 dark:text-violet-200'
                                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-white/10 dark:bg-white/5 dark:text-slate-300'}`}
                        >
                            <Lightbulb size={14} />
                            {MORE_CATEGORIES.find(m => m.id === category)?.label ?? 'More'}
                            <ChevronDown size={13} />
                        </button>
                        {moreOpen && (
                            <div className="absolute right-0 top-full z-20 mt-2 w-36 rounded-xl border border-slate-200 bg-white p-1 shadow-xl dark:border-white/10 dark:bg-[#17142e]">
                                {MORE_CATEGORIES.map(m => (
                                    <button
                                        key={m.id}
                                        onClick={() => { setCategory(m.id); setMoreOpen(false) }}
                                        className="w-full rounded-lg px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-white/5"
                                    >
                                        {m.label}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* action cards */}
                <section>
                    <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">What would you like to do today?</h2>
                    {visibleActions.length === 0 ? (
                        <p className="rounded-2xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500 dark:border-white/10">
                            Nothing matches “{query}”.
                        </p>
                    ) : (
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 2xl:grid-cols-4">
                            {visibleActions.map(a => {
                                const Icon = a.icon
                                return (
                                    <button
                                        key={a.title}
                                        onClick={() => prefill(a.prompt)}
                                        className="group flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 text-left transition hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-lg hover:shadow-indigo-900/5 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-violet-500/40"
                                    >
                                        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${a.tile}`}>
                                            <Icon size={22} className={a.iconClass} />
                                        </span>
                                        <span>
                                            <span className="block text-sm font-semibold text-slate-900 dark:text-white">{a.title}</span>
                                            <span className="mt-1 block text-xs leading-relaxed text-slate-500 dark:text-slate-400">{a.desc}</span>
                                        </span>
                                    </button>
                                )
                            })}
                        </div>
                    )}
                </section>

                {/* recent tasks + study progress */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.15fr_1fr]">
                    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-white/10 dark:bg-white/[0.03]">
                        <div className="mb-3 flex items-center justify-between">
                            <h3 className="font-semibold text-slate-900 dark:text-white">Recent Tasks</h3>
                            <button onClick={onSwitchToChat} className="text-xs font-medium text-violet-600 hover:underline dark:text-violet-300">View all</button>
                        </div>
                        {recentTasks.length === 0 ? (
                            <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                                No tasks yet. Give the agent a task above to get started.
                            </p>
                        ) : (
                            <ul className="divide-y divide-slate-100 dark:divide-white/5">
                                {recentTasks.map(c => {
                                    const t = tagFor(c.name)
                                    const Icon = t.icon
                                    return (
                                        <li key={c._id}>
                                            <button onClick={() => onOpenChat(c)} className="flex w-full items-center gap-3 py-3 text-left hover:opacity-80">
                                                <Icon size={16} className={`shrink-0 ${t.iconClass}`} />
                                                <span className="min-w-0 flex-1 truncate text-[13px] text-slate-700 dark:text-slate-200">{c.name}</span>
                                                <span className="hidden rounded-md border border-slate-200 px-2 py-0.5 text-[10px] text-slate-500 sm:inline dark:border-white/10 dark:text-slate-400">{t.tag}</span>
                                                <span className="hidden text-[11px] font-medium text-emerald-600 sm:inline">Completed</span>
                                                <span className="w-16 text-right text-[11px] text-slate-400">{timeAgo(c.updatedAt || c.createdAt)}</span>
                                            </button>
                                        </li>
                                    )
                                })}
                            </ul>
                        )}
                    </section>

                    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-white/10 dark:bg-white/[0.03]">
                        <h3 className="mb-4 font-semibold text-slate-900 dark:text-white">Study Progress</h3>
                        <div className="flex items-center gap-6">
                            <div className="relative h-28 w-28 shrink-0">
                                <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
                                    <defs>
                                        <linearGradient id="agent-progress" x1="0" y1="0" x2="1" y2="1">
                                            <stop offset="0" stopColor="#3b82f6" />
                                            <stop offset="1" stopColor="#8b5cf6" />
                                        </linearGradient>
                                    </defs>
                                    <circle cx="60" cy="60" r="50" fill="none" stroke="currentColor" strokeWidth="12" className="text-slate-100 dark:text-white/10" />
                                    <circle cx="60" cy="60" r="50" fill="none" stroke="url(#agent-progress)" strokeWidth="12" strokeLinecap="round" strokeDasharray={`${0.76 * 2 * Math.PI * 50} ${2 * Math.PI * 50}`} />
                                </svg>
                                <div className="absolute inset-0 flex flex-col items-center justify-center">
                                    <span className="text-xl font-bold text-slate-900 dark:text-white">76%</span>
                                    <span className="text-[10px] text-slate-500 dark:text-slate-400">This Week</span>
                                </div>
                            </div>
                            <ul className="flex-1 space-y-2.5">
                                {PROGRESS.map(p => (
                                    <li key={p.label} className="flex items-center gap-2 text-xs">
                                        <span className={`h-2 w-2 rounded-full ${p.dot}`} />
                                        <span className="flex-1 text-slate-600 dark:text-slate-300">{p.label}</span>
                                        <span className="text-slate-800 dark:text-slate-100">{p.value}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-white/5">
                            <span className="text-xs text-slate-600 dark:text-slate-300">Keep going! You&apos;re doing great! 🚀</span>
                            <button onClick={() => goNav('progress')} className="rounded-lg border border-violet-200 px-3 py-1.5 text-xs font-medium text-violet-600 hover:bg-violet-50 dark:border-violet-500/40 dark:text-violet-300 dark:hover:bg-violet-500/10">
                                View Progress
                            </button>
                        </div>
                    </section>
                </div>
            </div>

            {/* right column */}
            <div className="space-y-6">
                <section className="rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-white/10 dark:bg-white/[0.03]">
                    <div className="flex items-start justify-between">
                        <div>
                            <h3 className="font-semibold text-slate-900 dark:text-white">Daily Planner</h3>
                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{plannerDate}</p>
                        </div>
                        <button onClick={() => goNav('calendar')} className="text-violet-500 hover:text-violet-700" title="Open calendar">
                            <CalendarDays size={17} />
                        </button>
                    </div>
                    <ul className="mt-4 space-y-3">
                        {PLANNER.map(p => (
                            <li key={p.time} className="flex gap-3">
                                <span className="w-14 shrink-0 pt-2 text-[10px] text-slate-500 dark:text-slate-400">{p.time}</span>
                                <div className={`flex-1 rounded-lg px-3 py-2.5 ${p.tone}`}>
                                    <p className="text-xs font-medium">{p.title}</p>
                                    <p className="mt-0.5 text-[10px] opacity-70">{p.sub}</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                    <button onClick={() => goNav('calendar')} className="mt-4 w-full rounded-lg border border-violet-200 bg-violet-50/60 py-2 text-xs font-medium text-violet-600 hover:bg-violet-100 dark:border-violet-500/40 dark:bg-violet-500/10 dark:text-violet-300">
                        View Calendar
                    </button>
                </section>

                <section className="rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-white/10 dark:bg-white/[0.03]">
                    <div className="mb-3 flex items-center justify-between">
                        <h3 className="font-semibold text-slate-900 dark:text-white">Achievements</h3>
                        <button onClick={() => goNav('progress')} className="text-xs font-medium text-violet-600 hover:underline dark:text-violet-300">View all</button>
                    </div>
                    <ul className="space-y-3">
                        {ACHIEVEMENTS.map(a => {
                            const Icon = a.icon
                            return (
                                <li key={a.title} className="flex items-center gap-3">
                                    <span className={`flex h-9 w-9 items-center justify-center rounded-full ${a.tile}`}>
                                        <Icon size={17} className={a.iconClass} />
                                    </span>
                                    <span>
                                        <span className="block text-xs font-medium text-slate-800 dark:text-slate-100">{a.title}</span>
                                        <span className="block text-[11px] text-slate-500 dark:text-slate-400">{a.sub}</span>
                                    </span>
                                </li>
                            )
                        })}
                    </ul>
                </section>

                <section className="relative overflow-hidden rounded-2xl border border-violet-100 bg-gradient-to-br from-violet-50 via-indigo-50 to-violet-100 p-5 dark:border-violet-500/20 dark:from-violet-500/10 dark:via-indigo-500/10 dark:to-violet-500/20">
                    <h3 className="font-semibold text-slate-900 dark:text-white">Meet Your AI Study Partner</h3>
                    <p className="mt-2 max-w-[150px] text-xs leading-relaxed text-slate-600 dark:text-slate-300">Always here to help you learn smarter and faster.</p>
                    <RobotMascot variant="tablet" className="pointer-events-none absolute -bottom-2 right-0 h-[150px] w-[130px]" />
                    <button
                        onClick={() => { goNav('home'); taskRef.current?.focus() }}
                        className="relative mt-12 rounded-lg bg-gradient-to-r from-indigo-500 to-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-violet-600/30 hover:brightness-110"
                    >
                        Explore AI Agent
                    </button>
                </section>
            </div>
        </div>
    )

    const comingSoon = activeNavItem && (
        <div className="flex min-h-[60vh] flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-white p-10 text-center dark:border-white/10 dark:bg-white/[0.03]">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-violet-500 dark:bg-violet-500/15">
                <activeNavItem.icon size={26} />
            </span>
            <h2 className="mt-4 text-xl font-semibold text-slate-900 dark:text-white">{activeNavItem.label}</h2>
            <p className="mt-2 max-w-sm text-sm text-slate-500 dark:text-slate-400">This section is coming soon. Meanwhile, you can give the agent any task from Home.</p>
            <button
                onClick={() => goNav('home')}
                className="mt-6 flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-500 to-violet-600 px-4 py-2 text-sm font-medium text-white hover:brightness-110"
            >
                <ArrowLeft size={15} /> Back to Home
            </button>
        </div>
    )

    const stats: { value: string; label: string; icon: Icon; iconClass: string }[] = [
        { value: String(chats.length), label: 'Tasks Completed', icon: Sparkles, iconClass: 'text-violet-500' },
        { value: '12.5 hrs', label: 'Study Time', icon: Clock, iconClass: 'text-indigo-500' },
        { value: '85%', label: 'Avg. Quiz Score', icon: Target, iconClass: 'text-blue-500' },
        { value: 'Top 15%', label: 'In Leaderboard', icon: Award, iconClass: 'text-emerald-500' },
    ]

    return (
        <div className="flex h-full w-full overflow-hidden bg-[#f6f6fb] font-sans dark:bg-[#0b0a16]">
            {/* desktop sidebar */}
            <div className="hidden lg:block">{sidebar}</div>
            {/* mobile sidebar */}
            {mobileNavOpen && (
                <div className="fixed inset-0 z-50 flex lg:hidden">
                    <div className="h-full">{sidebar}</div>
                    <button className="flex-1 bg-black/50" onClick={() => setMobileNavOpen(false)} aria-label="Close menu" />
                </div>
            )}

            <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex-1 overflow-y-auto">
                    <div className="mx-auto max-w-[1280px] px-4 pb-8 pt-4 sm:px-8">
                        {/* top bar */}
                        <div className="flex items-center gap-3">
                            <button onClick={() => setMobileNavOpen(true)} className="text-slate-600 lg:hidden dark:text-slate-300" title="Open menu">
                                <Menu size={20} />
                            </button>
                            <WorkspaceModeToggle
                                mode="agent"
                                onChange={m => { if (m === 'chat') onSwitchToChat() }}
                                className="shrink-0"
                            />
                            <div className="ml-auto flex w-full max-w-md items-center gap-3 rounded-full border border-slate-200 bg-white px-4 py-2 dark:border-white/10 dark:bg-white/5">
                                <Search size={16} className="text-slate-400" />
                                <input
                                    ref={searchRef}
                                    value={query}
                                    onChange={e => setQuery(e.target.value)}
                                    placeholder="Search anything..."
                                    className="min-w-0 flex-1 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400 dark:text-slate-100"
                                />
                                {query ? (
                                    <button onClick={() => setQuery('')} className="text-slate-400 hover:text-slate-600" title="Clear search"><X size={14} /></button>
                                ) : (
                                    <kbd className="hidden rounded-md border border-slate-200 px-1.5 py-0.5 text-[10px] text-slate-500 sm:block dark:border-white/10">Ctrl K</kbd>
                                )}
                            </div>
                            <button className="relative text-slate-500 hover:text-slate-800 dark:text-slate-300" title="Notifications">
                                <Bell size={19} />
                                <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-rose-500" />
                            </button>
                            <button
                                onClick={onOpenSettings}
                                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-xs font-semibold text-white"
                                title="Profile"
                            >
                                {initials(user?.name)}
                            </button>
                        </div>

                        {/* greeting */}
                        <div className="mb-5 mt-4">
                            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px] dark:text-white">
                                {now ? greeting(now) : 'Hello'}, {firstName}! <span className="inline-block">👋</span>
                            </h1>
                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Ready to learn, create, and achieve more today?</p>
                        </div>

                        {activeNav === 'home' ? home : comingSoon}
                    </div>
                </div>

                {/* bottom stats bar */}
                <div className="hidden border-t border-slate-200/80 bg-white px-8 py-3 md:block dark:border-white/10 dark:bg-[#0f0d1d]">
                    <div className="mx-auto flex max-w-[1280px] items-center">
                        {stats.map(s => {
                            const Icon = s.icon
                            return (
                                <div key={s.label} className="flex flex-1 items-center justify-center gap-3 border-r border-slate-200/80 dark:border-white/10">
                                    <Icon size={18} className={s.iconClass} />
                                    <div>
                                        <p className="text-base font-semibold leading-tight text-slate-900 dark:text-white">{s.value}</p>
                                        <p className="text-[11px] text-slate-500 dark:text-slate-400">{s.label}</p>
                                    </div>
                                </div>
                            )
                        })}
                        <div className="hidden flex-[1.3] px-6 text-right xl:block">
                            <p className="text-xs italic text-slate-600 dark:text-slate-300">&ldquo;The expert in anything was once a beginner.&rdquo;</p>
                            <p className="mt-0.5 text-[11px] text-slate-500">– Helen Hayes</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Sparkles, Search, Bell, Mic, Send, Menu, X } from 'lucide-react'
import { WorkspaceModeToggle } from './WorkspaceModeToggle'
import { workspaceFor } from '@/lib/agent-tools/workspaces'
import { AgentSidebar, initials } from './AgentSidebar'
import { AgentHome } from './AgentHome'
import { ProfessionArt } from './ProfessionArt'
import { useAgentStats } from './useAgentStats'

export type AgentChat = { _id: string; name: string; createdAt?: string; updatedAt?: string }

type Props = {
    user: { id?: string; name?: string; email?: string; profession?: string; specialization?: string } | null
    chats: AgentChat[]
    onSubmitTask: (task: string) => void
    onSwitchToChat: () => void
    onOpenChat: (chat: AgentChat) => void
    onOpenSettings: (tab: string) => void
}

function greeting(d: Date) {
    const h = d.getHours()
    if (h < 12) return 'Good morning'
    if (h < 17) return 'Good afternoon'
    return 'Good evening'
}

/** Agent Mode home for every profession: sidebar with the user's agents, and their own usage dashboard. */
export function AgentDashboard({ user, chats, onSubmitTask, onSwitchToChat, onOpenChat, onOpenSettings }: Props) {
    const [mobileNavOpen, setMobileNavOpen] = useState(false)
    const [task, setTask] = useState('')
    const [query, setQuery] = useState('')
    const [listening, setListening] = useState(false)
    const [now, setNow] = useState<Date | null>(null)
    const { stats, error, reload } = useAgentStats(user)
    const workspace = workspaceFor(user)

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

    const closeMobileNav = useCallback(() => setMobileNavOpen(false), [])

    if (!workspace) return null

    return (
        <div className="flex h-full w-full overflow-hidden bg-[#f6f6fb] font-sans dark:bg-[#0b0a16]">
            <AgentSidebar
                user={user}
                active="home"
                stats={stats}
                mobileOpen={mobileNavOpen}
                onCloseMobile={closeMobileNav}
                onOpenSettings={onOpenSettings}
                onSwitchToChat={onSwitchToChat}
            />

            <div className="min-w-0 flex-1 overflow-y-auto">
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
                            <div className="ml-auto flex w-full min-w-0 max-w-md items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 dark:border-white/10 dark:bg-white/5">
                                <Search size={16} className="text-slate-400" />
                                <input
                                    ref={searchRef}
                                    value={query}
                                    onChange={e => setQuery(e.target.value)}
                                    placeholder="Search agents, work and chats..."
                                    className="min-w-0 flex-1 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400 dark:text-slate-100"
                                />
                                {query ? (
                                    <button onClick={() => setQuery('')} className="text-slate-400 hover:text-slate-600" title="Clear search"><X size={14} /></button>
                                ) : (
                                    <kbd className="hidden rounded-md border border-slate-200 px-1.5 py-0.5 text-[10px] text-slate-500 sm:block dark:border-white/10">Ctrl K</kbd>
                                )}
                            </div>
                            <button className="relative hidden shrink-0 text-slate-500 hover:text-slate-800 sm:block dark:text-slate-300" title="Notifications">
                                <Bell size={19} />
                                <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-rose-500" />
                            </button>
                            <button
                                onClick={() => onOpenSettings('profile')}
                                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-xs font-semibold text-white"
                                title="Profile"
                            >
                                {initials(user?.name)}
                            </button>
                        </div>

                        {/* greeting */}
                        <div className="mb-5 mt-4 flex items-end justify-between gap-6">
                            <div className="min-w-0">
                            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px] dark:text-white">
                                {now ? greeting(now) : 'Hello'}, {firstName}! <span className="inline-block">👋</span>
                            </h1>
                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Here is how you have been using your AI agents.</p>
                            </div>
                            <ProfessionArt workspace={workspace.key} />
                        </div>

                        <form
                            onSubmit={e => { e.preventDefault(); submit() }}
                            className="mb-6 flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-sm dark:border-white/10 dark:bg-white/[0.04]"
                        >
                            <Sparkles size={18} className="shrink-0 text-violet-500" />
                            <input
                                ref={taskRef}
                                value={task}
                                onChange={e => setTask(e.target.value)}
                                placeholder="Give me a task to complete..."
                                aria-label="Task for the AI"
                                className="min-w-0 flex-1 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400 dark:text-slate-100"
                            />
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

                        <AgentHome workspace={workspace} stats={stats} error={error} onRetry={reload} chats={chats} query={query} onOpenChat={onOpenChat} onSwitchToChat={onSwitchToChat} />
                    </div>
            </div>
        </div>
    )
}

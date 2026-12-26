'use client'

import { useEffect, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { useTheme } from 'next-themes'
import { House, MessageCircle, ChevronDown, Settings, ArrowRight, PanelLeftClose, PanelLeft, Zap, X, Moon, Sun } from 'lucide-react'
import { LogoMark } from '@/components/brand/Logo'
import { AGENT_TOOLS, type AgentToolId } from '@/lib/agent-tools/config'
import { workspaceFor } from '@/lib/agent-tools/workspaces'
import { professionLabel } from '@/lib/professions'
import { AGENT_RESET } from './useAgentStats'
import { navFor, type NavIcon } from './agentNav'
import type { AgentStats } from '@/lib/agent-tools/stats'

export function initials(name?: string) {
    if (!name) return 'U'
    return name.trim().split(/\s+/).slice(0, 2).map(p => p[0]?.toUpperCase()).join('')
}

type Props = {
    user: { name?: string; profession?: string; specialization?: string } | null
    active: 'home' | AgentToolId
    stats: AgentStats | null
    mobileOpen: boolean
    onCloseMobile: () => void
    onOpenSettings: (tab: string) => void
    onSwitchToChat: () => void
}

const COLLAPSE_KEY = 'studentSidebarCollapsed'

/** Agent Mode sidebar: Home, one entry per agent of the user's profession, and chat. Shared by Home and every agent page. */
export function AgentSidebar({ user, active, stats, mobileOpen, onCloseMobile, onOpenSettings, onSwitchToChat }: Props) {
    const workspace = workspaceFor(user)
    const [collapsed, setCollapsed] = useState(false)
    const [mounted, setMounted] = useState(false)
    const { resolvedTheme, setTheme } = useTheme()
    const isDark = mounted && resolvedTheme === 'dark'

    useEffect(() => {
        setMounted(true)
        setCollapsed(localStorage.getItem(COLLAPSE_KEY) === '1')
    }, [])
    useEffect(() => {
        if (!mobileOpen) return
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onCloseMobile() }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [mobileOpen, onCloseMobile])

    const collapse = (v: boolean) => {
        setCollapsed(v)
        localStorage.setItem(COLLAPSE_KEY, v ? '1' : '0')
    }
    const hide = collapsed ? 'lg:hidden' : ''
    const centre = collapsed ? 'lg:justify-center lg:px-0' : ''

    const item = (id: 'home' | AgentToolId, href: string, label: string, title: string, Icon: NavIcon, trailing?: ReactNode) => (
        <Link
            key={id}
            href={href}
            onClick={() => {
                onCloseMobile()
                if (active === id && id !== 'home') window.dispatchEvent(new Event(AGENT_RESET))
            }}
            title={title}
            aria-current={active === id ? 'page' : undefined}
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-[14px] transition-colors ${centre}
                ${active === id
                    ? 'bg-gradient-to-r from-indigo-500 to-violet-500 font-medium text-white shadow-lg shadow-indigo-500/25'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'}`}
        >
            <Icon size={17} strokeWidth={1.8} className="shrink-0" />
            <span className={`min-w-0 flex-1 truncate text-left ${hide}`}>{label}</span>
            {trailing}
        </Link>
    )

    const sidebar = (
        <aside className={`flex h-full w-[256px] flex-col bg-gradient-to-b from-[#0d0b24] via-[#110d2c] to-[#0c0a1f] text-slate-300 transition-[width] duration-300 ${collapsed ? 'lg:w-[76px]' : 'lg:w-[256px]'}`}>
            {/* logo */}
            <div className={`flex items-center px-5 pb-4 pt-5 ${collapsed ? 'lg:justify-center lg:px-0' : 'justify-between'}`}>
                <span className="flex items-center gap-2.5">
                    <LogoMark size={34} className="shadow-[0_6px_18px_-4px_rgba(34,211,238,0.45)]" />
                    <span className={`text-[22px] font-bold tracking-tight text-white ${hide}`}>
                        Indus<span className="bg-gradient-to-r from-cyan-400 via-sky-400 to-blue-500 bg-clip-text text-transparent">AI</span>
                    </span>
                </span>
                <button onClick={() => collapse(true)} className={`hidden h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:bg-white/5 hover:text-white lg:flex ${hide}`} title="Collapse sidebar">
                    <PanelLeftClose size={16} />
                </button>
                <button onClick={onCloseMobile} className="text-slate-400 hover:text-white lg:hidden" title="Close menu"><X size={18} /></button>
            </div>
            {collapsed && (
                <button onClick={() => collapse(false)} className="mx-auto mb-2 hidden h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:bg-white/5 hover:text-white lg:flex" title="Expand sidebar">
                    <PanelLeft size={16} />
                </button>
            )}

            {/* profile */}
            <button onClick={() => onOpenSettings('profile')} className={`mx-3 mb-3 flex items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-white/5 ${collapsed ? 'lg:justify-center' : ''}`}>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-xs font-semibold text-white">{initials(user?.name)}</span>
                <span className={`min-w-0 flex-1 ${hide}`}>
                    <span className="block truncate text-sm font-semibold text-white">{user?.name || 'Your profile'}</span>
                    <span className="block truncate text-xs text-slate-400">{professionLabel(user)}</span>
                </span>
                <ChevronDown size={14} className={`text-slate-400 ${hide}`} />
            </button>

            {/* nav */}
            <nav aria-label="AI agents" className="flex-1 space-y-0.5 overflow-y-auto px-3 [scrollbar-width:none]">
                {item('home', '/dashboard?mode=agent', 'Home', 'Home', House)}
                <p className={`px-3 pb-1 pt-4 text-[11px] font-semibold uppercase tracking-wider text-slate-500 ${hide}`}>AI Agents</p>
                {(workspace?.tools ?? []).map(id => {
                    const runs = stats?.byTool[id]?.runs || 0
                    const nav = navFor(id)
                    return item(id, `/dashboard/agents/${id}`, nav.label, AGENT_TOOLS[id].title, nav.icon, runs > 0 && (
                        <span title={`Used ${runs} time${runs === 1 ? '' : 's'}`} className={`rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${active === id ? 'bg-white/20 text-white' : 'bg-white/10 text-slate-300'} ${hide}`}>{runs}</span>
                    ))
                })}

                <div className="my-3 border-t border-white/10" />
                <button onClick={onSwitchToChat} title="AI Chat" className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-[14px] text-slate-300 hover:bg-white/5 hover:text-white ${centre}`}>
                    <MessageCircle size={17} strokeWidth={1.8} className="shrink-0" />
                    <span className={hide}>AI Chat</span>
                </button>
            </nav>

            {/* upgrade card: skipped on short screens so the agents stay visible */}
            <div className={`mx-3 mt-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3.5 [@media(max-height:760px)]:hidden ${hide}`}>
                <div className="flex items-start justify-between gap-2">
                    <div>
                        <p className="text-sm font-semibold text-white">Unlock More Power</p>
                        <p className="mt-0.5 text-xs leading-relaxed text-slate-400">Advanced AI tools and larger limits.</p>
                    </div>
                    <Zap size={22} className="shrink-0 fill-violet-400/60 text-violet-300" />
                </div>
                <button onClick={() => onOpenSettings('upgrade')} className="mt-2.5 w-full rounded-lg bg-gradient-to-r from-indigo-500 to-violet-600 py-2 text-xs font-semibold text-white shadow-lg shadow-violet-600/30 hover:brightness-110">Upgrade Now</button>
            </div>

            {/* footer */}
            <div className={`flex items-center gap-3 px-5 py-4 text-slate-400 ${collapsed ? 'lg:flex-col' : ''}`}>
                <button onClick={() => onOpenSettings('settings')} className="hover:text-white" title="Settings"><Settings size={17} /></button>
                <button onClick={() => setTheme(isDark ? 'light' : 'dark')} className="hover:text-white" title="Toggle theme">{isDark ? <Sun size={17} /> : <Moon size={17} />}</button>
                <button onClick={onSwitchToChat} className={`ml-auto hover:text-white ${collapsed ? 'lg:ml-0' : ''}`} title="Go to Chat"><ArrowRight size={17} /></button>
            </div>
        </aside>
    )

    return (
        <>
            <div className="hidden shrink-0 lg:block">{sidebar}</div>
            {mobileOpen && (
                <div className="fixed inset-0 z-50 flex lg:hidden">
                    <div className="h-full">{sidebar}</div>
                    <button className="flex-1 bg-black/50" onClick={onCloseMobile} aria-label="Close menu" />
                </div>
            )}
        </>
    )
}

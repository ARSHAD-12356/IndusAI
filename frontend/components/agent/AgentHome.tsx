'use client'

import type { ReactNode } from 'react'
import Link from 'next/link'
import { ArrowRight, Sparkles, Flame, Target, ListChecks, CalendarDays, MessageCircle, RefreshCw } from 'lucide-react'
import { AGENT_TOOLS, type AgentToolId } from '@/lib/agent-tools/config'
import type { Workspace } from '@/lib/agent-tools/workspaces'
import type { AgentStats } from '@/lib/agent-tools/stats'
import { navFor, type NavIcon } from './agentNav'
import type { AgentChat } from './AgentDashboard'

export function timeAgo(iso?: string | null) {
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

// dates are plain local days ("2026-12-26"), so format them without shifting the timezone
const day = (iso: string, o: Intl.DateTimeFormatOptions) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-IN', { ...o, timeZone: 'UTC' })
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`

const card = 'min-w-0 rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-white/10 dark:bg-white/[0.03]'

function Panel({ title, note, action, children }: { title: string; note?: string; action?: ReactNode; children: ReactNode }) {
    return (
        <section className={card}>
            <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                    <h2 className="font-semibold text-slate-900 dark:text-white">{title}</h2>
                    {note && <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{note}</p>}
                </div>
                {action}
            </div>
            {children}
        </section>
    )
}

const Nothing = ({ children }: { children: ReactNode }) => <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">{children}</p>
const linkCls = 'shrink-0 text-xs font-medium text-violet-600 hover:underline dark:text-violet-300'

/** Agent Mode Home: the user's own numbers. The agents themselves live in the sidebar. */
export function AgentHome({ workspace, stats, error, onRetry, chats, query, onOpenChat, onSwitchToChat }: {
    workspace: Workspace; stats: AgentStats | null; error: string; onRetry: () => void; chats: AgentChat[]; query: string
    onOpenChat: (c: AgentChat) => void; onSwitchToChat: () => void
}) {
    if (!stats) {
        if (error) {
            return (
                <div className={`${card} flex flex-col items-center gap-3 py-12 text-center`}>
                    <p className="text-sm text-slate-600 dark:text-slate-300">{error}</p>
                    <button onClick={onRetry} className="flex items-center gap-1.5 rounded-lg bg-violet-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-violet-700"><RefreshCw size={14} /> Try again</button>
                </div>
            )
        }
        return (
            <div role="status" aria-label="Loading your activity" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {[0, 1, 2, 3].map(i => <div key={i} className="h-[104px] animate-pulse rounded-2xl bg-slate-200/60 dark:bg-white/5" />)}
                <div className="col-span-2 h-80 animate-pulse rounded-2xl bg-slate-200/60 lg:col-span-4 dark:bg-white/5" />
            </div>
        )
    }

    const q = query.trim().toLowerCase()
    const hit = (s: string) => !q || s.toLowerCase().includes(q)
    const isStudent = workspace.key === 'student'
    const usage = (id: AgentToolId) => stats.byTool[id] ?? { runs: 0, lastUsed: null }
    const used = workspace.tools.filter(id => usage(id).runs > 0).length
    const maxRuns = Math.max(1, ...workspace.tools.map(id => usage(id).runs))
    const favourite = workspace.tools.reduce((a, b) => (usage(b).runs > usage(a).runs ? b : a))
    const scheduler = workspace.tools.find(id => AGENT_TOOLS[id].engine === 'schedule')
    const agents = workspace.tools
        .filter(id => hit(`${navFor(id).label} ${AGENT_TOOLS[id].title} ${AGENT_TOOLS[id].desc}`))
        .sort((a, b) => usage(b).runs - usage(a).runs)
    const recent = stats.recent.filter(r => hit(`${r.title} ${navFor(r.tool).label}`)).slice(0, 5)
    const recentChats = chats.filter(c => hit(c.name)).slice(0, 5)
    const peak = Math.max(1, ...stats.activity.map(d => d.runs))
    const activeDays = stats.activity.filter(d => d.runs > 0).length

    const tiles: { label: string; value: string; note: string; icon: NavIcon; iconClass: string }[] = [
        { label: 'Agent runs', value: String(stats.totalRuns), note: `${stats.runsThisWeek} in the last 7 days`, icon: Sparkles, iconClass: 'text-violet-500' },
        { label: 'Day streak', value: String(stats.streak), note: stats.streak ? 'Days in a row with a run' : 'Run an agent today to start', icon: Flame, iconClass: 'text-orange-500' },
        isStudent
            ? { label: 'Average quiz score', value: stats.quizzes.average === null ? '–' : `${stats.quizzes.average}%`, note: stats.quizzes.taken ? plural(stats.quizzes.taken, 'test') + ' submitted' : 'No tests submitted yet', icon: Target, iconClass: 'text-blue-500' }
            : { label: 'Agents used', value: `${used}/${workspace.tools.length}`, note: used ? `Most used: ${navFor(favourite).label}` : 'Pick one from the sidebar', icon: Target, iconClass: 'text-blue-500' },
        { label: isStudent ? 'Study tasks done' : 'Action items done', value: stats.tasks.total ? `${stats.tasks.done}/${stats.tasks.total}` : '–', note: stats.tasks.total ? isStudent ? 'From your plans and schedules' : 'From your results and schedules' : 'Run an agent to get tasks', icon: ListChecks, iconClass: 'text-emerald-500' },
    ]

    return (
        <div className="space-y-6">
            {/* headline numbers */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                {tiles.map(t => (
                    <div key={t.label} className={`${card} !p-4`}>
                        <p className="flex items-center gap-2 text-[13px] text-slate-500 dark:text-slate-400"><t.icon size={15} className={`shrink-0 ${t.iconClass}`} />{t.label}</p>
                        <p className="mt-2 text-[28px] font-bold leading-none text-slate-900 dark:text-white">{t.value}</p>
                        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{t.note}</p>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.25fr_1fr]">
                {/* usage per agent */}
                <Panel title="Your agent usage" note={`${used} of ${workspace.tools.length} agents used. Select one to open it.`}>
                    {agents.length === 0 ? <Nothing>No agent matches “{query}”.</Nothing> : (
                        <ul className="space-y-1">
                            {agents.map(id => {
                                const { runs, lastUsed } = usage(id)
                                const nav = navFor(id)
                                return (
                                    <li key={id}>
                                        <Link href={`/dashboard/agents/${id}`} title={AGENT_TOOLS[id].title} className="group flex items-center gap-3 rounded-xl px-2 py-2 transition hover:bg-slate-50 dark:hover:bg-white/[0.04]">
                                            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${nav.tile}`}><nav.icon size={17} className={nav.iconClass} /></span>
                                            <span className="min-w-0 flex-1">
                                                <span className="flex items-baseline justify-between gap-3 text-[13.5px]">
                                                    <span className="truncate font-medium text-slate-800 dark:text-slate-100">{nav.label}</span>
                                                    <span className="shrink-0 text-xs text-slate-500 dark:text-slate-400">
                                                        {runs ? <><span className="font-semibold text-slate-800 dark:text-slate-100">{plural(runs, 'run')}</span> · {timeAgo(lastUsed)}</> : 'Not used yet'}
                                                    </span>
                                                </span>
                                                <span className="mt-1.5 block h-2 overflow-hidden rounded-r bg-slate-100 dark:bg-white/[0.06]">
                                                    <span className="block h-full rounded-r bg-violet-600 dark:bg-violet-500" style={{ width: `${(runs / maxRuns) * 100}%` }} />
                                                </span>
                                            </span>
                                            <ArrowRight size={15} className="shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-violet-500 dark:text-slate-600" />
                                        </Link>
                                    </li>
                                )
                            })}
                        </ul>
                    )}
                </Panel>

                {/* activity + what's next */}
                <div className="grid min-w-0 grid-cols-1 content-start gap-6 md:grid-cols-2 xl:grid-cols-1">
                    <Panel title="Runs per day" note={`Last 14 days · active on ${plural(activeDays, 'day')}`}>
                        <div className="flex h-32 items-end gap-0.5 border-b border-slate-200 dark:border-white/10" aria-hidden>
                            {stats.activity.map((d, i) => (
                                <div key={d.date} className="group relative flex h-full flex-1 items-end justify-center">
                                    <div className={`w-full max-w-[22px] rounded-t bg-violet-600 transition group-hover:brightness-125 dark:bg-violet-500 ${d.runs ? 'min-h-1' : ''}`} style={{ height: `${(d.runs / peak) * 100}%` }} />
                                    <span className={`pointer-events-none absolute bottom-full z-10 mb-1 hidden whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs text-white shadow-lg group-hover:block dark:bg-slate-700 ${i < 3 ? 'left-0' : i > 10 ? 'right-0' : 'left-1/2 -translate-x-1/2'}`}>
                                        {day(d.date, { day: 'numeric', month: 'short' })}: <b>{plural(d.runs, 'run')}</b>
                                    </span>
                                </div>
                            ))}
                        </div>
                        <div className="mt-1.5 flex justify-between text-[11px] text-slate-500 dark:text-slate-400" aria-hidden>
                            <span>{day(stats.activity[0].date, { day: 'numeric', month: 'short' })}</span><span>Today</span>
                        </div>
                        <table className="sr-only">
                            <caption>Agent runs per day, last 14 days</caption>
                            <tbody>{stats.activity.map(d => <tr key={d.date}><th scope="row">{d.date}</th><td>{d.runs}</td></tr>)}</tbody>
                        </table>
                    </Panel>

                    <Panel title="Up next" note="From your latest schedule" action={stats.upNext && <Link href={`/dashboard/agents/${stats.upNext.tool}?run=${stats.upNext.runId}`} className={linkCls}>Open schedule</Link>}>
                        {stats.upNext ? (
                            <ul className="space-y-2.5">
                                {stats.upNext.blocks.map(b => (
                                    <li key={b.id} className="flex items-start gap-3 text-[13.5px]">
                                        <CalendarDays size={15} className="mt-0.5 shrink-0 text-green-600" />
                                        <span className="min-w-0 flex-1">
                                            <span className="block truncate font-medium text-slate-800 dark:text-slate-100">{b.title}</span>
                                            <span className="block truncate text-xs text-slate-500 dark:text-slate-400">{b.step}</span>
                                        </span>
                                        <span className="shrink-0 text-right text-xs text-slate-500 dark:text-slate-400">{day(b.date, { day: 'numeric', month: 'short' })}<br />{b.hours}h</span>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <Nothing>Nothing planned yet. {scheduler && <Link href={`/dashboard/agents/${scheduler}`} className="font-medium text-violet-600 hover:underline dark:text-violet-300">Make a schedule</Link>}</Nothing>
                        )}
                    </Panel>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <Panel title="Recent agent work">
                    {recent.length === 0 ? <Nothing>{q ? `Nothing matches “${query}”.` : 'Pick an agent from the sidebar. Your results will be saved here.'}</Nothing> : (
                        <ul className="divide-y divide-slate-100 dark:divide-white/5">
                            {recent.map(r => {
                                const nav = navFor(r.tool)
                                return (
                                    <li key={r._id}>
                                        <Link href={`/dashboard/agents/${r.tool}?run=${r._id}`} className="flex items-center gap-3 py-2.5 hover:opacity-80">
                                            <nav.icon size={16} className={`shrink-0 ${nav.iconClass}`} />
                                            <span className="min-w-0 flex-1">
                                                <span className="block truncate text-[13.5px] font-medium text-slate-800 dark:text-slate-100">{r.title || 'Untitled'}</span>
                                                <span className="block text-xs text-slate-500 dark:text-slate-400">{nav.label}</span>
                                            </span>
                                            <span className="shrink-0 text-xs text-slate-500 dark:text-slate-400">{timeAgo(r.createdAt)}</span>
                                        </Link>
                                    </li>
                                )
                            })}
                        </ul>
                    )}
                </Panel>
                <Panel title="Recent chats" note={plural(chats.length, 'saved chat')} action={<button onClick={onSwitchToChat} className={linkCls}>Open chat</button>}>
                    {recentChats.length === 0 ? <Nothing>{q ? `Nothing matches “${query}”.` : 'No chats yet.'}</Nothing> : (
                        <ul className="divide-y divide-slate-100 dark:divide-white/5">
                            {recentChats.map(c => (
                                <li key={c._id}>
                                    <button onClick={() => onOpenChat(c)} className="flex w-full items-center gap-3 py-3 text-left hover:opacity-80">
                                        <MessageCircle size={16} className="shrink-0 text-indigo-500" />
                                        <span className="min-w-0 flex-1 truncate text-[13.5px] text-slate-800 dark:text-slate-100">{c.name}</span>
                                        <span className="shrink-0 text-xs text-slate-500 dark:text-slate-400">{timeAgo(c.updatedAt || c.createdAt)}</span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </Panel>
            </div>
        </div>
    )
}

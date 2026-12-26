'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { useTheme } from 'next-themes'
import {
    Sparkles, Loader2, History, Trash2, Upload, Plus, X, Moon, Sun, Wand2, RotateCcw,
    CheckCircle2, AlertCircle, PanelLeftOpen, Menu, FileText, RefreshCw, Eye, EyeOff,
} from 'lucide-react'
import { AGENT_TOOLS, visibleFields, type AgentToolId, type Field, type DeadlineInput } from '@/lib/agent-tools/config'
import { fillWords, workspaceFor, type WorkspaceUser } from '@/lib/agent-tools/workspaces'
import { AGENT_RESET, RUNS_CHANGED } from '@/components/agent/useAgentStats'
import { useOpenAgentMenu } from './AgentToolsShell'
import { RESULT_VIEWS } from './results'

type Run = { _id: string | null; tool: AgentToolId; title: string; input: Record<string, any>; output: any; state: Record<string, any>; createdAt: string; unsaved?: boolean }
type RunSummary = { _id: string; title: string; createdAt: string }

const todayIso = () => new Date().toISOString().slice(0, 10)
const plusDays = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10) }

function defaults(tool: AgentToolId): Record<string, any> {
    const v: Record<string, any> = {}
    for (const f of AGENT_TOOLS[tool].fields) {
        if (f.type === 'number' || f.type === 'select' || f.type === 'segmented') v[f.name] = f.default
        else if (f.type === 'date') v[f.name] = todayIso()
        else if (f.type === 'deadlines') v[f.name] = [{ title: '', date: plusDays(7), hours: 6, priority: 'medium' }]
        else v[f.name] = ''
    }
    return v
}

function example(tool: AgentToolId, current: Record<string, any>, user: WorkspaceUser) {
    const { example: common, exampleFor: by, exampleDeadlines } = AGENT_TOOLS[tool]
    // keep the chosen type and show an example that suits it
    const base: Record<string, any> = by
        ? { ...defaults(tool), ...(by.values[current[by.field]] ?? common), [by.field]: current[by.field] }
        : { ...defaults(tool), ...common }
    if (exampleDeadlines) {
        base.startDate = todayIso()
        base.deadlines = exampleDeadlines.map(({ inDays, ...d }) => ({ ...d, date: plusDays(inDays) }))
    }
    for (const k in base) if (typeof base[k] === 'string') base[k] = fillWords(base[k], user)
    return base
}

export function AgentWorkspace({ tool }: { tool: AgentToolId }) {
    const cfg = AGENT_TOOLS[tool]
    const router = useRouter()
    const openMenu = useOpenAgentMenu()
    const { resolvedTheme, setTheme } = useTheme()
    const [mounted, setMounted] = useState(false)
    const [user, setUser] = useState<{ id: string; name?: string; profession?: string; specialization?: string } | null>(null)
    const [values, setValues] = useState<Record<string, any>>(() => defaults(tool))
    const [status, setStatus] = useState<'idle' | 'running' | 'error' | 'done'>('idle')
    const [error, setError] = useState('')
    const [run, setRun] = useState<Run | null>(null)
    const [history, setHistory] = useState<RunSummary[]>([])
    const [opening, setOpening] = useState(false) // loading a saved run, not running the agent
    const [step, setStep] = useState(0)
    const [elapsed, setElapsed] = useState(0)
    const [formOpen, setFormOpen] = useState(true)
    const [uploading, setUploading] = useState<string | null>(null)
    const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
    const pending = useRef<Record<string, any>>({})

    useEffect(() => {
        setMounted(true)
        try {
            const u = JSON.parse(localStorage.getItem('currentUser') || 'null')
            if (!u?.id) { router.replace('/login'); return }
            setUser(u)
        } catch { router.replace('/login') }
    }, [router])

    const loadHistory = useCallback(async (uid: string) => {
        try {
            const r = await fetch(`/api/agent-tools/runs?userId=${encodeURIComponent(uid)}&tool=${tool}`)
            const j = await r.json()
            if (r.ok) setHistory(j.runs || [])
        } catch { /* history is optional */ }
    }, [tool])

    const openRun = useCallback(async (id: string, uid: string) => {
        setRun(null); setOpening(true); setStatus('running'); setError('')
        try {
            const r = await fetch(`/api/agent-tools/runs/${id}?userId=${encodeURIComponent(uid)}`)
            const j = await r.json()
            if (!r.ok) throw new Error(j.error || 'Could not open this run')
            setRun({ ...j.run, state: j.run.state || {} })
            setValues({ ...defaults(tool), ...j.run.input })
            setStatus('done')
            setFormOpen(false)
            window.history.replaceState(null, '', `?run=${id}`)
        } catch (e) {
            setError((e as Error).message); setStatus('error')
        } finally {
            setOpening(false)
        }
    }, [tool])

    useEffect(() => {
        if (!user) return
        loadHistory(user.id)
        const id = new URLSearchParams(window.location.search).get('run')
        if (id) openRun(id, user.id)
    }, [user, loadHistory, openRun])

    // progress animation while the agent works
    useEffect(() => {
        if (status !== 'running' || run) return
        setStep(0); setElapsed(0)
        const t0 = Date.now()
        const t = setInterval(() => {
            const s = Math.floor((Date.now() - t0) / 1000)
            setElapsed(s)
            setStep(Math.min(cfg.steps.length - 1, Math.floor(s / 9)))
        }, 500)
        return () => clearInterval(t)
    }, [status, run, cfg.steps.length])

    const newRun = useCallback(() => {
        setRun(null); setStatus('idle'); setError(''); setFormOpen(true); setValues(defaults(tool))
        window.history.replaceState(null, '', window.location.pathname)
    }, [tool])

    useEffect(() => {
        const onReset = () => { if (status !== 'running') newRun() } // never drop a run in progress
        window.addEventListener(AGENT_RESET, onReset)
        return () => window.removeEventListener(AGENT_RESET, onReset)
    }, [status, newRun])

    const validate = () => {
        for (const f of visibleFields(tool, values)) {
            if (f.type === 'deadlines') {
                const ok = (values[f.name] as DeadlineInput[]).some(d => d.title.trim() && d.date)
                if (!ok) return 'Add at least one deadline with a title and date.'
            } else if ('required' in f && f.required && !String(values[f.name] ?? '').trim()) {
                return f.type === 'file' ? `Please upload your ${f.label.toLowerCase()} file.` : `Please fill in "${f.label}".`
            }
        }
        if (cfg.engine === 'code' && values.mode === 'debug' && !String(values.code || '').trim()) return 'Paste the code you want debugged.'
        if (tool === 'research' && values.type === 'assignment' && !String(values.assignmentFile || '').trim() && !String(values.questions || '').trim()) return 'Upload your assignment file or type its questions.'
        return ''
    }

    const execute = async (inputOverride?: Record<string, any>) => {
        if (!user) return
        const all = inputOverride ?? values
        // answers typed for another type stay in the form but are not sent
        const input: Record<string, any> = {}
        for (const f of visibleFields(tool, all)) {
            input[f.name] = all[f.name]
            if (all[`${f.name}__file`]) input[`${f.name}__file`] = all[`${f.name}__file`]
        }
        const msg = inputOverride ? '' : validate()
        if (msg) { setError(msg); setStatus('error'); return }
        setRun(null); setStatus('running'); setError('')
        window.history.replaceState(null, '', window.location.pathname)
        try {
            const r = await fetch('/api/agent-tools/run', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: user.id, tool, input, profile: { profession: user.profession, specialization: user.specialization } }),
            })
            const j = await r.json().catch(() => ({}))
            if (!r.ok) throw new Error(j.error || 'The agent could not finish. Please try again.')
            setRun({ ...j.run, state: j.run.state || {} })
            setStatus('done')
            setFormOpen(false)
            if (j.run._id) {
                window.history.replaceState(null, '', `?run=${j.run._id}`)
                loadHistory(user.id)
                window.dispatchEvent(new Event(RUNS_CHANGED))
            }
        } catch (e) {
            setError((e as Error).message); setStatus('error')
        }
    }

    // progress (checked tasks, quiz answers…) is saved to the run, debounced
    const update = useCallback((patch: Record<string, any>) => {
        setRun(r => (r ? { ...r, state: { ...r.state, ...patch } } : r))
        if (!run?._id || !user) return
        pending.current = { ...pending.current, ...patch }
        if (saveTimer.current) clearTimeout(saveTimer.current)
        const id = run._id
        saveTimer.current = setTimeout(() => {
            const state = pending.current
            pending.current = {}
            fetch(`/api/agent-tools/runs/${id}?userId=${encodeURIComponent(user.id)}`, {
                method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ state }),
            }).catch(() => {})
        }, 600)
    }, [run?._id, user])

    const rerun = (patch: Record<string, any>) => {
        const next = { ...values, ...patch }
        setValues(next)
        execute(next)
    }

    const remove = async (id: string) => {
        if (!user || !window.confirm('Delete this run from your history?')) return
        await fetch(`/api/agent-tools/runs/${id}?userId=${encodeURIComponent(user.id)}`, { method: 'DELETE' })
        setHistory(h => h.filter(x => x._id !== id))
        window.dispatchEvent(new Event(RUNS_CHANGED))
        if (run?._id === id) { setRun(null); setStatus('idle'); setFormOpen(true); window.history.replaceState(null, '', window.location.pathname) }
    }

    const upload = async (field: string, file: File) => {
        setUploading(field)
        try {
            const fd = new FormData()
            fd.append('file', file)
            const r = await fetch('/api/agent-tools/extract', { method: 'POST', body: fd })
            const j = await r.json()
            if (!r.ok) throw new Error(j.error || 'Could not read the file')
            const words = String(j.text || '').split(/\s+/).filter(Boolean).length
            if (words < 5) throw new Error(`Could not find readable text in "${file.name}". If it is a scanned PDF, upload a text PDF or .txt file.`)
            setValues(v => ({
                ...v,
                [field]: j.text,
                [`${field}__file`]: { name: file.name, words, truncated: !!j.truncated },
                ...(field === 'material' && !v.title ? { title: file.name.replace(/\.[^.]+$/, '') } : {}),
            }))
            setError('')
            if (status === 'error') setStatus('idle')
            if (j.truncated) setError(`Only the first 16,000 characters of "${file.name}" were used.`)
        } catch (e) {
            setError((e as Error).message); setStatus(s => (s === 'running' ? s : 'error'))
        } finally {
            setUploading(null)
        }
    }

    const View = RESULT_VIEWS[cfg.engine]
    const workspace = workspaceFor(user)
    const fmtDate = (d: string) => new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })

    return (
        <div className="min-h-full bg-[#f6f6fb] text-slate-900 dark:bg-[#0b0a17] dark:text-white">
            {/* top bar */}
            <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/80 backdrop-blur-xl dark:border-white/10 dark:bg-[#0b0a17]/80">
                <div className="mx-auto flex h-16 max-w-[1500px] items-center gap-3 px-4 sm:px-6">
                    <button onClick={openMenu} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden dark:text-slate-300 dark:hover:bg-white/5" title="Open menu" aria-label="Open menu"><Menu size={20} /></button>
                    <p className="hidden text-sm text-slate-500 lg:block dark:text-slate-400">AI Agents <span className="mx-1.5">/</span> <span className="font-medium text-slate-900 dark:text-white">{cfg.short}</span></p>
                    <select
                        value={tool}
                        onChange={e => router.push(`/dashboard/agents/${e.target.value}`)}
                        className="min-w-0 max-w-[60vw] truncate lg:hidden rounded-lg border border-slate-200 bg-transparent px-2.5 py-1.5 text-sm font-medium dark:border-white/10 dark:bg-[#0b0a17]"
                        aria-label="Switch agent"
                    >
                        {(workspace?.tools ?? [tool]).map(id => <option key={id} value={id}>{AGENT_TOOLS[id].title}</option>)}
                    </select>
                    <div className="ml-auto">
                        {mounted && (
                            <button onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')} className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5" aria-label="Toggle theme">
                                {resolvedTheme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
                            </button>
                        )}
                    </div>
                </div>
            </header>

            <div className="mx-auto max-w-[1500px] px-4 py-6 sm:px-6">
                {/* hero */}
                <div className={`relative mb-6 overflow-hidden rounded-3xl bg-gradient-to-br ${cfg.accent} p-6 text-white shadow-xl sm:p-8`}>
                    <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
                    <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-white/75"><Sparkles size={13} /> {workspace?.label} AI Agent</p>
                    <h1 className="mt-2 text-2xl font-bold sm:text-3xl">{cfg.title}</h1>
                    <p className="mt-2 max-w-2xl text-[15px] text-white/85">{cfg.desc}</p>
                    <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                        {cfg.steps.map((s, i) => (
                            <span key={s} className="flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 font-medium backdrop-blur">
                                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-white/25 text-[10px]">{i + 1}</span>{s}
                            </span>
                        ))}
                    </div>
                </div>

                <div className={`grid grid-cols-[minmax(0,1fr)] gap-6 ${formOpen ? 'xl:grid-cols-[380px_minmax(0,1fr)]' : ''}`}>
                    {/* left: form + history */}
                    {formOpen && (
                        <aside className="space-y-5">
                            <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.03]">
                                <div className="mb-4 flex items-center justify-between">
                                    <h2 className="font-semibold">Give the agent its goal</h2>
                                    <button onClick={() => { setValues(example(tool, values, user)); setError(''); if (status === 'error') setStatus('idle') }} className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-violet-600 hover:bg-violet-50 dark:text-violet-300 dark:hover:bg-violet-500/10">
                                        <Wand2 size={13} /> Try an example
                                    </button>
                                </div>
                                <form onSubmit={e => { e.preventDefault(); execute() }} className="grid grid-cols-2 gap-4">
                                    {visibleFields(tool, values).map(f => (
                                        <FieldInput
                                            key={f.name}
                                            field={'placeholder' in f && f.placeholder ? { ...f, placeholder: fillWords(f.placeholder, user) } : f}
                                            value={values[f.name]}
                                            uploading={uploading === f.name}
                                            onUpload={file => upload(f.name, file)}
                                            fileInfo={values[`${f.name}__file`]}
                                            onClearFile={() => setValues(s => ({ ...s, [f.name]: '', [`${f.name}__file`]: undefined }))}
                                            onChange={v => setValues(s => ({ ...s, [f.name]: v }))}
                                        />
                                    ))}
                                    <button
                                        type="submit"
                                        disabled={status === 'running' || !user}
                                        className={`col-span-2 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r ${cfg.accent} py-3 text-sm font-semibold text-white shadow-lg transition hover:brightness-110 disabled:opacity-60`}
                                    >
                                        {status === 'running' && !opening ? <><Loader2 size={16} className="animate-spin" /> Agent is working…</> : <><Sparkles size={16} /> {cfg.runLabel}</>}
                                    </button>
                                </form>
                            </section>

                            <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.03]">
                                <h2 className="mb-3 flex items-center gap-2 font-semibold"><History size={16} className="text-slate-400" /> Your history</h2>
                                {history.length === 0 ? <p className="text-sm text-slate-500 dark:text-slate-400">Runs you make here are saved automatically.</p> : (
                                    <ul className="max-h-72 space-y-1 overflow-y-auto">
                                        {history.map(h => (
                                            <li key={h._id} className="group flex items-center gap-1">
                                                <button onClick={() => user && openRun(h._id, user.id)} className={`min-w-0 flex-1 rounded-lg px-2.5 py-2 text-left ${run?._id === h._id ? 'bg-violet-50 dark:bg-violet-500/10' : 'hover:bg-slate-50 dark:hover:bg-white/5'}`}>
                                                    <span className="block truncate text-[13.5px] font-medium">{h.title || 'Untitled'}</span>
                                                    <span className="text-xs text-slate-400">{fmtDate(h.createdAt)}</span>
                                                </button>
                                                <button onClick={() => remove(h._id)} className="rounded-lg p-2 text-slate-400 opacity-0 hover:bg-rose-50 hover:text-rose-500 group-hover:opacity-100 dark:hover:bg-rose-500/10" aria-label="Delete run"><Trash2 size={14} /></button>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </section>
                        </aside>
                    )}

                    {/* right: status / result */}
                    <main className="min-w-0">
                        <AnimatePresence mode="wait">
                            {opening && (
                                <motion.p key="opening" role="status" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center justify-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-10 text-sm text-slate-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300">
                                    <Loader2 size={18} className="animate-spin text-violet-500" /> Opening your saved result…
                                </motion.p>
                            )}

                            {status === 'running' && !run && !opening && (
                                <motion.div key="running" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="rounded-2xl border border-slate-200/80 bg-white p-8 shadow-sm dark:border-white/10 dark:bg-white/[0.03]">
                                    <div className="mx-auto max-w-md">
                                        <div className="mb-6 flex items-center gap-3">
                                            <span className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${cfg.accent} text-white`}><Loader2 size={20} className="animate-spin" /></span>
                                            <div>
                                                <p className="font-semibold">The agent is working on it</p>
                                                <p className="text-sm text-slate-500 dark:text-slate-400">{elapsed}s · usually 20–90 seconds</p>
                                            </div>
                                        </div>
                                        <ol className="space-y-3">
                                            {cfg.steps.map((s, i) => (
                                                <li key={s} className="flex items-center gap-3">
                                                    {i < step ? <CheckCircle2 size={20} className="text-emerald-500" /> : i === step ? <Loader2 size={20} className="animate-spin text-violet-500" /> : <span className="h-5 w-5 rounded-full border-2 border-slate-200 dark:border-white/15" />}
                                                    <span className={`text-[14.5px] ${i <= step ? 'font-medium text-slate-900 dark:text-white' : 'text-slate-400'}`}>{s}</span>
                                                </li>
                                            ))}
                                        </ol>
                                    </div>
                                </motion.div>
                            )}

                            {status === 'error' && (
                                <motion.div key="error" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="rounded-2xl border border-rose-200 bg-rose-50 p-6 dark:border-rose-500/30 dark:bg-rose-500/10">
                                    <p className="flex items-start gap-2 text-[14.5px] text-rose-800 dark:text-rose-200"><AlertCircle size={18} className="mt-0.5 shrink-0" />{error}</p>
                                    <div className="mt-4 flex gap-2">
                                        <button onClick={() => execute()} className="flex items-center gap-1.5 rounded-lg bg-rose-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-rose-700"><RotateCcw size={14} /> Try again</button>
                                        {!formOpen && <button onClick={() => setFormOpen(true)} className="rounded-lg border border-rose-300 px-3.5 py-2 text-sm font-medium text-rose-700 dark:border-rose-500/40 dark:text-rose-200">Edit inputs</button>}
                                    </div>
                                </motion.div>
                            )}

                            {status === 'idle' && (
                                <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex min-h-[360px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 p-8 text-center dark:border-white/15">
                                    <span className={`mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${cfg.accent} text-white shadow-lg`}><Sparkles size={24} /></span>
                                    <p className="text-lg font-semibold">Your result will appear here</p>
                                    <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">Fill in the form, or press “Try an example”, then run the agent. Everything is saved to your history.</p>
                                </motion.div>
                            )}

                            {run && status === 'done' && (
                                <motion.div key={run._id || 'result'} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                                        <div className="min-w-0">
                                            <p className="truncate text-lg font-semibold">{run.title}</p>
                                            <p className="text-xs text-slate-500 dark:text-slate-400">{fmtDate(run.createdAt)}{run.unsaved && ' · not saved (database offline)'}</p>
                                        </div>
                                        <div className="flex gap-2">
                                            <button onClick={() => setFormOpen(o => !o)} className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-white dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5">
                                                <PanelLeftOpen size={15} />{formOpen ? 'Hide inputs' : 'Edit inputs'}
                                            </button>
                                            <button onClick={newRun} className={`flex items-center gap-1.5 rounded-lg bg-gradient-to-r ${cfg.accent} px-3 py-2 text-sm font-semibold text-white`}>
                                                <Plus size={15} /> New run
                                            </button>
                                        </div>
                                    </div>
                                    {cfg.notice && (
                                        <p className="mb-4 flex gap-2 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-[13.5px] text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
                                            <AlertCircle size={16} className="mt-0.5 shrink-0" />{cfg.notice}
                                        </p>
                                    )}
                                    <View output={run.output} input={run.input} state={run.state} update={update} rerun={rerun} />
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </main>
                </div>
            </div>
        </div>
    )
}

/* ─── form fields ─── */

const inputCls = 'w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-[14px] outline-none transition focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-500/10 dark:border-white/10 dark:bg-white/[0.04] dark:focus:bg-white/[0.06]'

type FileInfo = { name: string; words: number; truncated?: boolean; example?: boolean }

function FieldInput({ field: f, value, onChange, onUpload, uploading, fileInfo, onClearFile }: {
    field: Field; value: any; onChange: (v: any) => void; onUpload: (f: File) => void; uploading: boolean
    fileInfo?: FileInfo; onClearFile: () => void
}) {
    const fileRef = useRef<HTMLInputElement>(null)
    if (f.type === 'file') return <FileDrop field={f} value={value} info={fileInfo} uploading={uploading} onUpload={onUpload} onClear={onClearFile} />
    const span = 'half' in f && f.half ? 'col-span-2 sm:col-span-1 lg:col-span-1' : 'col-span-2'
    const label = <span className="mb-1.5 block text-[13px] font-medium text-slate-700 dark:text-slate-300">{f.label}</span>

    if (f.type === 'deadlines') {
        const list: DeadlineInput[] = value || []
        const set = (i: number, patch: Partial<DeadlineInput>) => onChange(list.map((d, k) => (k === i ? { ...d, ...patch } : d)))
        return (
            <div className="col-span-2">
                {label}
                <div className="space-y-2.5">
                    {list.map((d, i) => (
                        <div key={i} className="rounded-xl border border-slate-200 p-3 dark:border-white/10">
                            <div className="flex gap-2">
                                <input value={d.title} onChange={e => set(i, { title: e.target.value })} placeholder="e.g. Physics assignment" className={inputCls} />
                                {list.length > 1 && <button type="button" onClick={() => onChange(list.filter((_, k) => k !== i))} className="rounded-lg p-2 text-slate-400 hover:text-rose-500" aria-label="Remove deadline"><X size={16} /></button>}
                            </div>
                            <div className="mt-2 grid grid-cols-3 gap-2">
                                <input type="date" value={d.date} onChange={e => set(i, { date: e.target.value })} className={inputCls} aria-label="Due date" />
                                <input type="number" min={1} max={200} value={d.hours} onChange={e => set(i, { hours: Number(e.target.value) })} className={inputCls} aria-label="Hours of work" title="Hours of work needed" />
                                <select value={d.priority} onChange={e => set(i, { priority: e.target.value as DeadlineInput['priority'] })} className={inputCls} aria-label="Priority">
                                    <option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option>
                                </select>
                            </div>
                        </div>
                    ))}
                    <p className="text-xs text-slate-400">Due date · hours of work needed · priority</p>
                    {list.length < 15 && (
                        <button type="button" onClick={() => onChange([...list, { title: '', date: plusDays(7), hours: 4, priority: 'medium' }])} className="flex items-center gap-1.5 text-sm font-medium text-violet-600 dark:text-violet-300">
                            <Plus size={15} /> Add deadline
                        </button>
                    )}
                </div>
            </div>
        )
    }
    if (f.type === 'segmented') {
        return (
            <div className="col-span-2">
                {label}
                <div className="flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1 dark:bg-white/[0.06]">
                    {f.options.map(o => (
                        <button key={o.value} type="button" onClick={() => onChange(o.value)} className={`flex-1 rounded-lg px-3 py-2 text-[13px] font-medium transition ${value === o.value ? 'bg-white text-slate-900 shadow-sm dark:bg-white/10 dark:text-white' : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'}`}>{o.label}</button>
                    ))}
                </div>
            </div>
        )
    }
    if (f.type === 'select') {
        return (
            <label className={span}>{label}
                <select value={value} onChange={e => onChange(e.target.value)} className={inputCls}>{f.options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
            </label>
        )
    }
    if (f.type === 'textarea') {
        return (
            <div className="col-span-2">
                <div className="flex items-end justify-between">
                    {label}
                    {f.fileUpload && (
                        <>
                            <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading} className="mb-1.5 flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium text-violet-600 hover:bg-violet-50 disabled:opacity-60 dark:text-violet-300 dark:hover:bg-violet-500/10">
                                {uploading ? <Loader2 size={12} className="animate-spin" /> : <Upload size={12} />} Upload file
                            </button>
                            <input ref={fileRef} type="file" accept=".pdf,.docx,.txt,.md,.markdown,.py,.js,.ts,.tsx,.jsx,.java,.c,.cpp,.cs,.go,.html,.css,.json" className="hidden" onChange={e => { const file = e.target.files?.[0]; if (file) onUpload(file); e.target.value = '' }} />
                        </>
                    )}
                </div>
                <textarea value={value} onChange={e => onChange(e.target.value)} rows={f.rows ?? 4} placeholder={f.placeholder} className={`${inputCls} resize-y leading-relaxed`} />
            </div>
        )
    }
    if (f.type === 'number') {
        return <label className={span}>{label}<input type="number" step="any" min={f.min} max={f.max} value={value} onChange={e => onChange(e.target.value === '' ? '' : Number(e.target.value))} className={inputCls} /></label>
    }
    if (f.type === 'date') {
        return <label className={span}>{label}<input type="date" value={value} onChange={e => onChange(e.target.value)} className={inputCls} /></label>
    }
    return <label className={span}>{label}<input value={value} onChange={e => onChange(e.target.value)} placeholder={f.placeholder} className={inputCls} /></label>
}

/** Upload-only input: drop or pick a file, then show that it was uploaded and read. */
function FileDrop({ field, value, info, uploading, onUpload, onClear }: {
    field: Extract<Field, { type: 'file' }>; value: string; info?: FileInfo; uploading: boolean
    onUpload: (f: File) => void; onClear: () => void
}) {
    const ref = useRef<HTMLInputElement>(null)
    const [over, setOver] = useState(false)
    const [preview, setPreview] = useState(false)
    const has = !!String(value || '').trim()
    const pick = () => ref.current?.click()
    const input = (
        <input ref={ref} type="file" accept={field.accept} className="hidden"
            onChange={e => { const file = e.target.files?.[0]; if (file) onUpload(file); e.target.value = '' }} />
    )

    return (
        <div className="col-span-2">
            <span className="mb-1.5 block text-[13px] font-medium text-slate-700 dark:text-slate-300">{field.label}{field.required && <span className="text-rose-500"> *</span>}</span>
            {input}
            {uploading ? (
                <div className="flex items-center gap-3 rounded-xl border border-violet-300/70 bg-violet-50/70 px-4 py-4 dark:border-violet-400/30 dark:bg-violet-500/10">
                    <Loader2 size={20} className="shrink-0 animate-spin text-violet-600 dark:text-violet-300" />
                    <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-800 dark:text-white">Uploading and reading your file…</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">This takes a few seconds</p>
                    </div>
                </div>
            ) : has ? (
                <div className="rounded-xl border border-emerald-300/70 bg-emerald-50/70 dark:border-emerald-400/25 dark:bg-emerald-500/[0.08]">
                    <div className="flex items-center gap-3 px-3.5 py-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-emerald-600 shadow-sm dark:bg-white/10 dark:text-emerald-300"><FileText size={19} /></span>
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-slate-800 dark:text-white" title={info?.name}>{info?.name || 'Uploaded file'}</p>
                            <p className="flex flex-wrap items-center gap-x-1.5 text-xs text-emerald-700 dark:text-emerald-300">
                                <CheckCircle2 size={12} className="shrink-0" /> {info?.example ? 'Example loaded' : 'Uploaded'}
                                <span className="text-slate-400">·</span>
                                <span className="text-slate-500 dark:text-slate-400">{(info?.words ?? String(value).split(/\s+/).filter(Boolean).length).toLocaleString('en-IN')} words read{info?.truncated ? ' (first part)' : ''}</span>
                            </p>
                        </div>
                        <button type="button" onClick={onClear} title="Remove file" aria-label="Remove file" className="shrink-0 rounded-lg p-1.5 text-slate-400 hover:bg-white hover:text-rose-500 dark:hover:bg-white/10"><X size={16} /></button>
                    </div>
                    <div className="flex items-center gap-1 border-t border-emerald-200/70 px-2 py-1.5 dark:border-white/10">
                        <button type="button" onClick={() => setPreview(p => !p)} className="flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-600 hover:bg-white dark:text-slate-300 dark:hover:bg-white/10">
                            {preview ? <EyeOff size={13} /> : <Eye size={13} />} {preview ? 'Hide preview' : 'Preview text'}
                        </button>
                        <button type="button" onClick={pick} className="flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-600 hover:bg-white dark:text-slate-300 dark:hover:bg-white/10">
                            <RefreshCw size={12} /> Replace file
                        </button>
                    </div>
                    {preview && (
                        <pre className="max-h-48 overflow-auto whitespace-pre-wrap break-words border-t border-emerald-200/70 px-3.5 py-3 font-sans text-xs leading-relaxed text-slate-600 dark:border-white/10 dark:text-slate-300">{String(value).slice(0, 3000)}{String(value).length > 3000 ? '…' : ''}</pre>
                    )}
                </div>
            ) : (
                <button
                    type="button"
                    onClick={pick}
                    onDragOver={e => { e.preventDefault(); setOver(true) }}
                    onDragLeave={() => setOver(false)}
                    onDrop={e => { e.preventDefault(); setOver(false); const file = e.dataTransfer.files?.[0]; if (file) onUpload(file) }}
                    className={`group flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-7 text-center transition-colors ${over
                        ? 'border-violet-500 bg-violet-50 dark:bg-violet-500/10'
                        : 'border-slate-300 hover:border-violet-400 hover:bg-violet-50/50 dark:border-white/15 dark:hover:border-violet-400/60 dark:hover:bg-violet-500/[0.06]'}`}
                >
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-violet-100 text-violet-600 transition-transform group-hover:-translate-y-0.5 dark:bg-violet-500/15 dark:text-violet-300"><Upload size={19} /></span>
                    <span className="text-sm font-semibold text-slate-800 dark:text-white">Upload your {field.label.replace(' (optional)', '').replace(/^Your /, '').toLowerCase()}</span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">Drag & drop or click to choose · {field.hint}</span>
                </button>
            )}
        </div>
    )
}


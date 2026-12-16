'use client'

import { useMemo, useState, type ReactNode } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { motion } from 'framer-motion'
import {
    CheckCircle2, Circle, Lightbulb, Lock, ExternalLink, AlertTriangle, BookOpen, Quote, Network,
    FileCode2, Play, Bug, CalendarDays, Bell, Target, Sparkles, ListChecks, GraduationCap, Clock,
} from 'lucide-react'
import { CodeBlock } from '@/components/chat/code-block'
import type { AgentToolId } from '@/lib/agent-tools/config'
import { Card, Tabs, Bullets, Empty, CopyButton, DownloadButton, Flashcards, McqQuiz, type Mcq, type QuizAttempt } from './widgets'

export type ResultProps = {
    output: any
    input: Record<string, any>
    state: Record<string, any>
    update: (patch: Record<string, any>) => void
    rerun: (inputPatch: Record<string, any>) => void
}

function Md({ children }: { children: string }) {
    return (
        <div className="prose prose-sm max-w-none text-slate-700 dark:prose-invert dark:text-slate-300 prose-p:leading-relaxed">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{children}</ReactMarkdown>
        </div>
    )
}

const toggle = (list: string[] = [], id: string) => (list.includes(id) ? list.filter(x => x !== id) : [...list, id])

function Progress({ value, label }: { value: number; label?: string }) {
    return (
        <div>
            {label && <div className="mb-1.5 flex justify-between text-xs text-slate-500 dark:text-slate-400"><span>{label}</span><span>{Math.round(value)}%</span></div>}
            <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
                <motion.div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-indigo-500" initial={{ width: 0 }} animate={{ width: `${value}%` }} transition={{ duration: 0.6 }} />
            </div>
        </div>
    )
}

function CheckRow({ done, onClick, children, meta }: { done: boolean; onClick: () => void; children: ReactNode; meta?: ReactNode }) {
    return (
        <button onClick={onClick} className="flex w-full items-start gap-3 rounded-xl px-2 py-2 text-left transition hover:bg-slate-50 dark:hover:bg-white/[0.04]">
            {done ? <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-500" /> : <Circle size={18} className="mt-0.5 shrink-0 text-slate-300 dark:text-slate-600" />}
            <span className={`flex-1 text-[14px] ${done ? 'text-slate-400 line-through' : 'text-slate-700 dark:text-slate-200'}`}>{children}</span>
            {meta && <span className="shrink-0 text-xs text-slate-400">{meta}</span>}
        </button>
    )
}

/* ───────── 1. Exam prep ───────── */

function ExamPrep({ output, state, update }: ResultProps) {
    const plan: any[] = output.plan || []
    const [tab, setTab] = useState<'plan' | 'notes' | 'cards' | 'test'>(plan.length ? 'plan' : 'notes')
    const allTasks = plan.flatMap((d, i) => (d.tasks || []).map((_: any, j: number) => `${i}-${j}`))
    const done: string[] = state.done || []
    const md = useMemo(() => [
        `# ${output.overview ? 'Exam plan' : ''}`, output.overview || '',
        ...plan.map((d: any) => `\n## Day ${d.day}: ${d.focus}\n${(d.tasks || []).map((t: any) => `- [ ] ${t.title} (${t.minutes} min)`).join('\n')}`),
        '\n# Recall notes', ...(output.notes || []).map((n: any) => `\n## ${n.topic}\n${n.points.map((p: string) => `- ${p}`).join('\n')}`),
        '\n# Flashcards', ...(output.flashcards || []).map((f: any) => `- **${f.q}** — ${f.a}`),
    ].join('\n'), [output, plan])

    return (
        <div className="space-y-5">
            {output.partial && (
                <div className="rounded-2xl border border-amber-300/60 bg-amber-50 px-4 py-3 text-[13.5px] text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">{output.partial}</div>
            )}
            <Card>
                <p className="text-[14.5px] leading-relaxed text-slate-700 dark:text-slate-300">{output.overview || 'Your recall pack is ready below.'}</p>
                <div className="mt-4"><Progress value={allTasks.length ? (done.filter(d => allTasks.includes(d)).length / allTasks.length) * 100 : 0} label="Plan completed" /></div>
            </Card>
            <div className="flex flex-wrap items-center justify-between gap-3">
                <Tabs value={tab} onChange={setTab} tabs={[
                    { id: 'plan', label: 'Study plan', count: plan.length }, { id: 'notes', label: 'Recall notes', count: (output.notes || []).length },
                    { id: 'cards', label: 'Flashcards', count: (output.flashcards || []).length }, { id: 'test', label: 'Mock test', count: (output.quiz || []).length },
                ]} />
                <DownloadButton name="exam-plan.md" content={md} label="Download pack" />
            </div>
            {tab === 'plan' && (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {plan.map((d: any, i: number) => (
                        <Card key={i} title={<>Day {d.day || i + 1}<span className="font-normal text-slate-500 dark:text-slate-400"> · {d.focus}</span></>} icon={<CalendarDays size={16} className="text-violet-500" />}>
                            {(d.tasks || []).map((t: any, j: number) => (
                                <CheckRow key={j} done={done.includes(`${i}-${j}`)} onClick={() => update({ done: toggle(done, `${i}-${j}`) })} meta={`${t.minutes} min`}>{t.title}</CheckRow>
                            ))}
                        </Card>
                    ))}
                </div>
            )}
            {tab === 'notes' && (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {(output.notes || []).map((n: any, i: number) => <Card key={i} title={n.topic} icon={<BookOpen size={16} className="text-violet-500" />}><Bullets items={n.points} /></Card>)}
                </div>
            )}
            {tab === 'cards' && <Card><Flashcards cards={output.flashcards || []} known={state.known || []} onKnownChange={k => update({ known: k })} /></Card>}
            {tab === 'test' && <McqQuiz questions={output.quiz || []} attempt={state.quiz} onAttempt={a => update({ quiz: a })} />}
        </div>
    )
}

/* ───────── 2. Tutor ───────── */

function Tutor({ output, state, update }: ResultProps) {
    const hints: string[] = output.hints || []
    const shown: number = state.hints ?? 0
    const solved: boolean = !!state.solution
    const answers: Record<number, string> = state.practice || {}
    const checked: Record<number, boolean> = state.checked || {}
    const norm = (s: string) => s.toLowerCase().replace(/\s+/g, '').replace(/[^a-z0-9./^-]/g, '')
    return (
        <div className="space-y-5">
            <Card title="What you're stuck on" icon={<Target size={16} className="text-emerald-500" />}>
                <p className="text-[14.5px] leading-relaxed text-slate-700 dark:text-slate-300">{output.diagnosis}</p>
                {!!output.concepts?.length && (
                    <div className="mt-3 flex flex-wrap gap-2">
                        {output.concepts.map((c: string) => <span key={c} className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">{c}</span>)}
                    </div>
                )}
            </Card>

            <Card title={`Hints (${Math.min(shown, hints.length)} of ${hints.length})`} icon={<Lightbulb size={16} className="text-amber-500" />}>
                <div className="space-y-3">
                    {hints.slice(0, shown).map((h, i) => (
                        <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-[14px] text-slate-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-slate-200">
                            <span className="mr-2 font-semibold text-amber-600">Hint {i + 1}.</span>{h.replace(/^\s*hint\s*\d+\s*[:.)-]\s*/i, '')}
                        </motion.div>
                    ))}
                    {shown < hints.length ? (
                        <button onClick={() => update({ hints: shown + 1 })} className="rounded-xl bg-amber-500 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-600">
                            {shown === 0 ? 'Give me the first hint' : "I'm still stuck: next hint"}
                        </button>
                    ) : <p className="text-sm text-slate-500 dark:text-slate-400">That's every hint. Try the problem again, then check the full solution.</p>}
                </div>
            </Card>

            {!!output.practice?.length && (
                <Card title="Practice problems" icon={<ListChecks size={16} className="text-blue-500" />}>
                    <div className="space-y-4">
                        {output.practice.map((p: any, i: number) => {
                            const ok = checked[i] && norm(answers[i] || '') && (norm(p.answer).includes(norm(answers[i] || '')) || norm(answers[i] || '').includes(norm(p.answer)))
                            return (
                                <div key={i} className="rounded-xl border border-slate-200 p-4 dark:border-white/10">
                                    <p className="text-[14px] font-medium text-slate-900 dark:text-white">{i + 1}. {p.question}</p>
                                    <div className="mt-3 flex flex-wrap gap-2">
                                        <input
                                            value={answers[i] || ''}
                                            onChange={e => update({ practice: { ...answers, [i]: e.target.value }, checked: { ...checked, [i]: false } })}
                                            placeholder="Your answer"
                                            className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-transparent px-3 py-2 text-sm outline-none focus:border-violet-400 dark:border-white/10"
                                        />
                                        <button onClick={() => update({ checked: { ...checked, [i]: true } })} className="rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-medium text-white dark:bg-white dark:text-slate-900">Check</button>
                                    </div>
                                    {checked[i] && (
                                        <p className={`mt-2 text-sm ${ok ? 'text-emerald-600' : 'text-rose-600'}`}>
                                            {ok ? 'Correct! ' : 'Not quite. '}<span className="text-slate-500 dark:text-slate-400">Expected: {p.answer}{!ok && p.hint ? ` · Hint: ${p.hint}` : ''}</span>
                                        </p>
                                    )}
                                </div>
                            )
                        })}
                    </div>
                </Card>
            )}

            <Card title="Full solution" icon={<GraduationCap size={16} className="text-violet-500" />}>
                {solved ? (
                    <ol className="space-y-3">
                        {(output.solution || []).map((s: string, i: number) => (
                            <li key={i} className="flex gap-3 text-[14px] text-slate-700 dark:text-slate-300">
                                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-violet-100 text-xs font-semibold text-violet-700 dark:bg-violet-500/20 dark:text-violet-300">{i + 1}</span>
                                <span className="pt-0.5">{s}</span>
                            </li>
                        ))}
                        <li className="rounded-xl bg-violet-50 px-4 py-3 text-[14.5px] font-semibold text-violet-900 dark:bg-violet-500/10 dark:text-violet-200">Answer: {output.finalAnswer}</li>
                    </ol>
                ) : (
                    <div className="flex flex-col items-center gap-3 py-4 text-center">
                        <Lock size={22} className="text-slate-400" />
                        <p className="max-w-sm text-sm text-slate-500 dark:text-slate-400">Try with the hints first. You learn more by getting there yourself.</p>
                        <button
                            onClick={() => { if (shown >= hints.length || window.confirm('You have not used every hint yet. Show the full solution anyway?')) update({ solution: true }) }}
                            className="rounded-xl border border-violet-300 px-4 py-2 text-sm font-semibold text-violet-700 hover:bg-violet-50 dark:border-violet-500/40 dark:text-violet-300 dark:hover:bg-violet-500/10"
                        >Reveal full solution</button>
                    </div>
                )}
            </Card>
        </div>
    )
}

/* ───────── 3. Research & assignment ───────── */

function Research({ output }: ResultProps) {
    const [tab, setTab] = useState<'draft' | 'outline' | 'sources' | 'audit'>('draft')
    const md = useMemo(() => [
        `# ${output.title}`, '', ...(output.draft || []).map((s: any) => `## ${s.heading}\n\n${s.content}\n`),
        `## References`, '', ...(output.references || []).map((r: string) => `${r}\n`),
    ].join('\n'), [output])
    const pct = output.targetWords ? Math.min(100, (output.wordCount / output.targetWords) * 100) : 0
    return (
        <div className="space-y-5">
            <Card>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">{output.title}</h2>
                <p className="mt-2 flex gap-2 text-[14px] italic text-slate-600 dark:text-slate-300"><Quote size={15} className="mt-0.5 shrink-0 text-blue-500" />{output.thesis}</p>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <Stat label="Words" value={`${output.wordCount} / ${output.targetWords}`} />
                    <Stat label="Real sources found" value={String((output.sources || []).length)} />
                    <Stat label="Citation style" value={output.style} />
                </div>
                <div className="mt-3"><Progress value={pct} /></div>
            </Card>
            <div className="flex flex-wrap items-center justify-between gap-3">
                <Tabs value={tab} onChange={setTab} tabs={[{ id: 'draft', label: 'Draft' }, { id: 'outline', label: 'Outline' }, { id: 'sources', label: 'Sources & references' }, { id: 'audit', label: 'Quality audit' }]} />
                <div className="flex gap-2"><CopyButton text={md} label="Copy all" /><DownloadButton name="assignment.md" content={md} /></div>
            </div>
            {tab === 'draft' && (
                <Card>
                    <div className="space-y-6">
                        {(output.draft || []).map((s: any, i: number) => (
                            <section key={i}>
                                <h3 className="mb-2 text-[16px] font-semibold text-slate-900 dark:text-white">{s.heading}</h3>
                                <Md>{s.content}</Md>
                            </section>
                        ))}
                    </div>
                </Card>
            )}
            {tab === 'outline' && (
                <Card>
                    <ol className="space-y-4">
                        {(output.outline || []).map((o: any, i: number) => (
                            <li key={i}><p className="mb-1.5 font-semibold text-slate-900 dark:text-white">{i + 1}. {o.heading}</p><Bullets items={o.points} /></li>
                        ))}
                    </ol>
                </Card>
            )}
            {tab === 'sources' && (
                <div className="space-y-4">
                    <Card title={`References (${output.style})`} action={<CopyButton text={(output.references || []).join('\n')} />}>
                        {(output.references || []).length ? (
                            <ol className="space-y-2">{output.references.map((r: string, i: number) => <li key={i} className="text-[13.5px] leading-relaxed text-slate-700 dark:text-slate-300"><Md>{r}</Md></li>)}</ol>
                        ) : <Empty>No references were cited.</Empty>}
                    </Card>
                    <Card title="Sources found (OpenAlex / Crossref)">
                        <PaperList papers={output.sources || []} />
                    </Card>
                </div>
            )}
            {tab === 'audit' && (
                <Card>
                    <ul className="space-y-2.5">
                        {(output.audit || []).map((a: any, i: number) => (
                            <li key={i} className="flex gap-3">
                                {/pass|ok|good/i.test(a.status) ? <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-500" /> : <AlertTriangle size={18} className="mt-0.5 shrink-0 text-amber-500" />}
                                <span className="text-[14px] text-slate-700 dark:text-slate-300"><b className="text-slate-900 dark:text-white">{a.check}.</b> {a.note}</span>
                            </li>
                        ))}
                    </ul>
                </Card>
            )}
        </div>
    )
}

function Stat({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-xl bg-slate-50 px-4 py-3 dark:bg-white/[0.04]">
            <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
            <p className="mt-0.5 text-[15px] font-semibold text-slate-900 dark:text-white">{value}</p>
        </div>
    )
}

function PaperList({ papers, insights }: { papers: any[]; insights?: Record<string, string> }) {
    if (!papers.length) return <Empty>No papers found.</Empty>
    return (
        <ul className="divide-y divide-slate-100 dark:divide-white/5">
            {papers.map((p: any) => (
                <li key={p.id} className="py-3">
                    <div className="flex items-start justify-between gap-3">
                        <a href={p.url} target="_blank" rel="noopener noreferrer" className="text-[14px] font-medium text-slate-900 hover:text-violet-600 dark:text-white dark:hover:text-violet-300">
                            {p.title} <ExternalLink size={12} className="inline" />
                        </a>
                        {p.cited && <span className="shrink-0 rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-600 dark:bg-blue-500/10 dark:text-blue-300">cited</span>}
                    </div>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {(p.authors || []).slice(0, 3).join(', ')}{(p.authors || []).length > 3 ? ' et al.' : ''} · {p.year ?? 'n.d.'}{p.venue ? ` · ${p.venue}` : ''} · cited {p.citedBy}×
                    </p>
                    {insights?.[p.id] && <p className="mt-1.5 text-[13px] text-slate-600 dark:text-slate-300"><Sparkles size={12} className="mr-1 inline text-violet-500" />{insights[p.id]}</p>}
                </li>
            ))}
        </ul>
    )
}

/* ───────── 4. Literature ───────── */

const THEME_COLORS = ['#7c3aed', '#2563eb', '#0d9488', '#d97706', '#db2777', '#4f46e5']

function Literature({ output }: ResultProps) {
    const [tab, setTab] = useState<'synthesis' | 'papers' | 'map' | 'gaps'>('synthesis')
    const papers: any[] = output.papers || []
    const insights = Object.fromEntries((output.insights || []).map((x: any) => [x.paperId, x.insight]))
    const [sort, setSort] = useState<'relevance' | 'cited' | 'year'>('relevance')
    const sorted = useMemo(() => sort === 'relevance' ? papers : [...papers].sort((a, b) => sort === 'cited' ? b.citedBy - a.citedBy : (b.year ?? 0) - (a.year ?? 0)), [papers, sort])
    const refs = papers.map(p => `${(p.authors || []).slice(0, 3).join(', ')}${(p.authors || []).length > 3 ? ' et al.' : ''} (${p.year ?? 'n.d.'}). ${p.title}. ${p.venue || ''} ${p.doi ? `https://doi.org/${p.doi}` : p.url}`.trim()).join('\n')
    return (
        <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <Tabs value={tab} onChange={setTab} tabs={[{ id: 'synthesis', label: 'Synthesis' }, { id: 'papers', label: 'Papers', count: papers.length }, { id: 'map', label: 'Citation map' }, { id: 'gaps', label: 'Gaps & next steps' }]} />
                <CopyButton text={refs} label="Copy reference list" />
            </div>
            {tab === 'synthesis' && (
                <>
                    <Card title="What the literature says" icon={<Sparkles size={16} className="text-violet-500" />}><p className="text-[14.5px] leading-relaxed text-slate-700 dark:text-slate-300">{output.summary}</p></Card>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        {(output.themes || []).map((t: any, i: number) => (
                            <Card key={i} title={t.name} icon={<span className="h-3 w-3 rounded-full" style={{ background: THEME_COLORS[i % THEME_COLORS.length] }} />}>
                                <p className="text-[13.5px] text-slate-600 dark:text-slate-300">{t.description}</p>
                                <p className="mt-2 text-xs text-slate-400">{t.paperIds.length} paper(s)</p>
                            </Card>
                        ))}
                    </div>
                </>
            )}
            {tab === 'papers' && (
                <Card action={
                    <select value={sort} onChange={e => setSort(e.target.value as any)} className="rounded-lg border border-slate-200 bg-transparent px-2 py-1 text-xs dark:border-white/10">
                        <option value="relevance">Most relevant</option><option value="cited">Most cited</option><option value="year">Newest</option>
                    </select>
                } title="Papers from OpenAlex">
                    <PaperList papers={sorted} insights={insights} />
                </Card>
            )}
            {tab === 'map' && <Card title="Citation & theme map" icon={<Network size={16} className="text-violet-500" />}><CitationMap papers={papers} themes={output.themes || []} links={output.links || []} /></Card>}
            {tab === 'gaps' && (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Card title="Research gaps" icon={<AlertTriangle size={16} className="text-amber-500" />}><Bullets items={output.gaps || []} /></Card>
                    <Card title="Next steps for your thesis" icon={<Target size={16} className="text-emerald-500" />}><Bullets items={output.nextSteps || []} /></Card>
                </div>
            )}
        </div>
    )
}

function CitationMap({ papers, themes, links }: { papers: any[]; themes: any[]; links: { from: string; to: string }[] }) {
    const [hover, setHover] = useState<string | null>(null)
    const W = 720, H = 460, cx = W / 2, cy = H / 2
    const pos = useMemo(() => {
        const m = new Map<string, { x: number; y: number; color: string }>()
        const groups = themes.length ? themes : [{ name: 'Papers', paperIds: papers.map(p => p.id) }]
        groups.forEach((t: any, ti: number) => {
            const a = (ti / groups.length) * Math.PI * 2 - Math.PI / 2
            const gx = cx + Math.cos(a) * (groups.length > 1 ? 150 : 0)
            const gy = cy + Math.sin(a) * (groups.length > 1 ? 120 : 0)
            const ids = (t.paperIds || []).filter((id: string) => !m.has(id) && papers.some(p => p.id === id))
            ids.forEach((id: string, k: number) => {
                const b = (k / Math.max(1, ids.length)) * Math.PI * 2
                const r = ids.length > 1 ? 55 + (k % 2) * 18 : 0
                m.set(id, { x: gx + Math.cos(b) * r, y: gy + Math.sin(b) * r, color: THEME_COLORS[ti % THEME_COLORS.length] })
            })
        })
        papers.filter(p => !m.has(p.id)).forEach((p, k) => m.set(p.id, { x: 40 + k * 40, y: H - 30, color: '#94a3b8' }))
        return m
    }, [papers, themes])
    const maxCite = Math.max(1, ...papers.map(p => p.citedBy || 0))
    const hp = papers.find(p => p.id === hover)
    return (
        <div>
            <div className="overflow-x-auto">
                <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto block w-full min-w-[560px] max-w-[760px]">
                    <defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#94a3b8" /></marker></defs>
                    {links.map((l, i) => {
                        const a = pos.get(l.from), b = pos.get(l.to)
                        if (!a || !b) return null
                        const on = hover === l.from || hover === l.to
                        return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={on ? '#7c3aed' : '#94a3b8'} strokeOpacity={on ? 0.9 : 0.35} strokeWidth={on ? 2 : 1} markerEnd="url(#arrow)" />
                    })}
                    {papers.map(p => {
                        const q = pos.get(p.id)!
                        const r = 7 + 11 * Math.sqrt((p.citedBy || 0) / maxCite)
                        return (
                            <g key={p.id} onMouseEnter={() => setHover(p.id)} onMouseLeave={() => setHover(null)} className="cursor-pointer" onClick={() => window.open(p.url, '_blank', 'noopener')}>
                                <circle cx={q.x} cy={q.y} r={r} fill={q.color} fillOpacity={hover && hover !== p.id ? 0.35 : 0.85} stroke="white" strokeWidth={2} />
                                <text x={q.x} y={q.y + r + 12} textAnchor="middle" className="fill-slate-500 text-[10px] dark:fill-slate-400">{p.year ?? ''}</text>
                            </g>
                        )
                    })}
                </svg>
            </div>
            <div className="mt-3 min-h-[44px] rounded-xl bg-slate-50 px-4 py-2.5 text-[13px] text-slate-600 dark:bg-white/[0.04] dark:text-slate-300">
                {hp ? <><b className="text-slate-900 dark:text-white">{hp.title}</b> · {hp.year} · cited {hp.citedBy}×</> : `Circle size = how often a paper is cited; colour = theme; arrows = one paper citing another (${links.length} link${links.length === 1 ? '' : 's'} found). Hover a circle, click to open it.`}
            </div>
            <div className="mt-3 flex flex-wrap gap-3">
                {themes.map((t: any, i: number) => <span key={i} className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300"><span className="h-2.5 w-2.5 rounded-full" style={{ background: THEME_COLORS[i % THEME_COLORS.length] }} />{t.name}</span>)}
            </div>
        </div>
    )
}

/* ───────── 5. Notes ───────── */

function Notes({ output, input, state, update }: ResultProps) {
    const [tab, setTab] = useState<'notes' | 'map' | 'cards' | 'recall'>('notes')
    const md = useMemo(() => [
        `# ${input.title || 'Notes'}`, '', output.summary || '', '',
        ...(output.sections || []).map((s: any) => `## ${s.heading}\n${s.points.map((p: string) => `- ${p}`).join('\n')}\n`),
        '## Key terms', ...(output.keyTerms || []).map((k: any) => `- **${k.term}**: ${k.definition}`),
        '', '## Flashcards', ...(output.flashcards || []).map((f: any) => `- **${f.q}** — ${f.a}`),
        '', '## Recall questions', ...(output.recallQuestions || []).map((q: string, i: number) => `${i + 1}. ${q}`),
    ].join('\n'), [output, input])
    return (
        <div className="space-y-5">
            <Card><p className="text-[14.5px] leading-relaxed text-slate-700 dark:text-slate-300">{output.summary}</p></Card>
            <div className="flex flex-wrap items-center justify-between gap-3">
                <Tabs value={tab} onChange={setTab} tabs={[{ id: 'notes', label: 'Notes' }, { id: 'map', label: 'Concept map' }, { id: 'cards', label: 'Flashcards', count: (output.flashcards || []).length }, { id: 'recall', label: 'Recall questions' }]} />
                <div className="flex gap-2"><CopyButton text={md} /><DownloadButton name="notes.md" content={md} /></div>
            </div>
            {tab === 'notes' && (
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_300px]">
                    <div className="space-y-4">{(output.sections || []).map((s: any, i: number) => <Card key={i} title={s.heading}><Bullets items={s.points} /></Card>)}</div>
                    <Card title="Key terms">
                        <dl className="space-y-3">{(output.keyTerms || []).map((k: any, i: number) => <div key={i}><dt className="text-[13.5px] font-semibold text-slate-900 dark:text-white">{k.term}</dt><dd className="text-[13px] text-slate-600 dark:text-slate-400">{k.definition}</dd></div>)}</dl>
                    </Card>
                </div>
            )}
            {tab === 'map' && <Card><ConceptMap nodes={output.concepts?.nodes || []} links={output.concepts?.links || []} /></Card>}
            {tab === 'cards' && <Card><Flashcards cards={output.flashcards || []} known={state.known || []} onKnownChange={k => update({ known: k })} /></Card>}
            {tab === 'recall' && (
                <Card>
                    {(output.recallQuestions || []).map((q: string, i: number) => (
                        <CheckRow key={i} done={(state.recalled || []).includes(String(i))} onClick={() => update({ recalled: toggle(state.recalled, String(i)) })}>{q}</CheckRow>
                    ))}
                    <p className="mt-2 px-2 text-xs text-slate-400">Answer each one from memory, then tick it.</p>
                </Card>
            )}
        </div>
    )
}

function ConceptMap({ nodes, links }: { nodes: { id: string; label: string }[]; links: { from: string; to: string; label: string }[] }) {
    if (!nodes.length) return <Empty>No concept map in this result.</Empty>
    const W = 720, H = 460, cx = W / 2, cy = H / 2
    const [center, ...rest] = nodes
    const pos = new Map<string, { x: number; y: number }>([[center.id, { x: cx, y: cy }]])
    rest.forEach((n, i) => {
        const a = (i / rest.length) * Math.PI * 2 - Math.PI / 2
        pos.set(n.id, { x: cx + Math.cos(a) * 270, y: cy + Math.sin(a) * 170 })
    })
    return (
        <div className="overflow-x-auto">
            <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto block w-full min-w-[600px] max-w-[780px]">
                {links.map((l, i) => {
                    const a = pos.get(l.from), b = pos.get(l.to)
                    if (!a || !b) return null
                    return (
                        <g key={i}>
                            <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#a78bfa" strokeOpacity={0.55} strokeWidth={1.5} />
                            {l.label && <text x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 - 4} textAnchor="middle" className="fill-slate-400 text-[9.5px]">{l.label.slice(0, 26)}</text>}
                        </g>
                    )
                })}
                {nodes.map((n, i) => {
                    const p = pos.get(n.id)!
                    const label = n.label.length > 22 ? n.label.slice(0, 21) + '…' : n.label
                    const w = Math.max(70, label.length * 7 + 20)
                    return (
                        <g key={n.id}>
                            <rect x={p.x - w / 2} y={p.y - 16} width={w} height={32} rx={16} fill={i === 0 ? '#7c3aed' : 'white'} stroke="#7c3aed" strokeOpacity={i === 0 ? 1 : 0.4} className={i === 0 ? '' : 'dark:fill-[#1b1930]'} />
                            <text x={p.x} y={p.y + 4} textAnchor="middle" className={`text-[11.5px] font-medium ${i === 0 ? 'fill-white' : 'fill-slate-700 dark:fill-slate-200'}`}>{label}</text>
                        </g>
                    )
                })}
            </svg>
        </div>
    )
}

/* ───────── 6. Mock exam ───────── */

function MockExam({ output, state, update, rerun }: ResultProps) {
    return (
        <div className="space-y-5">
            <Card>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">{output.title}</h2>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400"><Clock size={14} />{(output.questions || []).length} questions · {output.minutes} minutes</p>
            </Card>
            <McqQuiz
                questions={(output.questions || []) as Mcq[]}
                attempt={state.attempt as QuizAttempt | undefined}
                onAttempt={a => update({ attempt: a })}
                minutes={output.minutes}
                onReviseWeak={topics => rerun({ topics: topics.join('\n'), difficulty: 'easy' })}
            />
            {!!output.rubric?.length && (
                <Card title="Marking rubric">
                    <ul className="space-y-2">{output.rubric.map((r: any, i: number) => <li key={i} className="text-[13.5px] text-slate-700 dark:text-slate-300"><b className="text-slate-900 dark:text-white">{r.criterion}:</b> {r.description}</li>)}</ul>
                </Card>
            )}
        </div>
    )
}

/* ───────── 7. Code ───────── */

function Code({ output }: ResultProps) {
    const files: any[] = output.files || []
    const [tab, setTab] = useState<'overview' | 'code' | 'run' | 'debug'>(output.mode === 'debug' ? 'debug' : 'overview')
    const [active, setActive] = useState(0)
    const f = files[active]
    const all = files.map(x => `// ===== ${x.path} =====\n${x.content}`).join('\n\n')
    const tabs: { id: typeof tab; label: string; count?: number }[] = [{ id: 'overview', label: 'Plan' }, { id: 'code', label: 'Code', count: files.length }, { id: 'run', label: 'Run & test' }]
    if (output.debug) tabs.unshift({ id: 'debug', label: 'Bug fix' })
    return (
        <div className="space-y-5">
            <Card><p className="text-[14.5px] leading-relaxed text-slate-700 dark:text-slate-300">{output.summary}</p></Card>
            <div className="flex flex-wrap items-center justify-between gap-3">
                <Tabs value={tab} onChange={setTab} tabs={tabs} />
                <CopyButton text={all} label="Copy all files" />
            </div>
            {tab === 'debug' && output.debug && (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <Card title="Root cause" icon={<Bug size={16} className="text-rose-500" />}><p className="text-[14px] text-slate-700 dark:text-slate-300">{output.debug.rootCause}</p></Card>
                    <Card title="The fix" icon={<CheckCircle2 size={16} className="text-emerald-500" />}><p className="text-[14px] text-slate-700 dark:text-slate-300">{output.debug.fix}</p></Card>
                    <Card title="Why it works" icon={<Lightbulb size={16} className="text-amber-500" />}><p className="text-[14px] text-slate-700 dark:text-slate-300">{output.debug.explanation}</p></Card>
                </div>
            )}
            {tab === 'overview' && (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Card title="Requirements" icon={<ListChecks size={16} className="text-cyan-500" />}><Bullets items={output.requirements || []} /></Card>
                    <Card title="Architecture" icon={<Network size={16} className="text-cyan-500" />}>
                        <ul className="space-y-2.5">{(output.architecture || []).map((a: any, i: number) => <li key={i} className="text-[13.5px] text-slate-700 dark:text-slate-300"><b className="font-mono text-cyan-700 dark:text-cyan-300">{a.name}</b>: {a.responsibility}</li>)}</ul>
                    </Card>
                </div>
            )}
            {tab === 'code' && (
                files.length ? (
                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[220px_1fr]">
                        <Card>
                            <ul className="space-y-1">
                                {files.map((x, i) => (
                                    <li key={i}>
                                        <button onClick={() => setActive(i)} className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left font-mono text-[12.5px] ${i === active ? 'bg-cyan-50 text-cyan-800 dark:bg-cyan-500/10 dark:text-cyan-200' : 'text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-white/5'}`}>
                                            <FileCode2 size={14} className="shrink-0" /><span className="truncate">{x.path}</span>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </Card>
                        <div className="min-w-0">
                            <div className="mb-2 flex items-center justify-between">
                                <span className="font-mono text-sm text-slate-600 dark:text-slate-300">{f.path}</span>
                                <DownloadButton name={f.path.split('/').pop() || 'file.txt'} content={f.content} type="text/plain" />
                            </div>
                            <CodeBlock language={f.language || 'text'} value={f.content} />
                        </div>
                    </div>
                ) : <Empty>No files were generated.</Empty>
            )}
            {tab === 'run' && (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Card title="How to run" icon={<Play size={16} className="text-emerald-500" />}>
                        <ol className="space-y-2">{(output.runSteps || []).map((s: string, i: number) => <li key={i} className="text-[13.5px] text-slate-700 dark:text-slate-300"><span className="mr-2 font-semibold text-emerald-600">{i + 1}.</span><Md>{s}</Md></li>)}</ol>
                    </Card>
                    <Card title="Test cases" icon={<CheckCircle2 size={16} className="text-cyan-500" />}>
                        <ul className="space-y-2.5">{(output.tests || []).map((t: any, i: number) => <li key={i} className="text-[13.5px] text-slate-700 dark:text-slate-300"><b className="text-slate-900 dark:text-white">{t.name}:</b> {t.description}</li>)}</ul>
                    </Card>
                </div>
            )}
        </div>
    )
}

/* ───────── 8. Schedule ───────── */

function icsDate(d: string) { return d.replace(/-/g, '') }
function nextDay(d: string) { const x = new Date(`${d}T00:00:00Z`); x.setUTCDate(x.getUTCDate() + 1); return x.toISOString().slice(0, 10) }
const icsEscape = (s: string) => s.replace(/[\\;,]/g, m => `\\${m}`).replace(/\n/g, '\\n')

function buildIcs(output: any) {
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z')
    const ev: string[] = []
    for (const day of output.days || []) {
        if (!day.blocks?.length) continue
        const desc = day.blocks.map((b: any) => `${b.title}: ${b.step} (${b.hours}h)`).join('\n')
        ev.push(['BEGIN:VEVENT', `UID:study-${day.date}@indusai`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${icsDate(day.date)}`, `DTEND;VALUE=DATE:${icsDate(nextDay(day.date))}`,
            `SUMMARY:${icsEscape(`Study plan · ${day.blocks.reduce((n: number, b: any) => n + b.hours, 0)}h`)}`, `DESCRIPTION:${icsEscape(desc)}`,
            'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${icsEscape(desc.split('\n')[0])}`, 'TRIGGER:PT9H', 'END:VALARM', 'END:VEVENT'].join('\r\n'))
    }
    for (const d of output.deadlines || []) {
        ev.push(['BEGIN:VEVENT', `UID:due-${d.date}-${d.title.replace(/\W+/g, '')}@indusai`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${icsDate(d.date)}`, `DTEND;VALUE=DATE:${icsDate(nextDay(d.date))}`,
            `SUMMARY:${icsEscape(`Due: ${d.title}`)}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${icsEscape(`${d.title} is due tomorrow`)}`, 'TRIGGER:-PT15H', 'END:VALARM', 'END:VEVENT'].join('\r\n'))
    }
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//IndusAI//Study Planner//EN', 'CALSCALE:GREGORIAN', ...ev, 'END:VCALENDAR'].join('\r\n')
}

function Schedule({ output, state, update }: ResultProps) {
    const done: string[] = state.done || []
    const days: any[] = output.days || []
    const deadlines: any[] = output.deadlines || []
    const today = new Date().toISOString().slice(0, 10)
    const perDeadline = deadlines.map((_, i) => {
        const blocks = days.flatMap(d => d.blocks).filter((b: any) => b.deadline === i)
        const total = blocks.reduce((n: number, b: any) => n + b.hours, 0)
        const got = blocks.filter((b: any) => done.includes(b.id)).reduce((n: number, b: any) => n + b.hours, 0)
        return total ? (got / total) * 100 : 0
    })
    const fmt = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })
    return (
        <div className="space-y-5">
            {!!output.warnings?.length && (
                <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-[13.5px] text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
                    {output.warnings.map((w: string, i: number) => <p key={i} className="flex gap-2"><AlertTriangle size={15} className="mt-0.5 shrink-0" />{w}</p>)}
                </div>
            )}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {deadlines.map((d: any, i: number) => (
                    <Card key={i}>
                        <div className="mb-2 flex items-start justify-between gap-2">
                            <p className="font-semibold text-slate-900 dark:text-white">{d.title}</p>
                            <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${d.priority === 'high' ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300' : d.priority === 'low' ? 'bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300' : 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'}`}>{d.priority}</span>
                        </div>
                        <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">Due {fmt(d.date)} · {d.hours}h of work</p>
                        <Progress value={perDeadline[i]} />
                        <ol className="mt-3 space-y-1">
                            {(output.milestones?.[i]?.steps || []).map((s: any, k: number) => <li key={k} className="text-xs text-slate-500 dark:text-slate-400"><Target size={11} className="mr-1 inline text-emerald-500" />{s.title} <span className="text-slate-400">({s.share}%)</span></li>)}
                        </ol>
                    </Card>
                ))}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-[15px] font-semibold text-slate-900 dark:text-white">Day-by-day schedule</h3>
                <DownloadButton name="study-schedule.ics" content={buildIcs(output)} type="text/calendar" label="Add to calendar (.ics)" />
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                {days.map((day: any) => (
                    <div key={day.date} className={`rounded-2xl border p-4 ${day.date === today ? 'border-violet-400 bg-violet-50/50 dark:border-violet-500/50 dark:bg-violet-500/10' : 'border-slate-200/80 bg-white dark:border-white/10 dark:bg-white/[0.03]'}`}>
                        <p className="mb-2 flex items-center justify-between text-sm font-semibold text-slate-900 dark:text-white">{fmt(day.date)}{day.date === today && <span className="text-[11px] font-medium text-violet-600">Today</span>}</p>
                        {day.rest ? <p className="text-xs text-slate-400">Rest day</p> : !day.blocks.length ? <p className="text-xs text-slate-400">Free</p> : day.blocks.map((b: any) => (
                            <CheckRow key={b.id} done={done.includes(b.id)} onClick={() => update({ done: toggle(done, b.id) })} meta={`${b.hours}h`}>
                                {b.title}<span className="block text-xs text-slate-400">{b.step}</span>
                            </CheckRow>
                        ))}
                    </div>
                ))}
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Card title="Reminders" icon={<Bell size={16} className="text-violet-500" />}>
                    <ul className="space-y-2">{(output.reminders || []).map((r: any, i: number) => <li key={i} className="text-[13px] text-slate-700 dark:text-slate-300"><span className="mr-2 font-mono text-xs text-slate-400">{r.date}</span>{r.text}</li>)}</ul>
                </Card>
                <Card title="Tips & daily habits" icon={<Sparkles size={16} className="text-emerald-500" />}>
                    {(output.tips?.length || output.dailyHabits?.length) ? <Bullets items={[...(output.dailyHabits || []), ...(output.tips || [])]} /> : <Empty>No extra tips this time.</Empty>}
                </Card>
            </div>
        </div>
    )
}

export const RESULT_VIEWS: Record<AgentToolId, (p: ResultProps) => ReactNode> = {
    'exam-prep': ExamPrep, tutor: Tutor, research: Research, literature: Literature,
    notes: Notes, 'mock-exam': MockExam, code: Code, schedule: Schedule,
}

'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { AlertTriangle, BarChart3, Calculator, ChevronLeft, ChevronRight, Download, Eye, EyeOff, FileText, ImageIcon, ListChecks, Loader2, MessageCircleQuestion, Presentation, Table2 } from 'lucide-react'
import type { Chart, Highlight, Table } from '@/lib/agent-tools/compute'
import { Bullets, Card, CopyButton, downloadFile } from './widgets'
import { CheckRow, Md, toggle, type ResultProps } from './results'

const fileName = (title: string) => title.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').slice(0, 60) || 'indusai'
const btn = 'flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-60 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5'
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** Save HTML as a .doc file that Word and Google Docs open. */
function downloadWord(title: string, html: string) {
    downloadFile(`${fileName(title)}.doc`, `\ufeff<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>${esc(title)}</title><style>body{font-family:Calibri,Arial,sans-serif;font-size:11pt;line-height:1.4}h1{font-size:18pt}h2{font-size:14pt}h3{font-size:12pt}table{border-collapse:collapse;width:100%}th,td{border:1px solid #999;padding:4pt 6pt;text-align:left;vertical-align:top}pre{font-family:Consolas,monospace;font-size:9.5pt;background:#f3f3f3;padding:6pt}</style></head><body>${html}</body></html>`, 'application/msword')
}

/* ───────── documents and analyses ───────── */

type Section = { heading: string; body: string; points: string[] }
type Action = { title: string; detail: string; priority: 'high' | 'medium' | 'low' }

const PRIORITY = {
    high: 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
    medium: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
    low: 'bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300',
}

/** One value per label, one colour. Losses go left of the zero line in red, always with a minus sign. */
function BarList({ chart }: { chart: Chart }) {
    const values = chart.points.map(p => p.value)
    const lo = Math.min(0, ...values), hi = Math.max(0, ...values)
    const span = hi - lo || 1
    const zero = (-lo / span) * 100
    const show = (v: number) => {
        const t = Math.abs(v).toLocaleString('en-IN', { maximumFractionDigits: 2 })
        return `${v < 0 ? '−' : ''}${chart.unit === '₹' ? '₹' : ''}${t}${chart.unit && chart.unit !== '₹' ? ` ${chart.unit}` : ''}`
    }
    return (
        <ul className="space-y-2">
            {chart.points.map((p, i) => (
                <li key={i} title={`${p.label}: ${show(p.value)}`} className="group grid grid-cols-[minmax(70px,28%)_1fr_auto] items-center gap-3 text-[13px]">
                    <span className="truncate text-slate-600 dark:text-slate-300">{p.label}</span>
                    <span className="relative h-3">
                        <span
                            className={`absolute inset-y-0 transition group-hover:brightness-110 ${p.value < 0 ? 'rounded-l bg-rose-500' : 'rounded-r bg-violet-600 dark:bg-violet-500'}`}
                            style={{ left: `${p.value < 0 ? zero - (-p.value / span) * 100 : zero}%`, width: `${(Math.abs(p.value) / span) * 100}%`, minWidth: p.value ? 2 : 0 }}
                        />
                        {lo < 0 && <span className="absolute -inset-y-1 w-px bg-slate-300 dark:bg-white/20" style={{ left: `${zero}%` }} />}
                    </span>
                    <span className="min-w-[56px] text-right tabular-nums text-slate-700 dark:text-slate-200">{show(p.value)}</span>
                </li>
            ))}
        </ul>
    )
}

function DataTable({ table }: { table: Table }) {
    return (
        <div className="-mx-1 overflow-x-auto">
            <table className="w-full min-w-max border-collapse text-left text-[13px] sm:min-w-full">
                <thead>
                    <tr>{table.columns.map((c, i) => <th key={i} className="border-b border-slate-200 px-3 py-2 font-semibold text-slate-900 dark:border-white/10 dark:text-white">{c}</th>)}</tr>
                </thead>
                <tbody>
                    {table.rows.map((r, i) => (
                        <tr key={i} className="border-b border-slate-100 last:border-0 dark:border-white/5">
                            {r.map((c, k) => <td key={k} className={`max-w-[320px] px-3 py-2 align-top leading-relaxed text-slate-700 dark:text-slate-300 ${k === 0 ? 'font-medium' : ''}`}>{c}</td>)}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

function reportText(output: any) {
    const cell = (c: string) => c.replace(/\|/g, '\\|').replace(/\n/g, ' ')
    return [
        `# ${output.title || 'Report'}`, output.summary,
        (output.highlights || []).map((h: Highlight) => `- **${h.label}:** ${h.value}${h.note ? ` (${h.note})` : ''}`).join('\n'),
        ...(output.sections || []).map((s: Section) => [`## ${s.heading}`, s.body, (s.points || []).map(p => `- ${p}`).join('\n')].filter(Boolean).join('\n\n')),
        ...(output.tables || []).map((t: Table) => `## ${t.title}\n\n| ${t.columns.map(cell).join(' | ')} |\n|${t.columns.map(() => '---').join('|')}|\n${t.rows.map(r => `| ${r.map(cell).join(' | ')} |`).join('\n')}`),
        output.actions?.length ? `## Next steps\n\n${output.actions.map((a: Action) => `- [ ] ${a.title}${a.detail ? `: ${a.detail}` : ''}`).join('\n')}` : '',
        output.warnings?.length ? `## Please check\n\n${output.warnings.map((w: string) => `- ${w}`).join('\n')}` : '',
    ].filter(Boolean).join('\n\n')
}

export function ReportView({ output, state, update }: ResultProps) {
    const docRef = useRef<HTMLDivElement>(null)
    const done: string[] = state.done || []
    const highlights: Highlight[] = output.highlights || []
    const sections: Section[] = output.sections || []
    const tables: Table[] = output.tables || []
    const actions: Action[] = output.actions || []
    const warnings: string[] = output.warnings || []
    const text = useMemo(() => reportText(output), [output])

    const word = () => {
        const list = (items: string[]) => `<ul>${items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>`
        const table = (t: Table) => `<h2>${esc(t.title)}</h2><table><tr>${t.columns.map(c => `<th>${esc(c)}</th>`).join('')}</tr>${t.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table>`
        // section bodies are Markdown: reuse the HTML that is already on the page
        const bodies = docRef.current?.querySelectorAll('[data-body]')
        const html = (i: number) => {
            const copy = Array.from(bodies ?? []).find(b => b.getAttribute('data-body') === String(i))?.cloneNode(true) as HTMLElement | undefined
            copy?.querySelectorAll('[data-code]').forEach(c => { const pre = document.createElement('pre'); pre.textContent = c.getAttribute('data-code'); c.replaceWith(pre) })
            return copy?.innerHTML ?? ''
        }
        downloadWord(output.title || 'Report', [
            `<h1>${esc(output.title || 'Report')}</h1><p>${esc(output.summary || '')}</p>`,
            highlights.length ? list(highlights.map(h => `${h.label}: ${h.value}${h.note ? ` (${h.note})` : ''}`)) : '',
            ...sections.map((s, i) => `<h2>${esc(s.heading)}</h2>${html(i)}${s.points?.length ? list(s.points).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>') : ''}`),
            ...tables.map(table),
            actions.length ? `<h2>Next steps</h2>${list(actions.map(a => `${a.title}${a.detail ? `: ${a.detail}` : ''}`))}` : '',
            warnings.length ? `<h2>Please check</h2>${list(warnings)}` : '',
        ].join(''))
    }

    return (
        <div className="space-y-5" ref={docRef}>
            <Card
                title="Summary" icon={<FileText size={16} className="text-violet-500" />}
                action={<div className="flex gap-2"><CopyButton text={text} /><button onClick={word} className={btn}><Download size={13} />Word</button></div>}
            >
                <p className="text-[15px] leading-relaxed text-slate-700 dark:text-slate-200">{output.summary}</p>
            </Card>

            {highlights.length > 0 && (
                <div>
                    <div className={`grid grid-cols-2 gap-3 ${highlights.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'}`}>
                        {highlights.map((h, i) => (
                            <div key={i} className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-white/10 dark:bg-white/[0.03]">
                                <p className="text-xs text-slate-500 dark:text-slate-400">{h.label}</p>
                                <p className={`mt-1.5 break-words font-bold leading-tight text-slate-900 dark:text-white ${h.value.length > 14 ? 'text-[15px]' : 'text-xl'}`}>{h.value}</p>
                                {h.note && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{h.note}</p>}
                            </div>
                        ))}
                    </div>
                    {output.calculated && <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"><Calculator size={13} />These numbers were calculated from your input, not guessed by AI.</p>}
                </div>
            )}

            {warnings.length > 0 && (
                <Card title="Please check" icon={<AlertTriangle size={16} className="text-amber-500" />}><Bullets items={warnings} /></Card>
            )}
            {output.chart?.points?.length > 1 && (
                <Card title={output.chart.title} icon={<BarChart3 size={16} className="text-violet-500" />}><BarList chart={output.chart} /></Card>
            )}
            {output.calculated && tables.slice(0, 1).map(t => <Card key="calc" title={t.title} icon={<Table2 size={16} className="text-violet-500" />}><DataTable table={t} /></Card>)}

            {sections.map((s, i) => (
                <Card key={i} title={s.heading} action={<CopyButton text={[s.body, ...(s.points || []).map(p => `- ${p}`)].filter(Boolean).join('\n')} />}>
                    {s.body && <div data-body={i} className={s.points?.length ? 'mb-3' : ''}><Md>{s.body}</Md></div>}
                    {s.points?.length > 0 && (
                        <ul className="space-y-2">
                            {s.points.map((p, k) => <li key={k} className="flex gap-2.5"><span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-violet-500" /><div className="min-w-0 flex-1"><Md>{p.replace(/\n(?!\n)/g, '  \n')}</Md></div></li>)}
                        </ul>
                    )}
                </Card>
            ))}
            {tables.slice(output.calculated ? 1 : 0).map((t, i) => (
                <Card key={i} title={t.title} icon={<Table2 size={16} className="text-violet-500" />}><DataTable table={t} /></Card>
            ))}

            {actions.length > 0 && (
                <Card title="Next steps" icon={<ListChecks size={16} className="text-emerald-500" />} action={<span className="text-xs text-slate-500 dark:text-slate-400">{actions.filter((_, i) => done.includes(`a${i}`)).length}/{actions.length} done</span>}>
                    {actions.map((a, i) => (
                        <CheckRow key={i} done={done.includes(`a${i}`)} onClick={() => update({ done: toggle(done, `a${i}`) })} meta={<span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${PRIORITY[a.priority] || PRIORITY.medium}`}>{a.priority}</span>}>
                            <span className="font-medium">{a.title}</span>{a.detail && <span className="mt-0.5 block text-[13px] text-slate-500 dark:text-slate-400">{a.detail}</span>}
                        </CheckRow>
                    ))}
                </Card>
            )}
        </div>
    )
}

/* ───────── slide decks ───────── */

type Slide = { title: string; points: string[]; notes: string; visual: string }

export function SlidesView({ output }: ResultProps) {
    const slides: Slide[] = output.slides || []
    const [at, setAt] = useState(0) // 0 is the cover
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState('')
    const last = slides.length
    const slide = slides[at - 1]

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if ((e.target as HTMLElement)?.closest?.('input, textarea, select')) return
            if (e.key === 'ArrowRight') setAt(i => Math.min(last, i + 1))
            if (e.key === 'ArrowLeft') setAt(i => Math.max(0, i - 1))
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [last])

    const powerpoint = async () => {
        setBusy(true); setError('')
        try {
            const r = await fetch('/api/agent-tools/pptx', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: output.title, subtitle: output.subtitle, slides }) })
            if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || 'Could not create the PowerPoint file.')
            const url = URL.createObjectURL(await r.blob())
            const a = document.createElement('a')
            a.href = url; a.download = `${fileName(output.title || 'slides')}.pptx`; a.click()
            setTimeout(() => URL.revokeObjectURL(url), 1000)
        } catch (e) { setError((e as Error).message) } finally { setBusy(false) }
    }

    const outline = `# ${output.title}\n\n${slides.map((s, i) => `## ${i + 1}. ${s.title}\n${s.points.map(p => `- ${p}`).join('\n')}\n\nNotes: ${s.notes}`).join('\n\n')}`
    const arrow = 'flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5'

    return (
        <div className="space-y-5">
            <Card
                title={`${slides.length + 1} slides${output.audience ? ` · ${output.audience}` : ''}`} icon={<Presentation size={16} className="text-fuchsia-500" />}
                action={<div className="flex gap-2"><CopyButton text={outline} label="Copy outline" /><button onClick={powerpoint} disabled={busy} className={btn}>{busy ? <Loader2 size={13} className="animate-spin" /> : <Download size={13} />}PowerPoint</button></div>}
            >
                {error && <p role="alert" className="mb-3 text-sm text-rose-600 dark:text-rose-300">{error}</p>}
                <div className="flex min-h-[300px] flex-col justify-center overflow-hidden rounded-xl bg-gradient-to-br from-[#14103a] to-[#2b1a63] p-6 text-white sm:aspect-video sm:p-10" aria-live="polite">
                    {slide ? (
                        <>
                            <h3 className="text-xl font-bold sm:text-[28px] sm:leading-tight">{slide.title}</h3>
                            <ul className="mt-5 space-y-2.5">
                                {slide.points.map((p, i) => <li key={i} className="flex gap-3 text-[14px] leading-snug text-white/90 sm:text-[17px]"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />{p}</li>)}
                            </ul>
                        </>
                    ) : (
                        <>
                            <h3 className="text-2xl font-bold sm:text-4xl sm:leading-tight">{output.title}</h3>
                            {output.subtitle && <p className="mt-3 text-white/75 sm:text-lg">{output.subtitle}</p>}
                        </>
                    )}
                </div>
                <div className="mt-4 flex items-center justify-center gap-4">
                    <button onClick={() => setAt(i => i - 1)} disabled={at === 0} className={arrow} aria-label="Previous slide"><ChevronLeft size={18} /></button>
                    <span className="text-sm tabular-nums text-slate-500 dark:text-slate-400">{at + 1} / {last + 1}</span>
                    <button onClick={() => setAt(i => i + 1)} disabled={at === last} className={arrow} aria-label="Next slide"><ChevronRight size={18} /></button>
                </div>
                {slide && (
                    <div className="mt-4 grid gap-3 text-[14px] leading-relaxed text-slate-700 md:grid-cols-[2fr_1fr] dark:text-slate-300">
                        <div className="rounded-xl bg-slate-50 p-4 dark:bg-white/[0.04]"><p className="mb-1 text-xs font-semibold text-slate-500 dark:text-slate-400">Speaker notes</p>{slide.notes || 'No notes for this slide.'}</div>
                        <div className="rounded-xl bg-slate-50 p-4 dark:bg-white/[0.04]"><p className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400"><ImageIcon size={13} />Picture idea</p>{slide.visual || '–'}</div>
                    </div>
                )}
            </Card>
            <Card title="All slides">
                <ol className="grid gap-1.5 sm:grid-cols-2">
                    {slides.map((s, i) => (
                        <li key={i}><button onClick={() => setAt(i + 1)} className={`flex w-full gap-3 rounded-lg px-3 py-2 text-left text-[13.5px] ${at === i + 1 ? 'bg-violet-50 font-medium text-violet-700 dark:bg-violet-500/15 dark:text-violet-200' : 'text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-white/5'}`}><span className="tabular-nums text-slate-400">{i + 2}</span>{s.title}</button></li>
                    ))}
                </ol>
            </Card>
            {output.questions?.length > 0 && <Card title="Questions you may get" icon={<MessageCircleQuestion size={16} className="text-blue-500" />}><Bullets items={output.questions} /></Card>}
        </div>
    )
}

/* ───────── question paper ───────── */

type Question = { question: string; options: string[]; answer: number; explanation: string; topic: string }
const letter = (i: number) => String.fromCharCode(65 + i)

export function PaperView({ output, input }: ResultProps) {
    const [answers, setAnswers] = useState(false)
    const questions: Question[] = output.questions || []
    const heading = output.title || input.subject

    const paper = () => downloadWord(`${heading} question paper`, `<h1>${esc(heading)}</h1><p>Time: ${output.minutes} minutes &nbsp;&nbsp; Marks: ${questions.length} &nbsp;&nbsp; Name: ____________________ &nbsp;&nbsp; Roll no: ________</p>${questions.map((q, i) => `<p><b>${i + 1}. ${esc(q.question)}</b><br>${q.options.map((o, k) => `(${letter(k)}) ${esc(o)}`).join('<br>')}</p>`).join('')}`)
    const key = () => downloadWord(`${heading} answer key`, `<h1>${esc(heading)}: answer key</h1>${questions.map((q, i) => `<p><b>${i + 1}. (${letter(q.answer)}) ${esc(q.options[q.answer] || '')}</b><br>${esc(q.explanation)}</p>`).join('')}`)

    return (
        <div className="space-y-5">
            <Card title={`${questions.length} questions · ${output.minutes} minutes`} icon={<FileText size={16} className="text-blue-500" />}>
                <div className="flex flex-wrap gap-2">
                    <button onClick={() => setAnswers(a => !a)} className={btn} aria-pressed={answers}>{answers ? <EyeOff size={13} /> : <Eye size={13} />}{answers ? 'Hide answers' : 'Show answers'}</button>
                    <button onClick={paper} className={btn}><Download size={13} />Question paper (Word)</button>
                    <button onClick={key} className={btn}><Download size={13} />Answer key (Word)</button>
                </div>
                <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">{output.checked ? 'Each answer was solved a second time by AI and matched. ' : ''}Please read the questions and answers once before you give them to students.</p>
            </Card>
            <Card>
                <ol className="space-y-6">
                    {questions.map((q, i) => (
                        <li key={i} className="text-[14.5px]">
                            <p className="font-medium text-slate-900 dark:text-white">{i + 1}. {q.question}</p>
                            <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
                                {q.options.map((o, k) => (
                                    <li key={k} className={`rounded-lg px-3 py-1.5 ${answers && k === q.answer ? 'bg-emerald-50 font-medium text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-200' : 'text-slate-700 dark:text-slate-300'}`}>({letter(k)}) {o}{answers && k === q.answer && ' ✓'}</li>
                                ))}
                            </ul>
                            {answers && q.explanation && <p className="mt-2 text-[13px] text-slate-500 dark:text-slate-400">{q.explanation}</p>}
                        </li>
                    ))}
                </ol>
            </Card>
        </div>
    )
}

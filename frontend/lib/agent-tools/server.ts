// Server-only module: imported by API routes only (holds the OpenRouter key usage).
import { setDefaultResultOrder } from 'node:dns'
import { z } from 'zod'
import type { AgentToolId, DeadlineInput } from './config'

// Some networks publish IPv6 addresses they cannot route (OpenAlex, OpenRouter), which makes Node's
// fetch hang until "connect timeout". Prefer IPv4 for this server process.
setDefaultResultOrder('ipv4first')

/* ───────────────────────── LLM ───────────────────────── */

const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions'
const MODEL = process.env.AGENT_TOOLS_MODEL || 'openrouter/free'

export class AgentError extends Error {
    constructor(message: string, public status = 500) { super(message) }
}

async function callLLM(system: string, user: string, maxTokens: number): Promise<{ text: string; model: string }> {
    const key = process.env.OPENROUTER_API_KEY?.trim()
    if (!key) throw new AgentError('AI is not configured: OPENROUTER_API_KEY is missing in frontend/.env.local.', 500)

    // The free router picks a model per request; a dropped connection, a busy model (429/5xx) or a very
    // slow model is retried, which usually lands on a faster one.
    let lastErr = ''
    for (let attempt = 0; attempt < 3; attempt++) {
        try {
            const res = await fetch(OPENROUTER_URL, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${key}`,
                    'Content-Type': 'application/json',
                    'HTTP-Referer': 'https://indusai.app',
                    'X-Title': 'IndusAI Agents',
                },
                body: JSON.stringify({
                    model: MODEL,
                    max_tokens: maxTokens,
                    temperature: 0.4,
                    messages: [{ role: 'system', content: system }, { role: 'user', content: user }],
                }),
                signal: AbortSignal.timeout(75_000),
            })
            const data = await res.json().catch(() => ({}))
            if (res.status === 401 || res.status === 403) throw new AgentError('The AI key was rejected. Check OPENROUTER_API_KEY.', 502)
            if (!res.ok || data.error) {
                lastErr = data?.error?.message || `AI service returned ${res.status}`
                if (res.status === 429 || res.status >= 500 || data.error) { await new Promise(r => setTimeout(r, 1500 * (attempt + 1))); continue }
                throw new AgentError(`AI service error: ${lastErr}`, 502)
            }
            const text: string = data?.choices?.[0]?.message?.content ?? ''
            if (!text.trim()) { lastErr = 'empty reply'; continue }
            return { text, model: data?.model || MODEL }
        } catch (e) {
            if (e instanceof AgentError) throw e
            lastErr = (e as Error).name === 'TimeoutError' ? 'the model took too long' : (e as Error).message
            console.warn(`AI call attempt ${attempt + 1} failed: ${lastErr}`)
        }
    }
    const network = /fetch failed|ECONN|ENOTFOUND|ETIMEDOUT|socket/i.test(lastErr)
    throw new AgentError(network
        ? 'Could not reach the AI service. Check your internet connection and try again.'
        : `The free AI models are busy right now (${lastErr}). Please try again in a minute.`, 503)
}

/** Pull the first JSON object out of a model reply, tolerating fences, prose and trailing commas. */
export function extractJson(text: string): unknown {
    let t = text.replace(/<think>[\s\S]*?<\/think>/gi, '').trim()
    const fence = t.match(/```(?:json)?\s*([\s\S]*?)```/i)
    if (fence) t = fence[1].trim()
    const start = t.indexOf('{')
    const end = t.lastIndexOf('}')
    if (start === -1 || end <= start) throw new Error('no JSON object in reply')
    const body = t.slice(start, end + 1)
    try {
        return JSON.parse(body)
    } catch {
        // common repairs: trailing commas, smart quotes, raw newlines inside strings
        const repaired = body
            .replace(/,\s*([}\]])/g, '$1')
            .replace(/[“”]/g, '"')
            .replace(/"(?:[^"\\]|\\.)*"/g, s => s.replace(/\n/g, '\\n').replace(/\t/g, '\\t'))
        return JSON.parse(repaired)
    }
}

/** Ask for JSON, validate with zod, retry when the model wanders off. */
async function askJson<T>(opts: {
    system: string
    user: string
    schema: z.ZodType<T, z.ZodTypeDef, any>
    maxTokens?: number
    isUsable?: (v: T) => boolean
}): Promise<{ value: T; model: string }> {
    const system = `${opts.system}\n\nRespond with ONE valid JSON object only. No markdown fences, no commentary before or after.`
    let lastErr = 'unknown error'
    for (let attempt = 0; attempt < 2; attempt++) {
        const { text, model } = await callLLM(
            system,
            attempt === 0 ? opts.user : `${opts.user}\n\nIMPORTANT: your previous reply was not valid JSON for the required shape (${lastErr}). Return only the JSON object.`,
            opts.maxTokens ?? 4000,
        )
        try {
            const parsed = opts.schema.safeParse(extractJson(text))
            if (!parsed.success) { lastErr = parsed.error.issues[0]?.message || 'shape mismatch'; continue }
            if (opts.isUsable && !opts.isUsable(parsed.data)) { lastErr = 'response was empty or incomplete'; continue }
            return { value: parsed.data, model }
        } catch (e) {
            lastErr = (e as Error).message
        }
    }
    throw new AgentError('The AI could not produce a complete result. Please try again.', 502)
}

/** Parse "=== FILE: path ===" + fenced code blocks from a plain-text model reply. */
export function parseFileBlocks(text: string) {
    const out: { path: string; language: string; content: string }[] = []
    const clean = text.replace(/<think>[\s\S]*?<\/think>/gi, '')
    const re = /===\s*FILE:\s*(.+?)\s*===\s*```([\w+#.-]*)[^\n]*\n([\s\S]*?)```/g
    let m: RegExpExecArray | null
    while ((m = re.exec(clean))) {
        const path = m[1].trim().replace(/^[`'"]|[`'"]$/g, '')
        const ext = path.split('.').pop()?.toLowerCase() || ''
        const content = m[3].replace(/\s+$/, '') + '\n'
        if (content.trim()) out.push({ path, language: m[2] || ext, content })
    }
    return out.slice(0, 6)
}

/* ───────────────────────── lenient schema helpers ───────────────────────── */

const str = (d = '') => z.preprocess(v => (v == null ? d : typeof v === 'string' ? v : String(v)), z.string())
const num = (d = 0) => z.preprocess(v => { const n = Number(v); return Number.isFinite(n) ? n : d }, z.number())
const arr = <T extends z.ZodTypeAny>(item: T) => z.preprocess(v => (Array.isArray(v) ? v : []), z.array(item))
const strArr = arr(str())

const Flashcard = z.object({ q: str(), a: str() })

/** MCQ answers come back as 0-3, 1-4, "B" or the option text: normalise to a 0-based index. */
const Mcq = z.object({
    question: str(),
    options: strArr,
    answer: z.unknown(),
    explanation: str(),
    topic: str(),
}).transform(q => {
    const opts = q.options.slice(0, 6)
    let idx = -1
    const a = q.answer
    if (typeof a === 'number') idx = a >= 0 && a < opts.length ? a : a - 1
    else if (typeof a === 'string') {
        const s = a.trim()
        if (/^[A-Fa-f]$/.test(s)) idx = s.toUpperCase().charCodeAt(0) - 65
        else if (/^\d+$/.test(s)) { const n = Number(s); idx = n < opts.length ? n : n - 1 }
        else idx = opts.findIndex(o => o.trim().toLowerCase() === s.replace(/^[A-F][).:]\s*/i, '').toLowerCase())
    }
    return { question: q.question, options: opts.map(o => o.replace(/^[A-F][).:]\s+/, '')), answer: idx, explanation: q.explanation, topic: q.topic }
})
const validMcqs = (qs: { question: string; options: string[]; answer: number }[]) =>
    qs.filter(q => q.question && q.options.length >= 2 && q.answer >= 0 && q.answer < q.options.length)

/* ───────────────────────── academic sources (OpenAlex, Crossref fallback) ───────────────────────── */

export type Paper = {
    id: string
    title: string
    authors: string[]
    year: number | null
    venue: string
    doi: string
    url: string
    citedBy: number
    abstract: string
    references: string[]
}

const UA = { 'User-Agent': 'IndusAI-Agents/1.0' }

function rebuildAbstract(inv: Record<string, number[]> | null | undefined) {
    if (!inv) return ''
    const words: string[] = []
    for (const [w, positions] of Object.entries(inv)) for (const p of positions) words[p] = w
    return words.filter(Boolean).join(' ').slice(0, 900)
}

async function fetchSearch(url: string): Promise<Response> {
    let last: unknown
    for (let i = 0; i < 2; i++) {
        try { return await fetch(url, { headers: UA, signal: AbortSignal.timeout(20_000) }) } catch (e) {
            last = e
            const c = (e as any)?.cause
            console.warn(`Search request failed (${new URL(url).host}): ${(e as Error).message} ${c?.code || c?.message || ''}`)
        }
    }
    throw last
}

export async function searchPapers(query: string, count: number, fromYear?: number, toYear?: number): Promise<Paper[]> {
    const filters = ['type:article|review|preprint|book-chapter']
    if (fromYear) filters.push(`from_publication_date:${fromYear}-01-01`)
    if (toYear) filters.push(`to_publication_date:${toYear}-12-31`)
    const params = new URLSearchParams({
        search: query.slice(0, 300),
        filter: filters.join(','),
        'per-page': String(Math.min(Math.max(count, 1), 25)),
        select: 'id,doi,display_name,publication_year,authorships,primary_location,cited_by_count,abstract_inverted_index,referenced_works',
    })
    if (process.env.OPENALEX_API_KEY) params.set('api_key', process.env.OPENALEX_API_KEY)
    try {
        const res = await fetchSearch(`https://api.openalex.org/works?${params}`)
        if (!res.ok) throw new Error(`OpenAlex ${res.status}`)
        const data = await res.json()
        const papers: Paper[] = (data.results || []).map((w: any) => ({
            id: String(w.id || '').replace('https://openalex.org/', ''),
            title: w.display_name || 'Untitled',
            authors: (w.authorships || []).map((a: any) => a?.author?.display_name).filter(Boolean).slice(0, 8),
            year: w.publication_year ?? null,
            venue: w.primary_location?.source?.display_name || '',
            doi: (w.doi || '').replace('https://doi.org/', ''),
            url: w.doi || w.primary_location?.landing_page_url || w.id,
            citedBy: w.cited_by_count || 0,
            abstract: rebuildAbstract(w.abstract_inverted_index),
            references: (w.referenced_works || []).map((r: string) => r.replace('https://openalex.org/', '')),
        }))
        if (papers.length) return papers
    } catch (e) {
        console.warn('OpenAlex search failed, trying Crossref:', (e as Error).message)
    }
    // Fallback: Crossref (no citation links)
    const cr = new URLSearchParams({ query: query.slice(0, 300), rows: String(Math.min(count, 20)), select: 'DOI,title,author,issued,container-title,is-referenced-by-count,abstract,URL' })
    if (fromYear || toYear) cr.set('filter', [fromYear && `from-pub-date:${fromYear}`, toYear && `until-pub-date:${toYear}`].filter(Boolean).join(','))
    const res = await fetchSearch(`https://api.crossref.org/works?${cr}`)
        .catch(() => { throw new AgentError('Could not reach the academic search services. Check your internet connection and try again.', 503) })
    if (!res.ok) throw new AgentError('Could not reach the academic search services. Please try again in a minute.', 502)
    const data = await res.json()
    return (data.message?.items || []).map((w: any, i: number) => ({
        id: `CR${i + 1}`,
        title: w.title?.[0] || 'Untitled',
        authors: (w.author || []).map((a: any) => [a.given, a.family].filter(Boolean).join(' ')).filter(Boolean).slice(0, 8),
        year: w.issued?.['date-parts']?.[0]?.[0] ?? null,
        venue: w['container-title']?.[0] || '',
        doi: w.DOI || '',
        url: w.URL || (w.DOI ? `https://doi.org/${w.DOI}` : ''),
        citedBy: w['is-referenced-by-count'] || 0,
        abstract: String(w.abstract || '').replace(/<[^>]+>/g, '').slice(0, 900),
        references: [],
    }))
}

/* ───────────────────────── citation formatting ───────────────────────── */

const lastName = (full: string) => full.trim().split(/\s+/).slice(-1)[0] || full
const initials = (full: string) => full.trim().split(/\s+/).slice(0, -1).map(p => `${p[0]}.`).join(' ')

export function formatReference(p: Paper, style: string, n: number) {
    const year = p.year ?? 'n.d.'
    const doi = p.doi ? `https://doi.org/${p.doi}` : p.url
    const a = p.authors
    if (style === 'IEEE') {
        const names = a.slice(0, 6).map(x => `${initials(x)} ${lastName(x)}`.trim()).join(', ') + (a.length > 6 ? ', et al.' : '')
        return `[${n}] ${names || 'Anon.'}, "${p.title}," ${p.venue ? `*${p.venue}*, ` : ''}${year}. ${doi ? `doi: ${p.doi || doi}` : ''}`.trim()
    }
    if (style === 'MLA') {
        const names = a.length === 0 ? '' : a.length === 1 ? `${lastName(a[0])}, ${a[0].split(' ').slice(0, -1).join(' ')}` : a.length === 2 ? `${lastName(a[0])}, ${a[0].split(' ').slice(0, -1).join(' ')}, and ${a[1]}` : `${lastName(a[0])}, ${a[0].split(' ').slice(0, -1).join(' ')}, et al.`
        return `${names ? `${names}. ` : ''}"${p.title}." ${p.venue ? `*${p.venue}*, ` : ''}${year}${doi ? `, ${doi}` : ''}.`
    }
    // APA & Harvard
    const names = a.length === 0 ? '' : a.slice(0, 20).map(x => `${lastName(x)}, ${initials(x)}`.trim()).join(', ').replace(/, ([^,]+)$/, a.length > 1 ? ', & $1' : ', $1')
    if (style === 'Harvard') return `${names || 'Anon.'} (${year}) '${p.title}', ${p.venue ? `*${p.venue}*` : ''}. ${doi ? `Available at: ${doi}` : ''}`.trim()
    return `${names || 'Anon.'} (${year}). ${p.title}. ${p.venue ? `*${p.venue}*. ` : ''}${doi}`.trim()
}

function inText(p: Paper, style: string, n: number) {
    if (style === 'IEEE') return `[${n}]`
    const a = p.authors
    const who = a.length === 0 ? 'Anon.' : a.length === 1 ? lastName(a[0]) : a.length === 2 ? `${lastName(a[0])} & ${lastName(a[1])}` : `${lastName(a[0])} et al.`
    if (style === 'MLA') return `(${who.replace(' & ', ' and ')})`
    return `(${who}, ${p.year ?? 'n.d.'})`
}

/* ───────────────────────── scheduling (deterministic) ───────────────────────── */

type ScheduledBlock = { deadline: number; title: string; hours: number }
const iso = (d: Date) => d.toISOString().slice(0, 10)

export function autoSchedule(deadlines: DeadlineInput[], startDate: string, hoursPerDay: number, restDay: number | null) {
    const prioRank = { high: 0, medium: 1, low: 2 } as const
    const items = deadlines
        .map((d, i) => ({ ...d, i, remaining: Math.max(0.5, d.hours) }))
        .sort((x, y) => x.date.localeCompare(y.date) || prioRank[x.priority] - prioRank[y.priority])
    const last = items.reduce((m, d) => (d.date > m ? d.date : m), startDate)
    const days: { date: string; blocks: ScheduledBlock[]; rest: boolean }[] = []
    const warnings: string[] = []

    for (let d = new Date(`${startDate}T00:00:00Z`); iso(d) <= last && days.length < 120; d.setUTCDate(d.getUTCDate() + 1)) {
        const date = iso(d)
        const rest = restDay !== null && d.getUTCDay() === restDay
        const blocks: ScheduledBlock[] = []
        let cap = rest ? 0 : hoursPerDay
        // earliest-deadline-first; work for a deadline happens before its due date (or on it if nothing earlier is free)
        for (const it of items) {
            if (cap <= 0) break
            if (it.remaining <= 0 || date > it.date) continue
            if (date === it.date && it.remaining > 0 && items.some(o => o !== it && o.remaining > 0 && o.date < it.date)) continue
            const h = Math.min(it.remaining, cap, Math.max(1, Math.round(hoursPerDay * 0.75 * 2) / 2))
            blocks.push({ deadline: it.i, title: it.title, hours: Math.round(h * 2) / 2 })
            it.remaining -= h
            cap -= h
        }
        days.push({ date, blocks, rest })
    }
    for (const it of items) {
        if (it.remaining > 0.25) warnings.push(`"${it.title}" needs about ${Math.ceil(it.remaining)} more hour(s) than fit before ${it.date}. Add free hours, start earlier or lower the scope.`)
    }
    return { days, warnings }
}

/* ───────────────────────── per-tool runners ───────────────────────── */

type Input = Record<string, any>
export type RunResult = { title: string; output: unknown; model: string }

const LEVEL_TEXT: Record<string, string> = {
    school: 'a school student (Class 9-12)', undergraduate: 'an undergraduate student',
    postgraduate: 'a postgraduate student', competitive: 'a student preparing for a competitive exam in India',
}
const clip = (s: unknown, n: number) => String(s ?? '').slice(0, n)
const intIn = (v: unknown, lo: number, hi: number, d: number) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d }

const req = (input: Input, ...keys: string[]) => {
    for (const k of keys) if (!String(input[k] ?? '').trim()) throw new AgentError(`Please fill in "${k}".`, 400)
}

export async function runAgentTool(tool: AgentToolId, input: Input): Promise<RunResult> {
    switch (tool) {
        case 'exam-prep': {
            req(input, 'subject', 'syllabus')
            const days = intIn(input.days, 1, 30, 7)
            const hours = intIn(input.hoursPerDay, 1, 14, 4)
            const system = `You are an expert exam coach for ${LEVEL_TEXT[input.level] || 'a student'}. You create realistic, specific study plans and accurate active-recall material.`
            const context = `Subject/exam: ${clip(input.subject, 200)}\nSyllabus:\n${clip(input.syllabus, 6000)}`
            // two smaller calls in parallel: free models are faster and more reliable on short outputs
            const [planR, packR] = await Promise.allSettled([
                askJson({
                    system,
                    user: `${context}

Create a ${days}-day plan with about ${hours} study hours per day (task minutes per day should add up to roughly ${hours * 60}). Cover every syllabus topic; keep the last day for revision and a full mock test.
Return JSON:
{"overview": "2-3 sentence strategy",
 "plan": [{"day": 1, "focus": "theme of the day", "tasks": [{"title": "specific task", "minutes": 60}]}]}
Give exactly ${days} days with 2-4 tasks each.`,
                    schema: z.object({
                        overview: str(),
                        plan: arr(z.object({ day: num(), focus: str(), tasks: arr(z.object({ title: str(), minutes: num(45) })) })),
                    }),
                    maxTokens: 2500,
                    isUsable: v => v.plan.length > 0,
                }),
                askJson({
                    system,
                    user: `${context}

Return JSON:
{"notes": [{"topic": "syllabus topic", "points": ["key fact/formula/definition"]}],
 "flashcards": [{"q": "question", "a": "short answer"}],
 "quiz": [{"question": "...", "options": ["A","B","C","D"], "answer": 0, "explanation": "one sentence", "topic": "topic"}]}
Give 3-5 recall points per topic, 10 flashcards and 8 quiz questions (answer = 0-based index of the correct option).`,
                    schema: z.object({ notes: arr(z.object({ topic: str(), points: strArr })), flashcards: arr(Flashcard), quiz: arr(Mcq) }),
                    maxTokens: 3500,
                    isUsable: v => v.flashcards.length > 0 && validMcqs(v.quiz).length > 0,
                }),
            ])
            // keep whatever half succeeded; only fail when both did
            if (planR.status === 'rejected' && packR.status === 'rejected') throw planR.reason
            const plan = planR.status === 'fulfilled' ? planR.value : null
            const pack = packR.status === 'fulfilled' ? packR.value : null
            const missing = [!plan && 'study plan', !pack && 'notes, flashcards and quiz'].filter(Boolean)
            return {
                title: clip(input.subject, 80),
                output: {
                    overview: plan?.value.overview || '', plan: plan?.value.plan || [],
                    notes: pack?.value.notes || [], flashcards: pack?.value.flashcards || [],
                    quiz: pack ? validMcqs(pack.value.quiz) : [],
                    ...(missing.length ? { partial: `The AI could not finish the ${missing.join(' or ')} this time. Use "New run" to try again.` } : {}),
                },
                model: (plan || pack)!.model,
            }
        }

        case 'tutor': {
            req(input, 'problem')
            const schema = z.object({
                topic: str(), diagnosis: str(), concepts: strArr, hints: strArr,
                practice: arr(z.object({ question: str(), answer: str(), hint: str() })),
                solution: strArr, finalAnswer: str(),
            })
            const { value, model } = await askJson({
                system: `You are a patient Socratic ${input.subject || 'STEM'} tutor for ${LEVEL_TEXT[input.level] || 'a student'}. You guide with hints first, and only give the full solution when asked. Use plain text with simple math notation (x^2, sqrt(), ∫).`,
                user: `Student's problem/doubt:
${clip(input.problem, 4000)}

Return JSON:
{"topic": "concept area",
 "diagnosis": "what the student is probably stuck on, in 2-3 sentences, addressed to the student",
 "concepts": ["concept the student needs", "..."],
 "hints": ["hint 1 (gentle nudge)", "hint 2 (more specific)", "hint 3", "hint 4 (almost there)"],
 "practice": [{"question": "a similar but simpler practice problem", "answer": "short final answer", "hint": "one hint"}],
 "solution": ["step 1 with reasoning", "step 2", "..."],
 "finalAnswer": "the final answer"}
Give 3-5 progressive hints that never reveal the final answer, and 2 practice problems.`,
                schema,
                maxTokens: 3500,
                isUsable: v => v.hints.length > 0 && v.solution.length > 0,
            })
            return { title: clip(input.problem, 70), output: value, model }
        }

        case 'research': {
            req(input, 'topic')
            const style = ['APA', 'MLA', 'IEEE', 'Harvard'].includes(input.citationStyle) ? input.citationStyle : 'APA'
            const words = intIn(input.words, 300, 3000, 1000)
            const papers = (await searchPapers(input.topic, 10)).filter(p => p.title)
            const sourceList = papers.map((p, i) => `[S${i + 1}] ${p.title} (${p.year ?? 'n.d.'}; ${p.authors.slice(0, 3).join(', ') || 'unknown authors'}; ${p.venue || 'n/a'}). Abstract: ${p.abstract.slice(0, 450) || 'not available'}`).join('\n')
            const schema = z.object({
                title: str(), thesis: str(),
                outline: arr(z.object({ heading: str(), points: strArr })),
                draft: arr(z.object({ heading: str(), content: str() })),
                audit: arr(z.object({ check: str(), status: str('pass'), note: str() })),
            })
            const { value, model } = await askJson({
                system: `You are an academic writing assistant for ${LEVEL_TEXT[input.level] || 'a student'}. You write original, well-structured prose and only cite the numbered sources you are given, using markers like [S1]. Never invent sources.`,
                user: `Write a ${input.type || 'essay'} of about ${words} words on: "${clip(input.topic, 300)}".
${input.instructions ? `Extra instructions: ${clip(input.instructions, 1500)}\n` : ''}
Available sources (cite only these, with markers like [S2]):
${sourceList || '(no sources found — write without citations and say so in the audit)'}

Return JSON:
{"title": "...", "thesis": "one-sentence thesis",
 "outline": [{"heading": "Introduction", "points": ["..."]}],
 "draft": [{"heading": "Introduction", "content": "full paragraphs with [S1]-style citations"}],
 "audit": [{"check": "Clear thesis", "status": "pass|warn", "note": "short note"}]}
The draft sections together should be close to ${words} words. Include 5-7 audit checks (thesis, structure, evidence, citations, originality, word count, conclusion).`,
                schema,
                maxTokens: Math.min(8000, 2500 + Math.round(words * 2.2)),
                isUsable: v => v.draft.length > 0,
            })
            // turn [S#] markers into the chosen citation style and build the reference list from real metadata
            const used: number[] = []
            const cite = (s: string) => s.replace(/\[S(\d+)\]/g, (_m, d) => {
                const k = Number(d) - 1
                const p = papers[k]
                if (!p) return ''
                if (!used.includes(k)) used.push(k)
                return inText(p, style, style === 'IEEE' ? used.indexOf(k) + 1 : k + 1)
            })
            const draft = value.draft.map(s => ({ heading: s.heading, content: cite(s.content) }))
            const order = used.length ? used : papers.map((_, i) => i).slice(0, 6)
            const references = order.map((k, n) => formatReference(papers[k], style, n + 1))
            const refs = style === 'IEEE' ? references : [...references].sort((a, b) => a.localeCompare(b))
            const wordCount = draft.reduce((n, s) => n + s.content.split(/\s+/).filter(Boolean).length, 0)
            return {
                title: value.title || clip(input.topic, 80),
                output: {
                    ...value, draft, references: refs, style, wordCount, targetWords: words,
                    sources: papers.map((p, i) => ({ ...p, cited: used.includes(i) })),
                },
                model,
            }
        }

        case 'literature': {
            req(input, 'question')
            const count = intIn(input.count, 5, 20, 12)
            const from = intIn(input.fromYear, 1950, 2026, 2015)
            const to = intIn(input.toYear, from, 2026, 2026)
            const papers = await searchPapers(input.question, count, from, to)
            if (!papers.length) throw new AgentError('No papers found for this question and year range. Try broader keywords or a wider range.', 404)
            const ids = new Set(papers.map(p => p.id))
            const links = papers.flatMap(p => p.references.filter(r => ids.has(r)).map(r => ({ from: p.id, to: r })))
            const list = papers.map(p => `${p.id} | ${p.title} (${p.year ?? 'n.d.'}) | cited ${p.citedBy}x | ${p.abstract.slice(0, 500) || 'no abstract'}`).join('\n')
            const schema = z.object({
                summary: str(),
                themes: arr(z.object({ name: str(), description: str(), paperIds: strArr })),
                insights: arr(z.object({ paperId: str(), insight: str() })),
                gaps: strArr,
                nextSteps: strArr,
            })
            const { value, model } = await askJson({
                system: 'You are a meticulous research librarian and thesis advisor. You only make claims supported by the paper titles and abstracts you are given.',
                user: `Research question: ${clip(input.question, 600)}

Papers (id | title (year) | citations | abstract):
${list}

Return JSON:
{"summary": "4-6 sentence synthesis of what this literature says about the question",
 "themes": [{"name": "theme", "description": "2 sentences", "paperIds": ["W123"]}],
 "insights": [{"paperId": "W123", "insight": "one-sentence key finding relevant to the question"}],
 "gaps": ["open research gap"],
 "nextSteps": ["concrete suggestion for the student's thesis"]}
Use 3-5 themes; every paper should belong to at least one theme; give an insight for every paper id; 3-5 gaps.`,
                schema,
                maxTokens: 5000,
                isUsable: v => v.themes.length > 0,
            })
            return {
                title: clip(input.question, 80),
                output: { ...value, papers: papers.map(({ references: _r, ...p }) => p), links, range: [from, to] },
                model,
            }
        }

        case 'notes': {
            req(input, 'title', 'material')
            const material = clip(input.material, 16000)
            if (material.trim().split(/\s+/).length < 40) throw new AgentError('Please add more material (at least a paragraph or two) so the notes are useful.', 400)
            const style = input.style === 'concise' ? 'concise, bullet-only' : input.style === 'exam' ? 'exam-focused, highlighting definitions, formulas and likely questions' : 'detailed but well organised'
            const schema = z.object({
                summary: str(),
                sections: arr(z.object({ heading: str(), points: strArr })),
                keyTerms: arr(z.object({ term: str(), definition: str() })),
                concepts: z.preprocess(v => v ?? {}, z.object({
                    nodes: arr(z.object({ id: str(), label: str() })),
                    links: arr(z.object({ from: str(), to: str(), label: str() })),
                })),
                flashcards: arr(Flashcard),
                recallQuestions: strArr,
            })
            const { value, model } = await askJson({
                system: 'You are an expert note-taker who turns raw lecture material into accurate study notes. Use only information present in the material.',
                user: `Title: ${clip(input.title, 200)}
Style: ${style}
Material:
"""
${material}
"""

Return JSON:
{"summary": "3-4 sentence summary",
 "sections": [{"heading": "...", "points": ["..."]}],
 "keyTerms": [{"term": "...", "definition": "..."}],
 "concepts": {"nodes": [{"id": "c1", "label": "short concept"}], "links": [{"from": "c1", "to": "c2", "label": "short relation"}]},
 "flashcards": [{"q": "...", "a": "..."}],
 "recallQuestions": ["open question to test understanding"]}
Make 6-12 concept nodes (c1 is the central idea), 8-12 flashcards and 5-8 recall questions.`,
                schema,
                maxTokens: 5000,
                isUsable: v => v.sections.length > 0,
            })
            return { title: clip(input.title, 80), output: value, model }
        }

        case 'mock-exam': {
            req(input, 'subject', 'topics')
            const count = intIn(input.count, 5, 20, 10)
            const minutes = intIn(input.minutes, 5, 120, 15)
            const schema = z.object({
                title: str(),
                questions: arr(Mcq),
                rubric: arr(z.object({ criterion: str(), description: str() })),
            })
            const { value, model } = await askJson({
                system: 'You are a strict, accurate examiner who writes unambiguous multiple-choice questions with exactly one correct option.',
                user: `Subject/exam: ${clip(input.subject, 200)}
Topics:
${clip(input.topics, 3000)}
Difficulty: ${input.difficulty || 'medium'}

Return JSON:
{"title": "exam title",
 "questions": [{"question": "...", "options": ["...","...","...","..."], "answer": 0, "explanation": "why the answer is correct", "topic": "which topic from the list"}],
 "rubric": [{"criterion": "...", "description": "how performance is judged"}]}
Write exactly ${count} questions with 4 options each, answer = 0-based index of the correct option, spread across all topics, and 3-4 rubric criteria.`,
                schema,
                maxTokens: Math.min(8000, 900 + count * 320),
                isUsable: v => validMcqs(v.questions).length >= Math.max(3, Math.floor(count * 0.6)),
            })
            return { title: value.title || clip(input.subject, 80), output: { ...value, questions: validMcqs(value.questions), minutes }, model }
        }

        case 'code': {
            req(input, 'stack', 'requirements')
            const debug = input.mode === 'debug'
            const brief = debug
                ? `Stack: ${clip(input.stack, 200)}\nProblem description: ${clip(input.requirements, 2000)}\nCode / error:\n${clip(input.code, 8000) || '(no code given)'}`
                : `Stack: ${clip(input.stack, 200)}\nBuild this project: ${clip(input.requirements, 3000)}`
            const system = 'You are a senior software engineer and teacher. You write correct, runnable, well-commented code and explain it simply.'
            // 1) plan as JSON (no code inside, so it stays valid)
            const plan = await askJson({
                system,
                user: `${brief}

Return JSON:
{"summary": "${debug ? 'what was wrong, in one sentence' : 'one paragraph overview'}",
 "requirements": ["functional requirement"],
 "architecture": [{"name": "module/component", "responsibility": "..."}],
 "files": ["relative/path.ext"],
 "tests": [{"name": "test case", "description": "input → expected output"}],
 "runSteps": ["exact command or step to run it"],
 "debug": ${debug ? '{"rootCause": "...", "fix": "what changed", "explanation": "why it works, for a student"}' : 'null'}}
${debug ? 'List the corrected file(s) in "files".' : 'Plan at most 4 files including README.md and one test file.'}`,
                schema: z.object({
                    summary: str(), requirements: strArr,
                    architecture: arr(z.object({ name: str(), responsibility: str() })),
                    files: strArr,
                    tests: arr(z.object({ name: str(), description: str() })),
                    runSteps: strArr,
                    debug: z.preprocess(v => (v && typeof v === 'object' ? v : null), z.object({ rootCause: str(), fix: str(), explanation: str() }).nullable()),
                }),
                maxTokens: 2000,
                isUsable: v => v.files.length > 0,
            })
            // 2) code as plain text blocks, parsed by file markers
            const wanted = plan.value.files.slice(0, 4)
            let files: { path: string; language: string; content: string }[] = []
            for (let attempt = 0; attempt < 2 && files.length === 0; attempt++) {
                const { text } = await callLLM(system, `${brief}

Plan: ${plan.value.summary}
Write the complete content of these files: ${wanted.join(', ')}.
Output each file exactly like this and nothing else:
=== FILE: path/to/file.ext ===
\`\`\`language
full file content
\`\`\`
The code must be complete and runnable, not pseudocode.`, 6000)
                files = parseFileBlocks(text)
            }
            if (!files.length) throw new AgentError('The AI could not write the code this time. Please try again.', 502)
            return { title: clip(input.requirements, 70), output: { ...plan.value, files, mode: debug ? 'debug' : 'build' }, model: plan.model }
        }

        case 'schedule': {
            const deadlines: DeadlineInput[] = (Array.isArray(input.deadlines) ? input.deadlines : [])
                .map((d: any) => ({
                    title: clip(d?.title, 120).trim(),
                    date: /^\d{4}-\d{2}-\d{2}$/.test(d?.date) ? d.date : '',
                    hours: intIn(d?.hours, 1, 200, 4),
                    priority: ['high', 'medium', 'low'].includes(d?.priority) ? d.priority : 'medium',
                }))
                .filter((d: DeadlineInput) => d.title && d.date)
                .slice(0, 15)
            if (!deadlines.length) throw new AgentError('Add at least one deadline with a title and a date.', 400)
            const start = /^\d{4}-\d{2}-\d{2}$/.test(input.startDate) ? input.startDate : iso(new Date())
            if (deadlines.every(d => d.date < start)) throw new AgentError('All deadlines are before the start date.', 400)
            const hoursPerDay = intIn(input.hoursPerDay, 1, 14, 3)
            const restDay = input.restDay === '0' || input.restDay === '6' ? Number(input.restDay) : null
            const { days, warnings } = autoSchedule(deadlines, start, hoursPerDay, restDay)

            const schema = z.object({
                milestones: arr(z.object({ deadline: num(), steps: arr(z.object({ title: str(), share: num(25) })) })),
                dailyHabits: strArr,
                tips: strArr,
            })
            let plan: z.infer<typeof schema> = { milestones: [], dailyHabits: [], tips: [] }
            let model = 'scheduler'
            try {
                const r = await askJson({
                    system: 'You are a study coach who breaks work into clear milestones.',
                    user: `Deadlines (index: title, due date, estimated hours, priority):
${deadlines.map((d, i) => `${i}: ${d.title}, ${d.date}, ${d.hours}h, ${d.priority}`).join('\n')}
${input.goals ? `Other goals: ${clip(input.goals, 600)}` : ''}

Return JSON:
{"milestones": [{"deadline": 0, "steps": [{"title": "milestone", "share": 30}]}],
 "dailyHabits": ["small daily habit for the other goals"],
 "tips": ["specific tip for hitting these deadlines"]}
Give 3-5 ordered milestones per deadline whose share percentages add to 100.`,
                    schema,
                    maxTokens: 2500,
                    isUsable: v => v.milestones.length > 0,
                })
                plan = r.value
                model = r.model
            } catch (e) {
                console.warn('Milestone generation failed, using defaults:', (e as Error).message)
            }

            // attach a milestone name to every block based on how far through the deadline's hours it falls
            const done = deadlines.map(() => 0)
            const stepsFor = (i: number) => {
                const m = plan.milestones.find(x => x.deadline === i)?.steps.filter(s => s.title) ?? []
                return m.length ? m : [{ title: 'Research & plan', share: 25 }, { title: 'Main work', share: 50 }, { title: 'Review & polish', share: 25 }]
            }
            const total = deadlines.map(d => d.hours)
            const milestoneDates: { deadline: number; title: string; date: string }[] = []
            const scheduled = days.map(day => ({
                date: day.date,
                rest: day.rest,
                blocks: day.blocks.map((b, k) => {
                    const steps = stepsFor(b.deadline)
                    const sum = steps.reduce((n, s) => n + Math.max(1, s.share), 0)
                    const pos = done[b.deadline] / total[b.deadline]
                    let acc = 0
                    let step = steps[steps.length - 1]
                    for (const s of steps) { acc += Math.max(1, s.share) / sum; if (pos < acc - 1e-6) { step = s; break } }
                    done[b.deadline] += b.hours
                    const reached = steps.filter((_s, j) => {
                        const end = steps.slice(0, j + 1).reduce((n, x) => n + Math.max(1, x.share), 0) / sum
                        return pos < end && done[b.deadline] / total[b.deadline] >= end - 1e-6
                    })
                    reached.forEach(s => milestoneDates.push({ deadline: b.deadline, title: s.title, date: day.date }))
                    return { id: `${day.date}-${k}`, deadline: b.deadline, title: b.title, step: step.title, hours: b.hours }
                }),
            }))
            const reminders = [
                ...deadlines.map(d => {
                    const prev = new Date(`${d.date}T00:00:00Z`); prev.setUTCDate(prev.getUTCDate() - 1)
                    return { date: iso(prev) < start ? d.date : iso(prev), text: `${d.title} is due ${iso(prev) < start ? 'today' : 'tomorrow'} (${d.date}).` }
                }),
                ...milestoneDates.map(m => ({ date: m.date, text: `Milestone: ${m.title} for ${deadlines[m.deadline].title}` })),
            ].sort((a, b) => a.date.localeCompare(b.date))

            return {
                title: `${deadlines.length} deadline${deadlines.length > 1 ? 's' : ''} from ${start}`,
                output: { start, hoursPerDay, deadlines, days: scheduled, warnings, reminders, milestones: deadlines.map((_, i) => ({ deadline: i, steps: stepsFor(i) })), dailyHabits: plan.dailyHabits, tips: plan.tips },
                model,
            }
        }
    }
}

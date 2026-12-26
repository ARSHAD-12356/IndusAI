// Server-only module: imported by API routes only (holds the OpenRouter key usage).
import { setDefaultResultOrder } from 'node:dns'
import { jsonrepair } from 'jsonrepair'
import { z } from 'zod'
import { askGroq } from '@/lib/groq'
import type { BaseToolId, DeadlineInput } from './config'

// Some networks publish IPv6 addresses they cannot route (OpenAlex, OpenRouter), which makes Node's
// fetch hang until "connect timeout". Prefer IPv4 for this server process.
setDefaultResultOrder('ipv4first')

/* ───────────────────────── LLM ───────────────────────── */

const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions'
// Free models tried in order. Busy (429), failing or empty-reply models are skipped right away, so one slow
// or rate-limited model no longer sinks a run. Benchmarked Dec 2026: nemotron-3.5-super-vl answered a
// 5-day plan as valid JSON in ~20s; the rest are often rate-limited; openrouter/free works but is slow (~90s).
// Override with AGENT_TOOLS_MODELS="a,b,c" (or AGENT_TOOLS_MODEL for a single model).
const MODELS: string[] = (process.env.AGENT_TOOLS_MODELS || process.env.AGENT_TOOLS_MODEL ||
    'nvidia/nemotron-3.5-super-vl:free,z-ai/glm-5.3:free,google/gemma-4-31b-it:free,prime-intellect/intellect-4:free,recursive/flint-v1.1:free,openrouter/free')
    .split(',').map(m => m.trim()).filter(Boolean)

export class AgentError extends Error {
    constructor(message: string, public status = 500) { super(message) }
}

export const DAILY_LIMIT_MSG = "Today's free AI limit for IndusAI is used up. It is shared by every account, so another email will not help. It resets at 5:30 AM IST (midnight UTC). The site owner can add credits on OpenRouter to raise the limit."

/** Models that just returned 429 are rested for a minute so parallel calls don't keep hitting them. */
const restingUntil = new Map<string, number>()
/** Models whose endpoint refuses `reasoning: {enabled:false}`; they get low-effort reasoning + a bigger budget. */
const mustReason = new Set<string>()

type Reply = { ok: true; text: string; model: string } | { ok: false; err: string; status: number; finish?: string }

async function postChat(key: string, model: string, system: string, user: string, maxTokens: number): Promise<Reply> {
    const reason = mustReason.has(model)
    const res = await fetch(OPENROUTER_URL, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${key}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': 'https://indusai.app',
            'X-Title': 'IndusAI Agents',
        },
        body: JSON.stringify({
            model,
            // Free "thinking" models otherwise spend the whole token budget reasoning and return an empty
            // answer (finish_reason "length"). Turned off they answer in full and faster; models that insist
            // on reasoning get low effort and room for both the reasoning and the answer.
            max_tokens: reason ? maxTokens * 3 : maxTokens,
            reasoning: reason ? { effort: 'low', exclude: true } : { enabled: false },
            temperature: 0.4,
            messages: [{ role: 'system', content: system }, { role: 'user', content: user }],
        }),
        // the slow catch-all router gets more time than the specific models
        signal: AbortSignal.timeout(model === 'openrouter/free' ? 110_000 : 75_000),
    })
    const data = await res.json().catch(() => ({}))
    if (res.status === 401 || res.status === 403) throw new AgentError('The AI key was rejected. Check OPENROUTER_API_KEY.', 502)
    if (!res.ok || data.error) return { ok: false, err: data?.error?.message || `AI service returned ${res.status}`, status: res.status || 500 }
    const choice = data?.choices?.[0]
    const text: string = choice?.message?.content ?? ''
    if (!text.trim()) return { ok: false, err: 'empty reply', status: 200, finish: choice?.finish_reason }
    return { ok: true, text, model: data?.model || model }
}

/** OpenRouter's free models first; when they are out of quota or all busy, Groq (needs GROQ_API_KEY). */
async function callLLM(system: string, user: string, maxTokens: number): Promise<{ text: string; model: string }> {
    try { return await callOpenRouter(system, user, maxTokens) } catch (e) {
        if (!(e instanceof AgentError) || (e.status !== 429 && e.status !== 503)) throw e
        // Groq's free plan allows few tokens a minute, counting the prompt and the room asked for the answer
        const room = Math.max(1500, Math.min(maxTokens, 7500 - Math.ceil((system.length + user.length) / 3.5)))
        const got = await askGroq([{ role: 'system', content: system }, { role: 'user', content: user }], room, { timeoutMs: 60_000, first: 'openai/gpt-oss-120b' })
        if (got) return got
        throw e
    }
}

async function callOpenRouter(system: string, user: string, maxTokens: number): Promise<{ text: string; model: string }> {
    const key = process.env.OPENROUTER_API_KEY?.trim()
    if (!key) throw new AgentError('AI is not configured: OPENROUTER_API_KEY is missing in frontend/.env.local.', 500)

    const now = Date.now()
    const order = [...MODELS.filter(m => (restingUntil.get(m) ?? 0) < now), ...MODELS.filter(m => (restingUntil.get(m) ?? 0) >= now)]
    const started = Date.now()
    let lastErr = ''
    for (let attempt = 0; attempt < Math.max(order.length, 3) && Date.now() - started < 200_000; attempt++) {
        const model = order[attempt % order.length]
        try {
            let r = await postChat(key, model, system, user, maxTokens)
            // the endpoint refuses to turn reasoning off: remember that and ask again right away
            if (!r.ok && r.status === 400 && /reasoning is mandatory/i.test(r.err) && !mustReason.has(model)) {
                mustReason.add(model)
                r = await postChat(key, model, system, user, maxTokens)
            }
            if (r.ok) return { text: r.text, model: r.model }
            // the account's daily free quota is used up: every model will refuse, so stop now
            if (/free-models-per-day/i.test(r.err)) throw new AgentError(DAILY_LIMIT_MSG, 429)
            lastErr = r.err
            if (r.status === 429) restingUntil.set(model, Date.now() + 60_000)
            console.warn(`AI model ${model} failed (${r.status}${r.finish ? `, ${r.finish}` : ''}): ${r.err}`)
        } catch (e) {
            if (e instanceof AgentError) throw e
            lastErr = (e as Error).name === 'TimeoutError' ? 'the model took too long' : (e as Error).message
            console.warn(`AI model ${model} failed: ${lastErr}`)
            // a network blip fails every model instantly: wait a little before the next try
            if (/fetch failed|ECONN|ENOTFOUND|ETIMEDOUT|socket/i.test(lastErr)) await new Promise(r => setTimeout(r, 2500 * (attempt + 1)))
        }
    }
    const network = /fetch failed|ECONN|ENOTFOUND|ETIMEDOUT|socket/i.test(lastErr)
    throw new AgentError(network
        ? 'Could not reach the AI service. Check your internet connection and try again.'
        : `All free AI models are busy right now (${lastErr}). Please try again in a minute.`, 503)
}

/** Pull the first JSON object out of a model reply, tolerating fences, prose and trailing commas. */
export function extractJson(text: string): unknown {
    let t = text.replace(/<think>[\s\S]*?<\/think>/gi, '').trim()
    // Skip to a fence that opens before the JSON. Its end is not searched for: the strings inside the JSON
    // may hold code fences of their own, and the last "}" marks the end anyway.
    const fence = t.match(/```(?:json)?\s*(?=\{)/i)
    if (fence?.index !== undefined && !/\{\s*"/.test(t.slice(0, fence.index))) t = t.slice(fence.index + fence[0].length)
    const start = t.indexOf('{')
    if (start === -1) throw new Error('no JSON object in reply')
    const end = t.lastIndexOf('}')
    const body = end > start ? t.slice(start, end + 1) : t.slice(start)
    // common repairs: trailing commas, smart quotes, raw newlines inside strings
    const repair = (b: string) => b
        .replace(/,\s*([}\]])/g, '$1')
        .replace(/[“”]/g, '"')
        .replace(/"(?:[^"\\]|\\.)*"/g, s => s.replace(/\n/g, '\\n').replace(/\t/g, '\\t'))
    try { return JSON.parse(body) } catch { /* try repairs */ }
    try { return JSON.parse(repair(body)) } catch { /* maybe cut off */ }
    // The reply hit the token limit mid-way: keep everything up to the last complete value and close it.
    try { return JSON.parse(closeTruncatedJson(repair(t.slice(start)))) } catch { /* damaged in the middle */ }
    // Free models often leave quotes inside a string unescaped, or add a bracket too many.
    // Repair the text as sent: `repair` above would turn “ ” inside a string into real quotes.
    try { return JSON.parse(jsonrepair(body)) } catch { return JSON.parse(jsonrepair(balanced(body))) }
}

/** The first complete {...} of a text, without whatever follows it. */
function balanced(text: string): string {
    let depth = 0, inStr = false, esc = false
    for (let i = 0; i < text.length; i++) {
        const c = text[i]
        if (inStr) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inStr = false; continue }
        if (c === '"') inStr = true
        else if (c === '{' || c === '[') depth++
        else if ((c === '}' || c === ']') && --depth === 0) return text.slice(0, i + 1)
    }
    return text
}

/** Close a JSON text that was cut off: drop the unfinished tail, then add the missing ] and }. */
function closeTruncatedJson(text: string): string {
    const stack: string[] = []
    let inStr = false, esc = false, lastSafe = -1
    for (let i = 0; i < text.length; i++) {
        const c = text[i]
        if (inStr) {
            if (esc) esc = false
            else if (c === '\\') esc = true
            else if (c === '"') inStr = false
            continue
        }
        if (c === '"') inStr = true
        else if (c === '{' || c === '[') stack.push(c === '{' ? '}' : ']')
        else if (c === '}' || c === ']') { stack.pop(); lastSafe = i }
        else if (c === ',') lastSafe = i - 1
    }
    if (!stack.length) return text
    // re-scan up to the last point where a value had just finished, and close what is still open there
    const cut = text.slice(0, lastSafe + 1).replace(/,\s*$/, '')
    const open: string[] = []
    inStr = false; esc = false
    for (const c of cut) {
        if (inStr) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inStr = false; continue }
        if (c === '"') inStr = true
        else if (c === '{' || c === '[') open.push(c === '{' ? '}' : ']')
        else if (c === '}' || c === ']') open.pop()
    }
    return cut.replace(/[,:]\s*$/, '') + open.reverse().join('')
}

/** Ask for JSON, validate with zod, retry when the model wanders off. */
export async function askJson<T>(opts: {
    system: string
    user: string
    schema: z.ZodType<T, z.ZodTypeDef, any>
    maxTokens?: number
    isUsable?: (v: T) => boolean
}): Promise<{ value: T; model: string }> {
    const today = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' })
    const system = `${opts.system}\n\nToday is ${today}. Respond with ONE valid JSON object only. No markdown fences, no commentary before or after.`
    let lastErr = 'unknown error'
    for (let attempt = 0; attempt < 2; attempt++) {
        const { text, model } = await callLLM(
            system,
            attempt === 0 ? opts.user : `${opts.user}\n\nIMPORTANT: your previous reply was not valid JSON for the required shape (${lastErr}). Return only the JSON object.`,
            opts.maxTokens ?? 4000,
        )
        try {
            const parsed = opts.schema.safeParse(extractJson(text))
            if (!parsed.success) { lastErr = parsed.error.issues[0]?.message || 'shape mismatch'; console.warn(`AI JSON from ${model} rejected: ${lastErr}`); continue }
            if (opts.isUsable && !opts.isUsable(parsed.data)) { lastErr = 'response was empty or incomplete'; console.warn(`AI JSON from ${model} rejected: ${lastErr}`); continue }
            return { value: parsed.data, model }
        } catch (e) {
            lastErr = (e as Error).message
            console.warn(`AI reply from ${model} was not usable JSON (${text.length} chars): ${lastErr}`)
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

export const str = (d = '') => z.preprocess(v => (v == null ? d : typeof v === 'string' ? v : String(v)), z.string())
export const num = (d = 0) => z.preprocess(v => { const n = Number(v); return Number.isFinite(n) ? n : d }, z.number())
export const arr = <T extends z.ZodTypeAny>(item: T) => z.preprocess(v => (Array.isArray(v) ? v : []), z.array(item))
export const strArr = arr(str())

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

/** Models tend to put the right option first. Mix the options unless a text refers to one by its place. */
function shuffled<T extends { options: string[]; answer: number; explanation?: string }>(q: T): T {
    if (/\b(all|none|both|neither) of (these|the above)\b|\b(option|both) [A-D]\b/i.test([...q.options, q.explanation ?? ''].join(' | '))) return q
    const order = q.options.map((_, i) => i)
    for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]]
    }
    return { ...q, options: order.map(i => q.options[i]), answer: order.indexOf(q.answer) }
}

/**
 * Free models sometimes mark the wrong option. A second call solves the questions without seeing the key;
 * questions where the two disagree are dropped. If the check itself fails, the questions are kept unchecked.
 */
async function checkedMcqs<T extends { question: string; options: string[]; answer: number }>(questions: T[]): Promise<{ questions: T[]; checked: boolean }> {
    try {
        const { value } = await askJson({
            system: 'You are a careful examiner who solves multiple-choice questions. Work each one out before you choose.',
            user: `${questions.map((q, i) => `${i + 1}. ${q.question}\n${q.options.map((o, k) => `   ${String.fromCharCode(65 + k)}) ${o}`).join('\n')}`).join('\n')}

Return JSON: {"solved": [{"n": 1, "working": "short working", "answer": "A"}]}
One entry per question. Judge every option, not only the first that fits. Use "answer": "X" if no option is correct, if more than one could be defended, or if two options mean the same thing (for example 5 Pa and 5 N/m²).`,
            schema: z.object({ solved: arr(z.object({ n: num(), working: str(), answer: str() })) }),
            maxTokens: 500 + questions.length * 110,
            isUsable: v => v.solved.length >= questions.length * 0.8,
        })
        const key = new Map(value.solved.map(s => [s.n, s.answer.trim().toUpperCase().charCodeAt(0) - 65]))
        return { questions: questions.filter((q, i) => key.get(i + 1) === q.answer), checked: true }
    } catch (e) {
        console.warn('Answer check skipped:', (e as Error).message)
        return { questions, checked: false }
    }
}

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

/** Fallback workflow: split the day plan into learn / practice / revise phases. */
function workflowFromPlan(plan: { day: number; focus: string }[]) {
    if (!plan.length) return []
    const n = plan.length
    const cut = (a: number, b: number) => plan.slice(a, b)
    const parts = n <= 2
        ? [{ phase: 'Learn and revise', items: cut(0, n), goal: 'Cover the syllabus and revise it' }]
        : [
            { phase: 'Learn the core', items: cut(0, Math.ceil(n * 0.5)), goal: 'Understand every topic once' },
            { phase: 'Practice', items: cut(Math.ceil(n * 0.5), n - 1), goal: 'Solve questions and fill gaps' },
            { phase: 'Revise and mock test', items: cut(n - 1, n), goal: 'Full revision and a timed mock test' },
        ].filter(p => p.items.length)
    return parts.map(p => ({
        phase: p.phase,
        days: p.items.length > 1 ? `${p.items[0].day}-${p.items[p.items.length - 1].day}` : String(p.items[0].day),
        goal: p.goal,
        topics: p.items.map(d => d.focus).filter(Boolean).slice(0, 4),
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

export type Input = Record<string, any>
export type RunResult = { title: string; output: unknown; model: string }

const LEVEL_TEXT: Record<string, string> = {
    school: 'a school student (Class 9-12)', undergraduate: 'an undergraduate student',
    postgraduate: 'a postgraduate student', competitive: 'a student preparing for a competitive exam in India',
}
export const clip = (s: unknown, n: number) => String(s ?? '').slice(0, n)
export const intIn = (v: unknown, lo: number, hi: number, d: number) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d }

const req = (input: Input, ...keys: string[]) => {
    for (const k of keys) if (!String(input[k] ?? '').trim()) throw new AgentError(`Please fill in "${k}".`, 400)
}

/* ───────────────────────── research & assignment, per type ───────────────────────── */

const questionNo = (heading: string) => Number(/^\s*(?:Q|Question)\s*\.?\s*(\d+)/i.exec(heading)?.[1] ?? 0)

/** List the questions on an assignment sheet and a phrase to search papers with. Null if the AI could not read it. */
async function readAssignment(sheet: string, subject: string) {
    try {
        const { value } = await askJson({
            system: 'You read assignment sheets. Copy questions faithfully; never add or answer any.',
            user: `Assignment sheet${subject ? ` (subject: ${clip(subject, 200)})` : ''}:
"""
${sheet}
"""

Return JSON:
{"subject": "subject or topic of the assignment",
 "search": "3-6 plain keywords to find academic papers on it, abbreviations expanded",
 "questions": ["full question text without its number; keep sub-parts (a), (b) inside their question"]}
Leave out instructions, names, dates and marks. If the sheet is one general brief with no separate questions, return an empty questions list.`,
            schema: z.object({ subject: str(), search: str(), questions: strArr }),
            maxTokens: 2500,
        })
        return { ...value, questions: value.questions.map(q => q.trim()).filter(Boolean).slice(0, 15) }
    } catch (e) {
        console.warn('Reading the assignment sheet failed:', (e as Error).message)
        return null
    }
}

const REPORT_SECTIONS: Record<string, string> = {
    lab: 'Aim, Apparatus, Theory, Procedure, Observations, Result and discussion, Conclusion',
    project: 'Introduction, Objectives, Methodology, Work done, Results, Conclusion and future scope',
    survey: 'Introduction, Objectives, Method and sample, Findings, Analysis, Conclusion and recommendations',
    'case study': 'Background, Problem, Analysis, Options considered, Recommendation, Conclusion',
}
const PAPER_SECTIONS: Record<string, string> = {
    review: 'Abstract, Introduction, Review method, Themes in the literature, Discussion, Research gaps, Conclusion',
    empirical: 'Abstract, Introduction, Related work, Methodology, Results, Discussion, Conclusion',
    proposal: 'Abstract, Background, Research question, Literature review, Proposed methodology, Expected outcomes, Timeline',
}

/** What the student gave for this type of work, and how it must be structured. */
function researchBrief(type: string, input: Input, sheet: string, questions: string[]) {
    const own = (label: string, v: unknown) => (String(v ?? '').trim() ? `${label}:\n"""\n${clip(v, 10000)}\n"""\n` : '')
    const honest = 'Use only the data the student gave. Never invent readings, results or participants; where data is missing write [add your data here].'
    if (type === 'report') {
        return `${own('Student\'s data file', input.reportFile)}${own('What the student did and found', input.findings)}This is a ${input.reportKind || 'project'} report. Use these sections: ${REPORT_SECTIONS[input.reportKind] || REPORT_SECTIONS.project}. Show readings as a markdown table when there are any. ${honest}`
    }
    if (type === 'research paper') {
        return `Research question: ${clip(input.researchQuestion, 600)}\n${own('Student\'s data or draft', input.paperFile)}This is a ${input.paperKind || 'review'} paper. Use these sections: ${PAPER_SECTIONS[input.paperKind] || PAPER_SECTIONS.review}. ${honest}`
    }
    if (type === 'assignment') {
        if (questions.length) {
            return `Answer every one of these assignment questions, in order:
${questions.map((q, i) => `Q${i + 1}. ${q}`).join('\n')}
Write exactly one draft section per question with the heading "Q1", "Q2" and so on (no introduction or conclusion section). Answer each fully and directly, with worked steps for numericals. The outline has one entry per question too.`
        }
        return sheet ? `${own('Assignment brief', sheet)}Follow this brief exactly.` : ''
    }
    return `Style: ${input.essayStyle || 'argumentative'} essay.${String(input.position ?? '').trim() ? ` Build it around the student's own view: ${clip(input.position, 800)}` : ''}`
}

/** Run a student engine. `reader` says who the result is for when another profession uses it. */
export async function runBaseTool(tool: BaseToolId, input: Input, reader?: string): Promise<RunResult> {
    switch (tool) {
        case 'exam-prep': {
            req(input, 'subject', 'syllabus')
            const days = intIn(input.days, 1, 30, 7)
            const hours = intIn(input.hoursPerDay, 1, 14, 4)
            const system = `You are an expert exam coach for ${LEVEL_TEXT[input.level] || 'a student'}. You create realistic, specific study plans and accurate active-recall material. Reply with valid JSON only.`
            const context = `Subject/exam: ${clip(input.subject, 200)}\nSyllabus (extracted from the student's uploaded file):\n${clip(input.syllabus, 6000)}`
            const Weight = z.preprocess(v => (['high', 'medium', 'low'].includes(String(v).toLowerCase()) ? String(v).toLowerCase() : 'medium'), z.enum(['high', 'medium', 'low']))
            // three small calls in parallel: free models are faster and more reliable on short outputs,
            // and one failing half still leaves a useful result
            const [planR, guideR, notesR, packR] = await Promise.allSettled([
                askJson({
                    system,
                    user: `${context}

Create a ${days}-day plan with about ${hours} study hours per day (task minutes per day should add up to roughly ${hours * 60}). Cover every syllabus topic; keep the last day for revision and a full mock test.
Also group the days into 3-5 workflow phases (for example: learn core concepts -> practice -> revise -> mock test).
Return JSON:
{"overview": "2-3 sentence strategy",
 "workflow": [{"phase": "short phase name", "days": "1-3", "goal": "what the student achieves in this phase", "topics": ["topic"]}],
 "plan": [{"day": 1, "focus": "theme of the day", "tasks": [{"title": "specific task", "minutes": 60}]}]}
Give exactly ${days} days with 2-4 tasks each.`,
                    schema: z.object({
                        overview: str(),
                        workflow: arr(z.object({ phase: str(), days: str(), goal: str(), topics: strArr })),
                        plan: arr(z.object({ day: num(), focus: str(), tasks: arr(z.object({ title: str(), minutes: num(45) })) })),
                    }),
                    maxTokens: 3000,
                    isUsable: v => v.plan.length > 0,
                }),
                askJson({
                    system,
                    user: `${context}

Write an exam preparation guide for this syllabus.
Return JSON:
{"guide": {"strategy": "4-6 sentences on how to prepare for this exam",
           "priorityTopics": [{"topic": "syllabus topic", "weight": "high|medium|low", "why": "one sentence: why it matters / how it is asked"}],
           "examTips": ["tip for the exam itself"],
           "commonMistakes": ["mistake students make and how to avoid it"]}}
List up to 10 main syllabus topics in priorityTopics, 5 exam tips and 4 common mistakes. Keep every string short.`,
                    schema: z.object({
                        guide: z.object({ strategy: str(), priorityTopics: arr(z.object({ topic: str(), weight: Weight, why: str() })), examTips: strArr, commonMistakes: strArr }),
                    }),
                    maxTokens: 2500,
                    isUsable: v => v.guide.priorityTopics.length > 0 || !!v.guide.strategy,
                }),
                askJson({
                    system,
                    user: `${context}

Write active-recall notes for this syllabus.
Return JSON:
{"notes": [{"topic": "syllabus topic", "points": ["key fact / formula / definition / command"]}]}
Cover up to 10 main topics with 3-5 short points each.`,
                    schema: z.object({ notes: arr(z.object({ topic: str(), points: strArr })) }),
                    maxTokens: 3000,
                    isUsable: v => v.notes.length > 0,
                }),
                askJson({
                    system,
                    user: `${context}

Return JSON:
{"flashcards": [{"q": "question", "a": "short answer"}],
 "quiz": [{"question": "...", "options": ["A","B","C","D"], "explanation": "one sentence", "answer": 0, "topic": "topic"}]}
Give 10 flashcards and 8 quiz questions covering different syllabus topics (answer = 0-based index of the correct option).`,
                    schema: z.object({ flashcards: arr(Flashcard), quiz: arr(Mcq) }),
                    maxTokens: 3000,
                    isUsable: v => v.flashcards.length > 0 && validMcqs(v.quiz).length > 0,
                }),
            ])
            const plan = planR.status === 'fulfilled' ? planR.value : null
            const guide = guideR.status === 'fulfilled' ? guideR.value : null
            const notes = notesR.status === 'fulfilled' ? notesR.value : null
            const pack = packR.status === 'fulfilled' ? packR.value : null
            if (!plan && !guide && !notes && !pack) throw (planR as PromiseRejectedResult).reason
            const missing = [!plan && 'study plan', !guide && 'exam guide', !notes && 'recall notes', !pack && 'flashcards and quiz'].filter(Boolean)
            const planDays = plan?.value.plan || []
            return {
                title: clip(input.subject, 80),
                output: {
                    overview: plan?.value.overview || '',
                    workflow: plan?.value.workflow?.length ? plan.value.workflow : workflowFromPlan(planDays),
                    plan: planDays,
                    guide: guide?.value.guide || null,
                    notes: notes?.value.notes || [],
                    flashcards: pack?.value.flashcards || [],
                    quiz: pack ? validMcqs(pack.value.quiz).map(shuffled) : [],
                    ...(missing.length ? { partial: `The AI could not finish the ${missing.join(', ')} this time. Use "New run" to try again.` } : {}),
                },
                model: (plan || guide || notes || pack)!.model,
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
            const isAssignment = input.type === 'assignment'
            const type = ['essay', 'report', 'assignment', 'research paper'].includes(input.type) ? input.type : 'essay'
            const sheet = [input.assignmentFile, input.questions].map(v => clip(v, 12000).trim()).filter(Boolean).join('\n')
            if (isAssignment && !sheet && !input.topic) throw new AgentError('Upload your assignment file or type its questions.', 400)
            if (!isAssignment) req(input, 'topic')
            // Read the sheet first: its questions must each get an answer, and a short subject such as "CNS" is a poor search.
            const brief = isAssignment && sheet ? await readAssignment(sheet, input.topic) : null
            const questions = brief?.questions ?? []
            const topic = clip(input.topic, 300).trim() || brief?.subject || 'the uploaded assignment'
            const style = ['APA', 'MLA', 'IEEE', 'Harvard'].includes(input.citationStyle) ? input.citationStyle : 'APA'
            const words = intIn(input.words, 300, 3000, 1000)
            const fromYear = type === 'research paper' ? intIn(input.fromYear, 1950, 2026, 2015) : undefined
            const papers = (await searchPapers(brief?.search || topic, 10, fromYear)).filter(p => p.title)
            const sourceList = papers.map((p, i) => `[S${i + 1}] ${p.title} (${p.year ?? 'n.d.'}; ${p.authors.slice(0, 3).join(', ') || 'unknown authors'}; ${p.venue || 'n/a'}). Abstract: ${p.abstract.slice(0, 450) || 'not available'}`).join('\n')
            const schema = z.object({
                title: str(), thesis: str(),
                outline: arr(z.object({ heading: str(), points: strArr })),
                draft: arr(z.object({ heading: str(), content: str() })),
                audit: arr(z.object({ check: str(), status: str('pass'), note: str() })),
            })
            const { value, model } = await askJson({
                system: `You are an academic writing assistant for ${LEVEL_TEXT[input.level] || 'a student'}. You write original, well-structured prose and only cite the numbered sources you are given, using markers like [S1]. Never invent sources.`,
                user: `Write ${type === 'essay' || type === 'assignment' ? 'an' : 'a'} ${type} of about ${words} words on: "${topic}".
${researchBrief(type, input, sheet, questions)}
${input.instructions ? `Extra instructions: ${clip(input.instructions, 1500)}\n` : ''}
Available sources (cite only these, with markers like [S2]):
${sourceList || '(no sources found — write without citations and say so in the audit)'}

Return JSON:
{"title": "...", "thesis": "one-sentence thesis",
 "outline": [{"heading": "Introduction", "points": ["..."]}],
 "draft": [{"heading": "${questions.length ? 'Q1' : 'Introduction'}", "content": "full paragraphs with [S1]-style citations"}],
 "audit": [{"check": "Clear thesis", "status": "pass|warn", "note": "short note"}]}
The draft sections together should be close to ${words} words. Include 5-7 audit checks (thesis, structure, evidence, citations, originality, word count, conclusion).`,
                schema,
                maxTokens: Math.min(8000, 2500 + Math.round(words * 2.2)),
                isUsable: v => v.draft.length > 0 && questions.every((_, i) => v.draft.some(s => questionNo(s.heading) === i + 1 && s.content.trim())),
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
            const draft = value.draft.map(s => ({ heading: questions[questionNo(s.heading) - 1] ? `Q${questionNo(s.heading)}. ${questions[questionNo(s.heading) - 1]}` : s.heading, content: cite(s.content) }))
            const order = used.length ? used : papers.map((_, i) => i).slice(0, 6)
            const references = order.map((k, n) => formatReference(papers[k], style, n + 1))
            const refs = style === 'IEEE' ? references : [...references].sort((a, b) => a.localeCompare(b))
            const wordCount = draft.reduce((n, s) => n + s.content.split(/\s+/).filter(Boolean).length, 0)
            return {
                title: value.title || clip(topic, 80),
                output: {
                    ...value, draft, references: refs, style, wordCount, targetWords: words, type, questionCount: questions.length,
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
            const reply = await askJson({
                system: `You are a meticulous research librarian${reader ? ` helping ${reader}` : ' and thesis advisor'}. You only make claims supported by the paper titles and abstracts you are given. Name a drug, trial or method only if it appears there, spelled the same way.`,
                user: `Research question: ${clip(input.question, 600)}

Papers (id | title (year) | citations | abstract):
${list}

Return JSON:
{"summary": "4-6 sentence synthesis of what this literature says about the question",
 "themes": [{"name": "theme", "description": "2 sentences", "paperIds": ["W123"]}],
 "insights": [{"paperId": "W123", "insight": "one-sentence key finding relevant to the question"}],
 "gaps": ["open research gap"],
 "nextSteps": ["${reader ? 'concrete next step for the reader, supported by these papers' : "concrete suggestion for the student's thesis"}"]}
Use 3-5 themes; every paper should belong to at least one theme; give an insight for every paper id; 3-5 gaps.`,
                schema,
                maxTokens: 5000,
                isUsable: v => v.themes.length > 0,
            }).catch((e: unknown) => {
                // the papers are real search results and useful without the AI's reading of them
                if (!(e instanceof AgentError)) throw e
                const value: z.infer<typeof schema> = { summary: `${papers.length} papers were found, but the AI could not summarise them. ${e.message}`, themes: [], insights: [], gaps: [], nextSteps: [] }
                return { value, model: 'search' }
            })
            const { value, model } = reply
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
 "questions": [{"question": "...", "options": ["...","...","...","..."], "explanation": "why the answer is correct", "answer": 0, "topic": "which topic from the list"}],
 "rubric": [{"criterion": "...", "description": "how performance is judged"}]}
Write exactly ${count + 2} questions with 4 options each, answer = 0-based index of the correct option, spread across all topics, and 3-4 rubric criteria.`,
                schema,
                maxTokens: Math.min(8000, 900 + count * 320),
                isUsable: v => validMcqs(v.questions).length >= Math.max(3, Math.floor(count * 0.6)),
            })
            const { questions, checked } = await checkedMcqs(value.questions.filter(q => validMcqs([q]).length))
            if (questions.length < 3) throw new AgentError('The questions did not pass the answer check. Please try again.', 502)
            return { title: value.title || clip(input.subject, 80), output: { ...value, questions: questions.slice(0, count).map(shuffled), minutes, checked }, model }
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
 "debug": ${debug ? '{"rootCause": "...", "fix": "what changed", "explanation": "why it works"}' : 'null'}}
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
                    system: reader ? `You are a productivity coach for ${reader}. You break work into clear milestones.` : 'You are a study coach who breaks work into clear milestones.',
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

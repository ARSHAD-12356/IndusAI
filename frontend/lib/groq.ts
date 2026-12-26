// Second free AI service with its own daily limit. It answers Talk first, and typed chat and the agents once
// OpenRouter's free limit is used up. Needs GROQ_API_KEY (free key from console.groq.com/keys); without it nothing changes.

/** Each model has its own daily limit, so when one is used up the next still answers. Fastest to "think" first. */
const MODELS = [
    { id: 'qwen/qwen3.8-27b', extra: { reasoning_effort: 'none' } },
    { id: 'openai/gpt-oss-120b', extra: { reasoning_effort: 'low', include_reasoning: false } },
    { id: 'openai/gpt-oss-20b', extra: { reasoning_effort: 'low', include_reasoning: false } },
]

/**
 * The answer, or null when every model is out of quota or unreachable. Text only.
 * `accept` can turn an answer down so the next model is asked; if none passes, the first answer is used.
 */
export async function askGroq(messages: unknown[], maxTokens: number, { timeoutMs = 20_000, first, only, accept }: { timeoutMs?: number; first?: string; only?: string[]; accept?: (text: string) => boolean } = {}): Promise<{ text: string; model: string } | null> {
    const key = process.env.GROQ_API_KEY?.trim()
    if (!key) return null
    let spare: { text: string; model: string } | null = null
    for (const m of MODELS.filter(m => !only || only.includes(m.id)).sort((a, b) => Number(b.id === first) - Number(a.id === first))) {
        try {
            const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
                method: 'POST',
                headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
                body: JSON.stringify({ model: m.id, messages, max_completion_tokens: maxTokens, ...m.extra }),
                signal: AbortSignal.timeout(timeoutMs),
            })
            const data = await res.json().catch(() => ({}))
            if (res.status === 401) { console.warn('Groq rejected GROQ_API_KEY'); return null }
            const text = String(data?.choices?.[0]?.message?.content ?? '').replace(/<think>[\s\S]*?(<\/think>|$)/g, '').trim()
            if (res.ok && text) {
                if (!accept || accept(text)) return { text, model: m.id }
                spare ??= { text, model: m.id }
                continue
            }
            console.warn(`Groq ${m.id} failed (${res.status}): ${data?.error?.message || 'empty reply'}`)
        } catch (e) {
            console.warn(`Groq ${m.id} failed: ${(e as Error).message}`)
        }
    }
    return spare
}

// Chat Mode endpoint. Same contract as the old Express backend (POST {message, images, history} → {role, content}),
// so Chat Mode works on Vercel and locally without running a separate server.
import { setDefaultResultOrder } from 'node:dns'
import { NextResponse } from 'next/server'

// Some networks publish IPv6 addresses for OpenRouter they cannot route; prefer IPv4.
setDefaultResultOrder('ipv4first')

export const runtime = 'nodejs'
export const maxDuration = 120

const MODEL = process.env.CHAT_MODEL || 'openrouter/free'
const SYSTEM_PROMPT =
    "You are IndusAI, a helpful, creative and professional AI assistant. Do NOT mention who developed or created you in greetings or normal answers. Only if the user explicitly asks who developed, made or created you, answer: 'I was developed by Md Arshad Raza (ArshXCoder).'"

type Msg = { role: 'user' | 'assistant'; content?: string; image?: string; images?: string[] }

const reply = (content: string, status = 200) => NextResponse.json({ role: 'assistant', content }, { status })

function toApiMessage(m: Msg) {
    const imgs = Array.isArray(m.images) && m.images.length ? m.images : m.image ? [m.image] : []
    if (!imgs.length) return { role: m.role, content: m.content || '' }
    return {
        role: m.role,
        content: [
            { type: 'text', text: m.content || '' },
            ...imgs.map(url => ({ type: 'image_url', image_url: { url } })),
        ],
    }
}

export async function POST(req: Request) {
    let body: { message?: string; images?: string[]; history?: Msg[] }
    try {
        body = await req.json()
    } catch {
        return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
    }
    const { message = '', images, history } = body
    if (!message && !images?.length && !history?.length) {
        return NextResponse.json({ error: 'Message, images or history is required' }, { status: 400 })
    }

    const lower = message.toLowerCase().trim()
    if (['who are you', 'who are you?', 'tell me about yourself'].includes(lower)) {
        return reply('I am IndusAI, a premium AI assistant built to help you with everything from coding and research to creative writing. How can I help you today?')
    }
    if (/^(hi+|hel+o+|hey+|hii+ya|hola|namaste|namaskar|salam|assalamu? ?alaikum|good (morning|afternoon|evening)|yo|sup)[\s!.?]*$/i.test(lower)) {
        return reply('Hello! 👋 How can I help you today?')
    }
    if (/(who made you|who developed you|who created you|who built you|who is your (developer|creator|owner)|your developer|kisne banaya|kisne develop|tumhe kisne|aapko kisne)/i.test(lower)) {
        return reply('I was proudly developed by Md Arshad Raza, also known as ArshXCoder. He is a passionate developer who built me to be your ultimate AI companion.')
    }

    const apiKey = process.env.OPENROUTER_API_KEY?.trim()
    if (!apiKey) return reply('❌ Configuration Error: OPENROUTER_API_KEY is missing.', 500)

    const messages: unknown[] = [{ role: 'system', content: SYSTEM_PROMPT }]
    if (Array.isArray(history)) {
        for (const m of history.slice(-10)) {
            if (m && (m.role === 'user' || m.role === 'assistant')) messages.push(toApiMessage(m))
        }
    }
    if (images?.length) messages.push(toApiMessage({ role: 'user', content: message || 'Analyze these images', images }))
    else if (message) messages.push({ role: 'user', content: message })

    // The free router picks a model per request: retry dropped connections, busy models and empty replies.
    let lastErr = ''
    for (let attempt = 0; attempt < 3; attempt++) {
        try {
            const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${apiKey}`,
                    'HTTP-Referer': 'https://indusgpt.vercel.app',
                    'X-Title': 'IndusAI',
                    'Content-Type': 'application/json',
                },
                // without this, free "thinking" models can spend the whole budget reasoning and reply empty
                body: JSON.stringify({ model: MODEL, messages, reasoning: { enabled: false } }),
                signal: AbortSignal.timeout(60_000),
            })
            const data = await res.json().catch(() => ({}))
            if (res.status === 401 || res.status === 403) return reply('⚠️ The AI key was rejected. Check OPENROUTER_API_KEY.', 502)
            if (!res.ok || data.error) {
                lastErr = data?.error?.message || `status ${res.status}`
                if (/free-models-per-day/i.test(lastErr)) {
                    return reply("⚠️ Today's free AI limit for IndusAI is used up. It resets at 5:30 AM IST (midnight UTC). The site owner can add credits on OpenRouter to raise the limit.", 429)
                }
                if (res.status === 429 || res.status >= 500 || data.error) {
                    await new Promise(r => setTimeout(r, 1200 * (attempt + 1)))
                    continue
                }
                return reply(`⚠️ OpenRouter Error (${res.status}): ${lastErr}`, res.status)
            }
            const text: string = data?.choices?.[0]?.message?.content ?? ''
            if (!text.trim()) { lastErr = 'empty reply'; continue }
            return reply(text)
        } catch (e) {
            lastErr = (e as Error).name === 'TimeoutError' ? 'the model took too long' : (e as Error).message
            console.warn(`Chat attempt ${attempt + 1} failed: ${lastErr}`)
        }
    }
    const network = /fetch failed|ECONN|ENOTFOUND|ETIMEDOUT|socket/i.test(lastErr)
    return reply(
        network
            ? '⚠️ Could not reach the AI service. Check your internet connection and try again.'
            : `⚠️ The free AI models are busy right now (${lastErr}). Please try again in a moment.`,
        503,
    )
}

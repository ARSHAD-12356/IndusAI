// Chat Mode endpoint. Same contract as the old Express backend (POST {message, images, history} → {role, content}),
// so Chat Mode works on Vercel and locally without running a separate server.
import { setDefaultResultOrder } from 'node:dns'
import { NextResponse } from 'next/server'
import { AUTO_MODEL, chatModel } from '@/lib/chat-models'
import { askGroq } from '@/lib/groq'

// Some networks publish IPv6 addresses for OpenRouter they cannot route; prefer IPv4.
setDefaultResultOrder('ipv4first')

export const runtime = 'nodejs'
export const maxDuration = 120

/** What "Auto" runs on. */
const AUTO = process.env.CHAT_MODEL || AUTO_MODEL
const SYSTEM_PROMPT =
    "You are IndusAI, a helpful, creative and professional AI assistant. Do NOT mention who developed or created you in greetings or normal answers. Only if the user explicitly asks who developed, made or created you, answer: 'I was developed by Md Arshad Raza (ArshXCoder).'"

/** Talk mode reads replies aloud, so they must be short and sound natural. */
const voicePrompt = (lang: string, letters: boolean) =>
    `\n\nThis is a spoken conversation; your reply is read aloud. Answer in 1 to 3 short, natural sentences. No markdown, lists, headings, code, links or emoji. ${lang === 'hi-IN'
        ? `Reply in simple everyday Hindi written ${letters ? HINGLISH : 'in Devanagari script'}; common English words are fine.`
        : `Reply in the language the user speaks; if that is Hindi, write it ${letters ? HINGLISH : 'in Devanagari script'}.`}`
const HINGLISH = 'only in English letters (Hinglish, for example "Aap kaise hain?"), never in Devanagari, even if earlier messages use it'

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
    let body: { model?: string; voice?: string; letters?: boolean; message?: string; images?: string[]; history?: Msg[] }
    try {
        body = await req.json()
    } catch {
        return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
    }
    const { message = '', images, history } = body
    if (!message && !images?.length && !history?.length) {
        return NextResponse.json({ error: 'Message, images or history is required' }, { status: 400 })
    }

    const chosen = chatModel(body.model ?? AUTO_MODEL)
    if (!chosen) return NextResponse.json({ error: 'Unknown model' }, { status: 400 })
    // no paid plans are active yet, so paid models are never called
    if (chosen.paid) return reply(`${chosen.name} is part of the Pro plan. Open the Upgrade page to get it, or choose a free model.`, 402)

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

    const messages: unknown[] = [{ role: 'system', content: SYSTEM_PROMPT + (body.voice ? voicePrompt(body.voice, !!body.letters) : '') }]
    if (Array.isArray(history)) {
        for (const m of history.slice(-10)) {
            if (m && (m.role === 'user' || m.role === 'assistant')) messages.push(toApiMessage(m))
        }
    }
    if (images?.length) messages.push(toApiMessage({ role: 'user', content: message || 'Analyze these images', images }))
    else if (message) messages.push({ role: 'user', content: message })

    const hasImages = !!images?.length || !!history?.slice(-10).some(m => m?.image || m?.images?.length)
    const readsImages = !hasImages || !!chosen.vision
    // Try the chosen model once, then let the free router find one that is available.
    const order = chosen.id !== AUTO_MODEL && readsImages ? [chosen.id, AUTO, AUTO] : [AUTO, AUTO, AUTO]

    // Talk runs on its own free limit first, so it does not use up the one for typed chat.
    if (body.voice && !hasImages) {
        const short = messages.length > 7 ? [messages[0], ...messages.slice(-6)] : messages
        const got = await askGroq(short, 600)
        if (got) return NextResponse.json({ role: 'assistant', content: got.text, model: got.model })
    }

    let lastErr = ''
    for (let attempt = 0; attempt < order.length; attempt++) {
        const model = order[attempt]
        const ask = (reasoning: object) => fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${apiKey}`,
                'HTTP-Referer': 'https://indusgpt.vercel.app',
                'X-Title': 'IndusAI',
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ model, messages, reasoning }),
            signal: AbortSignal.timeout(model === chosen.id && model !== AUTO ? 45_000 : 35_000),
        })
        try {
            // without this, free "thinking" models can spend the whole budget reasoning and reply empty
            let res = await ask({ enabled: false })
            let data = await res.json().catch(() => ({}))
            if (res.status === 400 && /reasoning is mandatory/i.test(data?.error?.message || '')) {
                res = await ask({ effort: 'low', exclude: true })
                data = await res.json().catch(() => ({}))
            }
            if (res.status === 401 || res.status === 403) return reply('⚠️ The AI key was rejected. Check OPENROUTER_API_KEY.', 502)
            if (!res.ok || data.error) {
                lastErr = data?.error?.message || `status ${res.status}`
                console.warn(`Chat model ${model} failed (${res.status}): ${lastErr}`)
                if (/free-models-per-day/i.test(lastErr)) {
                    const got = body.voice || hasImages ? null : await askGroq(messages, 4000)
                    if (got) return NextResponse.json({ role: 'assistant', content: got.text, model: got.model, notice: chosen.id === AUTO_MODEL ? undefined : `${chosen.name} has reached today's free limit, so another free model answered.` })
                    return reply("⚠️ Today's free AI limit for IndusAI is used up. It resets at 5:30 AM IST (midnight UTC). The site owner can add credits on OpenRouter to raise the limit.", 429)
                }
                if (model === AUTO) await new Promise(r => setTimeout(r, 1200 * (attempt + 1)))
                continue
            }
            const text: string = data?.choices?.[0]?.message?.content ?? ''
            if (!text.trim()) { lastErr = 'empty reply'; continue }
            const notice = chosen.id === AUTO_MODEL || model === chosen.id ? undefined
                : readsImages ? `${chosen.name} is busy right now, so another free model answered.`
                    : `${chosen.name} cannot read images, so another free model answered.`
            return NextResponse.json({ role: 'assistant', content: text, model: data.model || model, notice })
        } catch (e) {
            lastErr = (e as Error).name === 'TimeoutError' ? 'the model took too long' : (e as Error).message
            console.warn(`Chat attempt ${attempt + 1} (${model}) failed: ${lastErr}`)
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

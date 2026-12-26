'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { createRecognizer, hindiInEnglishLetters, pickVoice, speechChunks, type TalkLang, type TalkVoice } from '@/lib/speech'

export type TalkState = 'starting' | 'listening' | 'thinking' | 'speaking' | 'paused'
/** Sends one spoken turn and returns the reply; throws an Error with a readable message.
 *  `letters`: Hindi must come back in English letters, because this device's chosen voice cannot read Devanagari. */
export type OnTurn = (text: string, how: { lang: TalkLang; letters: boolean }, signal: AbortSignal) => Promise<string>

const PROBLEMS: Record<string, string> = {
    'not-allowed': 'Microphone access is blocked. Allow it in your browser’s site settings, then try again.',
    'service-not-allowed': 'Microphone access is blocked. Allow it in your browser’s site settings, then try again.',
    'audio-capture': 'No microphone was found. Connect one, then try again.',
    network: 'Speech recognition needs the internet. Check your connection, then try again.',
    'language-not-supported': 'This browser cannot listen in this language. Choose the other one.',
}
// phones let only one thing use the microphone, so the level meter stays off there
const canMeter = () => !/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) && !!navigator.mediaDevices?.getUserMedia

/** The conversation loop: listen, ask, speak, listen again. */
export function useTalk(onTurn: OnTurn, lang: TalkLang, gender: TalkVoice) {
    const [state, setState] = useState<TalkState>('starting')
    const [heard, setHeard] = useState('')
    const [saying, setSaying] = useState('')
    const [problem, setProblem] = useState('')

    /** 0–1 loudness of whoever is speaking; read by the canvas on every frame. */
    const level = useRef(0)
    const session = useRef(0) // a newer step makes older callbacks harmless
    const rec = useRef<any>(null)
    const abort = useRef<AbortController | null>(null)
    const meter = useRef<{ stream: MediaStream; ctx: AudioContext; analyser: AnalyserNode; data: Uint8Array<ArrayBuffer> } | null>(null)
    const turn = useRef(onTurn); turn.current = onTurn
    const language = useRef(lang); language.current = lang
    const want = useRef(gender); want.current = gender

    const halt = useCallback(() => {
        session.current++
        try { rec.current?.abort() } catch { /* already stopped */ }
        rec.current = null
        abort.current?.abort()
        window.speechSynthesis?.cancel()
        level.current = 0
    }, [])

    const pause = useCallback((why = '') => {
        halt()
        setProblem(why)
        setState('paused')
    }, [halt])

    const speak = useCallback(async (text: string, id: number) => {
        const synth = window.speechSynthesis
        const replyLang: TalkLang = /[\u0900-\u097F]/.test(text) ? 'hi-IN' : 'en-IN'
        for (const chunk of speechChunks(text)) {
            if (session.current !== id) return
            setSaying(chunk)
            await new Promise<void>(done => {
                const u = new SpeechSynthesisUtterance(chunk)
                const { voice, pitch } = pickVoice(replyLang, want.current)
                if (voice) u.voice = voice
                u.pitch = pitch
                u.lang = voice?.lang ?? replyLang
                // some browsers never report the end: leave time to read the line, then move on
                const guard = setTimeout(() => { if (session.current === id) synth?.cancel(); done() }, 4000 + chunk.length * 130)
                const finish = () => { clearTimeout(guard); done() }
                u.onstart = () => { if (session.current === id) level.current = 0.5 }
                u.onboundary = () => { if (session.current === id) level.current = 0.55 + Math.random() * 0.45 }
                u.onend = finish
                u.onerror = e => {
                    if (e.error === 'canceled' || e.error === 'interrupted') finish()
                    else setSaying(chunk) // no sound available: the guard keeps the line on screen long enough
                }
                if (synth) synth.speak(u)
            })
        }
    }, [])

    const listen = useCallback((quietRounds = 0) => {
        halt()
        const id = session.current
        const r = createRecognizer(language.current)
        if (!r) { setProblem('Talk needs Chrome, Edge or Safari. This browser cannot listen.'); setState('paused'); return }
        rec.current = r
        setProblem(''); setHeard(''); setSaying(''); setState('listening')
        let said = ''
        let failed = ''
        r.onresult = (e: any) => {
            if (session.current !== id) return
            said = Array.from(e.results as ArrayLike<any>).map(x => x[0].transcript).join('').trim()
            setHeard(said)
            if (!meter.current) level.current = 0.8
        }
        r.onerror = (e: any) => { failed = e.error }
        r.onend = async () => {
            if (session.current !== id) return
            rec.current = null
            if (!said) {
                if (PROBLEMS[failed]) return pause(PROBLEMS[failed])
                // a few silent rounds, then stop holding the microphone open
                return quietRounds < 2 ? listen(quietRounds + 1) : pause()
            }
            setState('thinking'); level.current = 0
            const ctl = new AbortController()
            abort.current = ctl
            try {
                const answer = await turn.current(said, { lang: language.current, letters: hindiInEnglishLetters(want.current) }, ctl.signal)
                if (session.current !== id) return
                setState('speaking')
                await speak(answer, id)
                if (session.current === id) listen()
            } catch (err) {
                if (session.current === id) pause((err as Error).message || 'No answer came back. Try again.')
            }
        }
        try { r.start() } catch { pause('The microphone is busy. Try again.') }
    }, [halt, pause, speak])

    /** Lets the person hear a voice they just chose, then goes back to listening. */
    const sample = useCallback(async () => {
        halt()
        const id = session.current
        setProblem(''); setHeard(''); setState('speaking')
        const male = want.current === 'male'
        await speak(language.current === 'en-IN' ? 'Hi, this is how I sound now.'
            : hindiInEnglishLetters(want.current) ? `Namaste, ab main is aawaz mein baat ${male ? 'karunga' : 'karungi'}.`
                : `नमस्ते, अब मैं इस आवाज़ में बात ${male ? 'करूँगा' : 'करूँगी'}।`, id)
        if (session.current === id) listen()
    }, [halt, listen, speak])

    const start = useCallback(async () => {
        if (canMeter() && !meter.current) {
            const id = ++session.current
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } })
                if (session.current !== id) { stream.getTracks().forEach(t => t.stop()); return }
                const ctx = new AudioContext()
                const analyser = ctx.createAnalyser()
                analyser.fftSize = 512
                ctx.createMediaStreamSource(stream).connect(analyser)
                meter.current = { stream, ctx, analyser, data: new Uint8Array(analyser.fftSize) }
            } catch (e) {
                if (session.current !== id) return
                const name = (e as Error).name
                if (name === 'NotAllowedError') return pause(PROBLEMS['not-allowed'])
                if (name === 'NotFoundError') return pause(PROBLEMS['audio-capture'])
                // otherwise listen without the meter
            }
        }
        listen()
    }, [listen, pause])

    /** Loudness for this frame; the microphone while listening, the voice's rhythm while speaking. */
    const readLevel = useCallback((who: TalkState) => {
        const m = meter.current
        if (who === 'listening' && m) {
            m.analyser.getByteTimeDomainData(m.data)
            let sum = 0
            for (const v of m.data) sum += ((v - 128) / 128) ** 2
            return Math.min(1, Math.sqrt(sum / m.data.length) * 6)
        }
        level.current *= 0.96
        return level.current
    }, [])

    useEffect(() => {
        start()
        return () => {
            halt()
            meter.current?.stream.getTracks().forEach(t => t.stop())
            meter.current?.ctx.close().catch(() => {})
            meter.current = null
        }
    }, [start, halt])

    return { state, heard, saying, problem, readLevel, resume: start, pause, sample }
}

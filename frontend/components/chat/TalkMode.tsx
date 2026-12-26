'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion } from 'framer-motion'
import { Hand, Mic, Pause, X } from 'lucide-react'
import { savedVoice, saveVoice, type TalkLang, type TalkVoice } from '@/lib/speech'
import { DotRiver } from './DotRiver'
import { useTalk, type OnTurn, type TalkState } from './useTalk'

const LANG_KEY = 'talkLang'
const LANGS: { id: TalkLang; label: string }[] = [{ id: 'en-IN', label: 'English' }, { id: 'hi-IN', label: 'हिन्दी' }]
const VOICES: { id: TalkVoice; label: string }[] = [{ id: 'female', label: 'Female' }, { id: 'male', label: 'Male' }]

const STATUS: Record<TalkState, string> = {
    starting: 'Allow the microphone to start',
    listening: 'Listening',
    thinking: 'Thinking about it',
    speaking: 'IndusAI is speaking',
    paused: 'Paused',
}

function Choice<T extends string>({ name, options, value, onPick, focus }: { name: string; options: { id: T; label: string }[]; value: T; onPick: (id: T) => void; focus: string }) {
    return (
        <div role="group" aria-label={name} className="flex rounded-full bg-[#061226]/70 p-1 backdrop-blur-sm">
            {options.map(o => (
                <button key={o.id} type="button" aria-pressed={value === o.id} onClick={() => onPick(o.id)} className={`h-9 rounded-full px-4 text-sm font-medium transition-colors ${focus} ${value === o.id ? 'bg-white text-[#061226]' : 'text-white/75 hover:text-white'}`}>{o.label}</button>
            ))}
        </div>
    )
}

/** Full-screen spoken conversation. Every turn is also written to the open chat by `onTurn`. */
export function TalkMode({ onTurn, onClose }: { onTurn: OnTurn; onClose: () => void }) {
    const [lang, setLang] = useState<TalkLang>(() => (localStorage.getItem(LANG_KEY) === 'hi-IN' ? 'hi-IN' : 'en-IN'))
    const [voice, setVoice] = useState<TalkVoice>(savedVoice)
    const { state, heard, saying, problem, readLevel, resume, pause, sample } = useTalk(onTurn, lang, voice)
    const root = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const before = document.activeElement as HTMLElement | null
        root.current?.focus()
        const key = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose()
            if (e.key === 'Tab') { // keep focus on this screen
                const items = [...(root.current?.querySelectorAll<HTMLElement>('button') ?? [])]
                const first = items[0], last = items[items.length - 1]
                if (e.shiftKey && (document.activeElement === first || document.activeElement === root.current)) { e.preventDefault(); last?.focus() }
                else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus() }
            }
        }
        document.addEventListener('keydown', key)
        return () => { document.removeEventListener('keydown', key); before?.focus?.() }
    }, [onClose])

    // a new language takes effect right away when it would be used right away
    const first = useRef(true)
    useEffect(() => {
        if (first.current) { first.current = false; return }
        localStorage.setItem(LANG_KEY, lang)
        if (state === 'listening' || state === 'paused') resume()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [lang])

    // a new voice introduces itself; in the middle of an answer it takes over from the next sentence
    const firstVoice = useRef(true)
    useEffect(() => {
        if (firstVoice.current) { firstVoice.current = false; return }
        saveVoice(voice)
        if (state === 'listening' || state === 'paused' || (state === 'speaking' && !heard)) sample()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [voice])

    const line = state === 'speaking' ? saying
        : state === 'paused' ? problem || 'Ready when you are.'
            : heard || (state === 'listening' ? (lang === 'hi-IN' ? voice === 'male' ? 'बोलिए, मैं सुन रहा हूँ।' : 'बोलिए, मैं सुन रही हूँ।' : 'Go ahead, ask me anything.') : '')
    const placeholder = !heard && (state === 'listening' || state === 'starting')

    const action = state === 'speaking' ? { label: 'Interrupt', icon: Hand, run: resume }
        : state === 'paused' ? { label: problem ? 'Try again' : 'Keep talking', icon: Mic, run: resume }
            : { label: 'Pause', icon: Pause, run: () => pause() }
    const focus = 'outline-none focus-visible:ring-2 focus-visible:ring-[#7ef0de] focus-visible:ring-offset-2 focus-visible:ring-offset-[#061226]'

    return createPortal(
        <motion.div
            ref={root}
            role="dialog"
            aria-modal="true"
            aria-label="Talk with IndusAI"
            tabIndex={-1}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.35 }}
            className="fixed inset-0 z-[200] flex flex-col overflow-hidden bg-[linear-gradient(155deg,#0a2147_0%,#061226_48%,#120d2e_100%)] text-white outline-none"
        >
            <DotRiver state={state} readLevel={readLevel} />
            {/* keeps the words readable where the river passes behind them */}
            <div aria-hidden className="absolute inset-x-0 bottom-0 h-[62%] bg-[linear-gradient(to_top,#061226_35%,transparent)]" />

            <header className="relative flex items-start justify-between p-4 sm:p-7">
                <div className="flex flex-col items-start gap-2 sm:flex-row sm:gap-3">
                    <Choice name="Language" options={LANGS} value={lang} onPick={setLang} focus={focus} />
                    <Choice name="Voice" options={VOICES} value={voice} onPick={setVoice} focus={focus} />
                </div>
                <button type="button" onClick={onClose} className={`flex h-11 items-center gap-2 rounded-full bg-[#061226]/70 px-4 text-sm font-medium text-white/85 backdrop-blur-sm transition-colors hover:bg-white hover:text-[#061226] ${focus}`}><X size={17} /> End talk</button>
            </header>

            <div className="relative mt-auto flex flex-col gap-7 p-5 pb-8 sm:p-10 sm:pb-12 lg:flex-row lg:items-end lg:justify-between">
                <div className="min-w-0 max-w-3xl">
                    <p role="status" className={`text-[15px] font-medium transition-colors duration-700 ${state === 'speaking' ? 'text-[#ffb078]' : 'text-[#7ef0de]'}`}>{STATUS[state]}</p>
                    {state === 'speaking' && heard && <p className="mt-3 line-clamp-1 text-[15px] text-white/60">You said: {heard}</p>}
                    <p aria-live="polite" className={`mt-1 line-clamp-5 min-h-[2.9em] text-balance pt-[0.25em] text-[clamp(1.6rem,3.6vw,2.9rem)] font-medium leading-[1.32] tracking-[-0.02em] transition-colors ${placeholder ? 'text-white/55' : 'text-white'}`}>{line}</p>
                </div>
                {state !== 'starting' && (
                    <button type="button" onClick={action.run} className={`flex h-14 shrink-0 items-center justify-center gap-2.5 self-start rounded-full bg-white px-7 text-base font-semibold text-[#061226] transition-transform active:scale-95 lg:self-auto ${focus}`}>
                        <action.icon size={19} /> {action.label}
                    </button>
                )}
            </div>
        </motion.div>,
        document.body,
    )
}

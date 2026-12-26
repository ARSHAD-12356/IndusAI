'use client'

import { useEffect, useRef, useState, type ClipboardEvent, type KeyboardEvent } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
    Plus, Mic, ArrowUp, X, Paperclip, ImageIcon, Lightbulb, Telescope, Brain, AudioLines,
} from 'lucide-react'
import { LogoMark } from '@/components/brand/Logo'
import { createRecognizer, unlockSpeech } from '@/lib/speech'
import { savedLanguage } from './LanguagePicker'
import { ModelPicker } from './ModelPicker'

const ease = [0.16, 1, 0.3, 1] as const

export type ChatModeKind = 'normal' | 'thinking' | 'research'

/**
 * Full-screen radial glow behind Chat Mode. On a fresh chat it spreads out from the centre,
 * then settles and breathes slowly. Once the conversation starts it dims into the background.
 */
export function ChatBackdrop({ started }: { started: boolean }) {
    const [replay, setReplay] = useState(0)
    const wasStarted = useRef(started)
    useEffect(() => {
        // replay the spread whenever we come back to an empty chat
        if (wasStarted.current && !started) setReplay(r => r + 1)
        wasStarted.current = started
    }, [started])

    return (
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden>
            <motion.div
                key={replay}
                className="absolute left-1/2 top-[52%] h-[135%] w-[125%]"
                style={{ x: '-50%', y: '-50%' }}
                initial={{ scale: 0.08, opacity: 0 }}
                animate={{ scale: started ? 1.15 : 1, opacity: started ? 0.35 : 1 }}
                transition={{ scale: { duration: 2.4, ease }, opacity: { duration: started ? 0.9 : 1.4, ease } }}
            >
                <div className="chat-glow h-full w-full animate-[chat-glow-breathe_9s_ease-in-out_2.4s_infinite]" />
            </motion.div>
        </div>
    )
}

export function AssistantAvatar({ thinking = false }: { thinking?: boolean }) {
    return (
        <span className="relative mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center">
            {thinking && (
                <span className="absolute inset-0 animate-spin rounded-full bg-[conic-gradient(from_0deg,#4285f4,#9b72cb,#d96570,#4285f4)] [mask:radial-gradient(farthest-side,transparent_calc(100%-2px),#000_calc(100%-2px))]" />
            )}
            <span className="overflow-hidden rounded-full ring-1 ring-black/5 dark:ring-white/10">
                <LogoMark size={thinking ? 26 : 30} />
            </span>
        </span>
    )
}

export function ThinkingRow() {
    return (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3">
            <AssistantAvatar thinking />
            <span className="chat-shimmer-text text-[15px] font-medium">Thinking…</span>
        </motion.div>
    )
}

type ComposerProps = {
    value: string
    onChange: (v: string) => void
    onKeyDown: (e: KeyboardEvent) => void
    onPaste: (e: ClipboardEvent) => void
    onSend: () => void
    images: string[]
    onRemoveImage: (idx: number) => void
    mode: ChatModeKind
    onModeChange: (m: ChatModeKind) => void
    menuOpen: boolean
    onMenuOpenChange: (open: boolean) => void
    onAttach: () => void
    onCreateImage: () => void
    model: string
    onModelChange: (id: string) => void
    onTalk: () => void
    placeholder?: string
    autoFocus?: boolean
    size?: 'hero' | 'dock'
}

/** Gemini-style pill composer, shared by the centred start screen and the bottom dock. */
export function ChatComposer(p: ComposerProps) {
    const ref = useRef<HTMLTextAreaElement>(null)
    const canSend = p.value.trim().length > 0 || p.images.length > 0
    const hero = p.size === 'hero'

    // the microphone types what you say into the box; Talk holds a spoken conversation
    const dictation = useRef<any>(null)
    const [dictating, setDictating] = useState(false)
    useEffect(() => () => dictation.current?.abort(), [])
    const dictate = () => {
        if (dictation.current) { dictation.current.stop(); return }
        const rec = createRecognizer(savedLanguage()?.speech ?? (localStorage.getItem('talkLang') === 'hi-IN' ? 'hi-IN' : 'en-IN'))
        if (!rec) { window.alert('Voice typing needs Chrome, Edge or Safari.'); return }
        const before = p.value ? p.value.trimEnd() + ' ' : ''
        rec.onresult = (e: any) => p.onChange(before + Array.from(e.results as ArrayLike<any>).map(r => r[0].transcript).join(''))
        rec.onerror = (e: any) => {
            if (e.error === 'not-allowed') window.alert('Microphone access is blocked. Allow it in your browser’s site settings.')
            if (e.error === 'language-not-supported') window.alert('This browser cannot type this language by voice yet. Please type it instead.')
        }
        rec.onend = () => { dictation.current = null; setDictating(false) }
        dictation.current = rec
        setDictating(true)
        rec.start()
    }

    // grow with the text, up to a limit
    useEffect(() => {
        const el = ref.current
        if (!el) return
        el.style.height = '0px'
        el.style.height = Math.min(el.scrollHeight, 220) + 'px'
    }, [p.value])

    useEffect(() => {
        if (p.autoFocus) ref.current?.focus()
    }, [p.autoFocus])

    return (
        <motion.div
            layoutId="chat-composer"
            transition={{ layout: { type: 'spring', stiffness: 210, damping: 30 } }}
            className="group/composer relative z-20 w-full"
        >
            {/* soft focus glow */}
            <div className="pointer-events-none absolute -inset-[1.5px] rounded-[30px] bg-gradient-to-r from-[#4285f4] via-[#9b72cb] to-[#d96570] opacity-0 blur-[2px] transition-opacity duration-500 group-focus-within/composer:opacity-60" />
            <div
                className={`relative rounded-[28px] border border-black/[0.06] bg-white shadow-[0_8px_30px_-12px_rgba(30,60,140,0.25)] transition-colors dark:border-white/[0.06] dark:bg-[#1e1f20] dark:shadow-[0_10px_40px_-14px_rgba(0,0,0,0.8)]
                    ${hero ? 'px-3 py-3' : 'px-2.5 py-2'}`}
            >
                {(p.images.length > 0 || p.mode !== 'normal') && (
                    <div className="flex flex-wrap items-center gap-2 px-2 pb-2 pt-1">
                        {p.images.map((img, idx) => (
                            <div key={idx} className="relative h-14 w-14">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={img} alt={`Attachment ${idx + 1}`} className="h-full w-full rounded-xl border border-border object-cover" />
                                <button
                                    onClick={() => p.onRemoveImage(idx)}
                                    className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full border border-border bg-background text-foreground shadow"
                                    aria-label="Remove attachment"
                                >
                                    <X size={10} />
                                </button>
                            </div>
                        ))}
                        {p.mode !== 'normal' && (
                            <span className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold ${p.mode === 'thinking' ? 'bg-blue-500/10 text-blue-600 dark:text-blue-300' : 'bg-violet-500/10 text-violet-600 dark:text-violet-300'}`}>
                                {p.mode === 'thinking' ? <Brain size={13} /> : <Telescope size={13} />}
                                {p.mode === 'thinking' ? 'Thinking' : 'Deep research'}
                                <button onClick={() => p.onModeChange('normal')} className="ml-0.5 opacity-70 hover:opacity-100" aria-label="Turn off mode">
                                    <X size={11} />
                                </button>
                            </span>
                        )}
                    </div>
                )}

                <div className="flex items-end gap-1">
                    <div className="relative">
                        <button
                            onClick={(e) => { e.stopPropagation(); p.onMenuOpenChange(!p.menuOpen) }}
                            className={`flex h-11 w-11 items-center justify-center rounded-full transition-colors ${p.menuOpen ? 'bg-black/5 text-foreground dark:bg-white/10' : 'text-muted-foreground hover:bg-black/5 hover:text-foreground dark:hover:bg-white/10'}`}
                            aria-label="More options"
                        >
                            <Plus size={22} className={`transition-transform duration-300 ${p.menuOpen ? 'rotate-45' : ''}`} />
                        </button>
                        <AnimatePresence>
                            {p.menuOpen && (
                                <motion.div
                                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, y: 8, scale: 0.96 }}
                                    transition={{ duration: 0.18 }}
                                    onClick={(e) => e.stopPropagation()}
                                    className="absolute bottom-full left-0 z-50 mb-2 w-60 origin-bottom-left rounded-2xl border border-border bg-popover p-1.5 shadow-2xl dark:bg-[#28292a]"
                                >
                                    {[
                                        { icon: Paperclip, label: 'Add photos & files', run: p.onAttach },
                                        { icon: ImageIcon, label: 'Create image', run: p.onCreateImage },
                                        { icon: Lightbulb, label: 'Thinking', run: () => p.onModeChange('thinking') },
                                        { icon: Telescope, label: 'Deep research', run: () => p.onModeChange('research') },
                                    ].map(item => (
                                        <button
                                            key={item.label}
                                            onClick={() => { item.run(); p.onMenuOpenChange(false) }}
                                            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-foreground/80 transition-colors hover:bg-black/5 hover:text-foreground dark:hover:bg-white/10"
                                        >
                                            <item.icon size={17} />
                                            {item.label}
                                        </button>
                                    ))}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    <textarea
                        ref={ref}
                        dir="auto"
                        rows={1}
                        value={p.value}
                        onChange={(e) => p.onChange(e.target.value)}
                        onKeyDown={p.onKeyDown}
                        onPaste={p.onPaste}
                        placeholder={p.placeholder ?? 'Ask IndusAI'}
                        className={`min-w-0 flex-1 resize-none bg-transparent py-[11px] leading-6 text-foreground outline-none placeholder:text-muted-foreground/80 ${hero ? 'text-[17px]' : 'text-[15.5px]'}`}
                    />

                    <ModelPicker value={p.model} onChange={p.onModelChange} below={hero} />
                    <button type="button" onClick={dictate} aria-pressed={dictating} title="Type with your voice" className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors ${dictating ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400' : 'text-muted-foreground hover:bg-black/5 hover:text-foreground dark:hover:bg-white/10'}`} aria-label="Type with your voice">
                        <Mic size={20} />
                    </button>
                    {!canSend && (
                        <button type="button" onClick={() => { dictation.current?.abort(); unlockSpeech(); p.onTalk() }} title="Talk with IndusAI" aria-label="Talk with IndusAI" className="flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-[#0a2147] px-3 text-sm font-semibold text-white transition-colors hover:bg-[#12336b] sm:px-4 dark:bg-[#7ef0de] dark:text-[#061226] dark:hover:bg-[#a5f6e9]">
                            <AudioLines size={19} />
                            <span className="hidden sm:inline">Talk</span>
                        </button>
                    )}
                    <AnimatePresence initial={false}>
                        {canSend && (
                            <motion.button
                                key="send"
                                initial={{ opacity: 0, scale: 0.6, width: 0 }}
                                animate={{ opacity: 1, scale: 1, width: 44 }}
                                exit={{ opacity: 0, scale: 0.6, width: 0 }}
                                transition={{ duration: 0.22, ease }}
                                onClick={p.onSend}
                                className="flex h-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#4285f4] to-[#7c5cff] text-white shadow-lg shadow-blue-500/30 transition-transform hover:scale-105 active:scale-95"
                                aria-label="Send message"
                            >
                                <ArrowUp size={20} strokeWidth={2.4} />
                            </motion.button>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </motion.div>
    )
}

'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Check, ChevronDown, Languages, Search, Sparkles } from 'lucide-react'
import { AUTO_LANGUAGE, LANGUAGES, languageOf } from '@/lib/languages'

const KEY = 'chatLanguage'
export const savedLanguage = () => languageOf(localStorage.getItem(KEY))

/** The reply language, remembered on this device. */
export function useChatLanguage() {
    const [code, setCode] = useState(AUTO_LANGUAGE)
    useEffect(() => { setCode(savedLanguage()?.code ?? AUTO_LANGUAGE) }, [])
    const choose = (next: string) => {
        setCode(next)
        localStorage.setItem(KEY, next)
    }
    return [code, choose] as const
}

type Props = { value: string; onChange: (code: string) => void }

/** Language button for the chat header, with a searchable list. */
export function LanguagePicker({ value, onChange }: Props) {
    const [open, setOpen] = useState(false)
    const [query, setQuery] = useState('')
    const root = useRef<HTMLDivElement>(null)
    const current = languageOf(value)

    useEffect(() => {
        if (!open) { setQuery(''); return }
        const outside = (e: MouseEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false) }
        const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
        document.addEventListener('mousedown', outside)
        document.addEventListener('keydown', esc)
        return () => { document.removeEventListener('mousedown', outside); document.removeEventListener('keydown', esc) }
    }, [open])

    const q = query.trim().toLowerCase()
    const found = LANGUAGES.filter(l => !q || l.name.toLowerCase().includes(q) || l.native.toLowerCase().includes(q))
    const pick = (code: string) => { onChange(code); setOpen(false) }
    const rowClass = (on: boolean) => `flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors hover:bg-black/5 dark:hover:bg-white/10 ${on ? 'bg-[#d3e3fd]/60 dark:bg-[#1f3760]/60' : ''}`
    const tick = <Check size={16} className="ml-auto shrink-0 text-[#0b57d0] dark:text-[#a8c7fa]" />

    return (
        <div ref={root} className="relative">
            <button
                type="button"
                onClick={() => setOpen(o => !o)}
                aria-haspopup="dialog"
                aria-expanded={open}
                aria-label={`Reply language: ${current?.name ?? 'Auto'}`}
                title="Choose the reply language"
                className={`flex h-9 items-center gap-1.5 rounded-full border border-border px-2.5 text-sm font-medium transition-colors sm:px-3 ${open ? 'bg-black/5 text-foreground dark:bg-white/10' : 'text-foreground/80 hover:bg-black/5 hover:text-foreground dark:hover:bg-white/10'}`}
            >
                <Languages size={16} className="shrink-0" />
                <span className="max-w-[92px] truncate">{current?.native ?? 'Auto'}</span>
                <ChevronDown size={14} className={`hidden shrink-0 transition-transform sm:block ${open ? 'rotate-180' : ''}`} />
            </button>
            <AnimatePresence>
                {open && (
                    <motion.div
                        role="dialog"
                        aria-label="Reply language"
                        initial={{ opacity: 0, y: -8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -8, scale: 0.98 }}
                        transition={{ duration: 0.16 }}
                        className="fixed inset-x-3 top-16 z-[70] origin-top-right overflow-hidden rounded-2xl border border-border bg-popover shadow-2xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-[340px] dark:bg-[#28292a]"
                    >
                        <div className="border-b border-border p-3">
                            <p className="px-1 text-sm font-semibold text-foreground">IndusAI replies in</p>
                            <label className="mt-2 flex items-center gap-2 rounded-xl bg-black/5 px-3 dark:bg-white/10">
                                <Search size={15} className="shrink-0 text-muted-foreground" />
                                <input autoFocus value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => { const first = found.find(l => !l.soon); if (e.key === 'Enter' && q && first) pick(first.code) }} placeholder="Search a language" aria-label="Search a language" className="h-10 min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground" />
                            </label>
                        </div>
                        <div className="max-h-[min(400px,55vh)] overflow-y-auto p-1.5" data-lenis-prevent>
                            {!q && (
                                <button type="button" aria-pressed={!current} onClick={() => pick(AUTO_LANGUAGE)} className={rowClass(!current)}>
                                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#4285f4] to-[#7c5cff] text-white"><Sparkles size={15} /></span>
                                    <span><span className="block text-sm font-medium text-foreground">Auto</span><span className="block text-xs text-muted-foreground">Same language you write in</span></span>
                                    {!current && tick}
                                </button>
                            )}
                            {found.map(l => (
                                <button key={l.code} type="button" disabled={l.soon} aria-pressed={l.code === value} onClick={() => pick(l.code)} className={`${rowClass(l.code === value)} disabled:pointer-events-none disabled:opacity-55`}>
                                    <span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-black/5 text-[15px] font-semibold text-foreground dark:bg-white/10">{l.native.match(/^\P{M}\p{M}*/u)?.[0]}</span>
                                    <span className="min-w-0">
                                        <span className="block truncate text-sm font-medium text-foreground">{l.native}</span>
                                        <span className="block text-xs text-muted-foreground">{l.name}</span>
                                    </span>
                                    {l.beta && <span title="The AI knows this language less well and can make more mistakes" className="ml-auto rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">Beta</span>}
                                    {l.soon && <span className="ml-auto rounded-full bg-black/5 px-2 py-0.5 text-[11px] font-semibold text-muted-foreground dark:bg-white/10">Soon</span>}
                                    {l.code === value && <Check size={16} className={`${l.beta ? '' : 'ml-auto'} shrink-0 text-[#0b57d0] dark:text-[#a8c7fa]`} />}
                                </button>
                            ))}
                            {!found.length && <p className="px-3 py-6 text-center text-sm text-muted-foreground">No language matches “{query}”.</p>}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}

const QUICK = ['en', 'hi', 'hinglish', 'bn', 'ta', 'te', 'mr']

/** One-tap choices on a fresh chat; the header button holds the full list. */
export function LanguageChips({ value, onChange }: Props) {
    const codes = value === AUTO_LANGUAGE || QUICK.includes(value) ? QUICK : [value, ...QUICK.slice(0, 6)]
    return (
        <div role="group" aria-label="Reply language" className="flex flex-wrap items-center justify-center gap-1.5">
            <span className="mr-1 flex items-center gap-1.5 text-[13px] text-muted-foreground"><Languages size={15} /> Reply in</span>
            {[AUTO_LANGUAGE, ...codes].map(c => (
                <button key={c} type="button" aria-pressed={c === value} title={languageOf(c)?.name ?? 'Same language you write in'} onClick={() => onChange(c)} className={`h-8 rounded-full px-3 text-[13px] font-medium transition-colors ${c === value ? 'bg-[#0b57d0] text-white dark:bg-[#a8c7fa] dark:text-[#062e6f]' : 'text-foreground/75 hover:bg-black/5 hover:text-foreground dark:hover:bg-white/10'}`}>
                    {languageOf(c)?.native ?? 'Auto'}
                </button>
            ))}
        </div>
    )
}

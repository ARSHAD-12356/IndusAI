'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Check, ChevronDown, Cpu, Lock } from 'lucide-react'
import { AUTO_MODEL, FREE_MODELS, PAID_MODELS, chatModel, type ChatModel } from '@/lib/chat-models'

const KEY = 'chatModel'

/** The chosen chat model, remembered on this device. */
export function useChatModel() {
    const [model, setModel] = useState(AUTO_MODEL)
    useEffect(() => {
        const saved = chatModel(localStorage.getItem(KEY))
        if (saved && !saved.paid) setModel(saved.id)
    }, [])
    const choose = (id: string) => {
        setModel(id)
        localStorage.setItem(KEY, id)
    }
    return [model, choose] as const
}

/** Model button inside the composer. The menu is placed against the composer box, so it fits small screens. */
export function ModelPicker({ value, onChange, below }: { value: string; onChange: (id: string) => void; below?: boolean }) {
    const [open, setOpen] = useState(false)
    const root = useRef<HTMLDivElement>(null)
    const router = useRouter()

    useEffect(() => {
        if (!open) return
        const outside = (e: MouseEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false) }
        const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
        document.addEventListener('mousedown', outside)
        document.addEventListener('keydown', esc)
        return () => { document.removeEventListener('mousedown', outside); document.removeEventListener('keydown', esc) }
    }, [open])

    const pick = (m: ChatModel) => {
        setOpen(false)
        if (m.paid) router.push(`/upgrade?model=${encodeURIComponent(m.id)}`)
        else onChange(m.id)
    }

    const row = (m: ChatModel) => (
        <button
            key={m.id}
            type="button"
            role="menuitemradio"
            aria-checked={m.id === value}
            onClick={() => pick(m)}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-1.5 text-left transition-colors hover:bg-black/5 dark:hover:bg-white/10"
        >
            <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-foreground">{m.name}</span>
                <span className="block truncate text-xs text-muted-foreground">{m.note}</span>
            </span>
            {m.paid
                ? <span className="flex shrink-0 items-center gap-1 rounded-full bg-violet-500/15 px-2 py-0.5 text-[11px] font-semibold text-violet-700 dark:text-violet-300"><Lock size={10} /> Pro</span>
                : m.id === value && <Check size={16} className="shrink-0 text-[#0b57d0] dark:text-[#a8c7fa]" />}
        </button>
    )
    const heading = 'px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground'

    return (
        <div ref={root}>
            <button
                type="button"
                onClick={() => setOpen(o => !o)}
                aria-haspopup="menu"
                aria-expanded={open}
                aria-label={`Model: ${chatModel(value)?.name}`}
                title="Choose a model"
                className={`flex h-11 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-[13px] font-medium transition-colors sm:px-3 ${open ? 'bg-black/5 text-foreground dark:bg-white/10' : 'text-muted-foreground hover:bg-black/5 hover:text-foreground dark:hover:bg-white/10'}`}
            >
                <Cpu size={18} className="sm:hidden" />
                <span className="hidden max-w-[150px] truncate sm:block">{chatModel(value)?.name}</span>
                <ChevronDown size={14} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
            </button>
            <AnimatePresence>
                {open && (
                    <motion.div
                        role="menu"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 8 }}
                        transition={{ duration: 0.16 }}
                        className={`absolute right-2 z-50 w-[min(300px,calc(100%-1rem))] overflow-y-auto rounded-2xl border border-border bg-popover p-1.5 shadow-2xl dark:bg-[#28292a] ${below ? 'top-full mt-2 max-h-[min(420px,40vh)]' : 'bottom-full mb-2 max-h-[min(420px,60vh)]'}`}
                    >
                        <p className={heading}>Free</p>
                        {FREE_MODELS.map(row)}
                        <div className="mx-3 my-1.5 border-t border-border" />
                        <p className={heading}>Pro plan</p>
                        {PAID_MODELS.map(row)}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}

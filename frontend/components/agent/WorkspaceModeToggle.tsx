'use client'

import { useId, useRef, type KeyboardEvent } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Bot, MessageSquare } from 'lucide-react'

export type WorkspaceMode = 'agent' | 'chat'

const MODES = [
    { id: 'agent', label: 'Agent', hint: 'Agent: plans and finishes tasks for you', icon: Bot },
    { id: 'chat', label: 'Chat', hint: 'Chat: ask anything, get quick answers', icon: MessageSquare },
] as const

/** Segmented switch between the Agent and Chat workspaces, shown in both. */
export function WorkspaceModeToggle({
    mode,
    onChange,
    className = '',
}: {
    mode: WorkspaceMode
    onChange: (mode: WorkspaceMode) => void
    className?: string
}) {
    const thumbId = useId()
    const reduce = useReducedMotion()
    const refs = useRef<(HTMLButtonElement | null)[]>([])

    // Arrow keys move between the two options (standard tablist behaviour)
    const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return
        e.preventDefault()
        const current = MODES.findIndex(m => m.id === mode)
        const next = e.key === 'Home' ? 0 : e.key === 'End' ? MODES.length - 1 : (current + (e.key === 'ArrowRight' ? 1 : -1) + MODES.length) % MODES.length
        onChange(MODES[next].id)
        refs.current[next]?.focus()
    }

    return (
        <div
            role="tablist"
            aria-label="Workspace"
            onKeyDown={onKeyDown}
            className={`inline-flex items-center rounded-full border border-slate-200/80 bg-white/70 p-1 shadow-[inset_0_1px_2px_rgba(15,23,42,0.06)] backdrop-blur-md dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[inset_0_1px_2px_rgba(0,0,0,0.4)] ${className}`}
        >
            {MODES.map(({ id, label, hint, icon: Icon }, i) => {
                const isActive = mode === id
                return (
                    <button
                        key={id}
                        ref={el => { refs.current[i] = el }}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-label={label}
                        tabIndex={isActive ? 0 : -1}
                        title={hint}
                        onClick={() => !isActive && onChange(id)}
                        className={`relative flex h-8 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold tracking-tight outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-violet-500/60 focus-visible:ring-offset-1 focus-visible:ring-offset-transparent min-[380px]:px-3.5 ${isActive
                            ? 'text-white'
                            : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                            }`}
                    >
                        {isActive && (
                            <motion.span
                                layoutId={`mode-thumb-${thumbId}`}
                                transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 480, damping: 36 }}
                                className="absolute inset-0 rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 shadow-[0_4px_14px_-2px_rgba(124,58,237,0.55),inset_0_1px_0_rgba(255,255,255,0.25)]"
                            />
                        )}
                        <Icon size={15} strokeWidth={2.2} className="relative z-10 shrink-0" />
                        <span className="relative z-10 hidden min-[380px]:inline">{label}</span>
                    </button>
                )
            })}
        </div>
    )
}

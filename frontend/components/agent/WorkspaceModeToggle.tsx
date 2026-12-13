import { Bot, MessageSquare } from 'lucide-react'

export type WorkspaceMode = 'agent' | 'chat'

const MODES = [
    { id: 'agent', label: 'Agent Mode', icon: Bot },
    { id: 'chat', label: 'Chat Mode', icon: MessageSquare },
] as const

/** Pill switch between Agent Mode and Chat Mode, shown in both workspaces. */
export function WorkspaceModeToggle({
    mode,
    onChange,
    className = '',
}: {
    mode: WorkspaceMode
    onChange: (mode: WorkspaceMode) => void
    className?: string
}) {
    return (
        <div
            role="tablist"
            aria-label="Workspace mode"
            className={`flex items-center gap-1 rounded-full border border-border bg-accent p-1 ${className}`}
        >
            {MODES.map(({ id, label, icon: Icon }) => {
                const isActive = mode === id
                return (
                    <button
                        key={id}
                        role="tab"
                        aria-selected={isActive}
                        title={label}
                        onClick={() => onChange(id)}
                        className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-all sm:px-4 ${isActive
                            ? 'bg-background text-foreground shadow-sm'
                            : 'text-muted-foreground hover:text-foreground'
                            }`}
                    >
                        <Icon size={15} />
                        <span className="hidden sm:inline">{label}</span>
                    </button>
                )
            })}
        </div>
    )
}

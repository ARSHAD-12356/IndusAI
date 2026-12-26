import type { ReactNode } from 'react'
import { AgentToolsShell } from '@/components/agent-tools/AgentToolsShell'

export default function AgentsLayout({ children }: { children: ReactNode }) {
    return <AgentToolsShell>{children}</AgentToolsShell>
}

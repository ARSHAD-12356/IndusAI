import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { AGENT_TOOLS, isAgentToolId } from '@/lib/agent-tools/config'
import { AgentWorkspace } from '@/components/agent-tools/AgentWorkspace'

type Props = { params: Promise<{ tool: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { tool } = await params
    return { title: isAgentToolId(tool) ? `${AGENT_TOOLS[tool].title} · IndusAI` : 'Agent · IndusAI' }
}

export default async function AgentToolPage({ params }: Props) {
    const { tool } = await params
    if (!isAgentToolId(tool)) notFound()
    return <AgentWorkspace tool={tool} />
}

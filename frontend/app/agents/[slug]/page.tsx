import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { AgentPageView } from '@/components/pages/AgentPageView'
import { AGENT_PAGES, AGENT_SLUGS } from '@/lib/agents'
import type { AgentSlug } from '@/lib/site'

export function generateStaticParams() {
    return AGENT_SLUGS.map(slug => ({ slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const { slug } = await params
    const agent = AGENT_PAGES[slug as AgentSlug]
    if (!agent) return {}
    return { title: `${agent.name} · IndusAI`, description: agent.subtitle }
}

export default async function AgentPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params
    if (!(slug in AGENT_PAGES)) notFound()
    return <AgentPageView slug={slug as AgentSlug} />
}

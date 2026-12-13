import type { Metadata } from 'next'
import { HelpView } from '@/components/pages/HelpView'

export const metadata: Metadata = { title: 'Help Center · IndusAI', description: 'Answers to common questions about IndusAI, Agent Mode, Chat Mode, billing and privacy.' }
export default function Page() { return <HelpView /> }

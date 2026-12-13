import type { Metadata } from 'next'
import { ChangelogView } from '@/components/pages/ChangelogView'

export const metadata: Metadata = { title: 'Changelog · IndusAI', description: 'Everything new in IndusAI, newest first.' }
export default function Page() { return <ChangelogView /> }

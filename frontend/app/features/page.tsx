import type { Metadata } from 'next'
import { FeaturesView } from '@/components/pages/FeaturesView'

export const metadata: Metadata = { title: 'Features · IndusAI', description: 'Agents that finish the job: research, code, images, voice and memory in one workspace.' }
export default function Page() { return <FeaturesView /> }

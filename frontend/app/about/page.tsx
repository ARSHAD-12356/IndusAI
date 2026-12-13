import type { Metadata } from 'next'
import { AboutView } from '@/components/pages/AboutView'

export const metadata: Metadata = { title: 'About · IndusAI', description: 'IndusAI is building AI agents for every profession, starting with students.' }
export default function Page() { return <AboutView /> }

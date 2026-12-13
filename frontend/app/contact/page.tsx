import type { Metadata } from 'next'
import { ContactView } from '@/components/pages/ContactView'

export const metadata: Metadata = { title: 'Contact · IndusAI', description: 'Questions, feedback or partnerships. Send the IndusAI team a message.' }
export default function Page() { return <ContactView /> }

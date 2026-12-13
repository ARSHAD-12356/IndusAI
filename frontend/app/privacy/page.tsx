import type { Metadata } from 'next'
import { LegalView } from '@/components/pages/LegalView'

export const metadata: Metadata = { title: 'Privacy Policy · IndusAI' }
export default function Page() { return <LegalView doc="privacy" /> }

import type { Metadata } from 'next'
import { LegalView } from '@/components/pages/LegalView'

export const metadata: Metadata = { title: 'Terms of Service · IndusAI' }
export default function Page() { return <LegalView doc="terms" /> }

import type { Metadata } from 'next'
import { PricingView } from '@/components/pages/PricingView'

export const metadata: Metadata = { title: 'Pricing · IndusAI', description: 'Start free. Upgrade to Pro for ₹199 a month or ₹1,999 a year.' }
export default function Page() { return <PricingView /> }

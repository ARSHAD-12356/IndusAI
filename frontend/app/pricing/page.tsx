import type { Metadata } from 'next'
import { PricingView } from '@/components/pages/PricingView'

export const metadata: Metadata = { title: 'Pricing · IndusAI', description: 'Start free. Upgrade to Pro or Team when your agent becomes part of your day.' }
export default function Page() { return <PricingView /> }

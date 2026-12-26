import type { Metadata } from 'next'
import { Suspense } from 'react'
import { UpgradeView } from '@/components/pages/UpgradeView'

export const metadata: Metadata = { title: 'Upgrade to Pro · IndusAI', description: 'IndusAI Pro: ₹199 a month or ₹1,999 a year.' }
export default function Page() { return <Suspense><UpgradeView /></Suspense> }

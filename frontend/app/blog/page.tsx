import type { Metadata } from 'next'
import { BlogIndexView } from '@/components/pages/BlogView'

export const metadata: Metadata = { title: 'Blog · IndusAI', description: 'Guides, ideas and product stories from the IndusAI team.' }
export default function Page() { return <BlogIndexView /> }

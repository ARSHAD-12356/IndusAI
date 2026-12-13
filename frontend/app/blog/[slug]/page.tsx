import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { BlogPostView } from '@/components/pages/BlogView'
import { BLOG_POSTS } from '@/lib/blog'

export function generateStaticParams() {
    return BLOG_POSTS.map(p => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const { slug } = await params
    const post = BLOG_POSTS.find(p => p.slug === slug)
    return post ? { title: `${post.title} · IndusAI`, description: post.excerpt } : {}
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params
    if (!BLOG_POSTS.some(p => p.slug === slug)) notFound()
    return <BlogPostView slug={slug} />
}

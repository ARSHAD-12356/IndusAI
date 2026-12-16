'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence, useScroll, useSpring, useTransform } from 'framer-motion'
import { ArrowUpRight, ArrowLeft, Clock } from 'lucide-react'
import { gsap, useGSAP, MQ } from '@/lib/gsap'
import { BLOG_POSTS, BLOG_CATEGORIES, formatDate, type BlogPost } from '@/lib/blog'
import { SiteShell, PageHero, PageCTA } from '@/components/site/SiteShell'
import { TiltCard } from '@/components/site/ui'

/** Abstract cover art for a post: gradient with layered shapes that move apart in 3D on hover. */
function Cover({ post, big = false }: { post: BlogPost; big?: boolean }) {
    return (
        <div className={`relative overflow-hidden bg-gradient-to-br ${post.gradient} ${big ? 'h-full min-h-[320px]' : 'aspect-[16/10]'}`}>
            <div className="absolute inset-0 opacity-30 [background-image:linear-gradient(rgba(255,255,255,.25)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.25)_1px,transparent_1px)] [background-size:32px_32px]" />
            <div className="absolute inset-0 [transform-style:preserve-3d]">
                <span className="absolute left-[12%] top-[18%] h-[38%] w-[38%] rounded-full border-2 border-white/40 transition-transform duration-700 [transform:translateZ(20px)] group-hover:[transform:translateZ(60px)_rotate(25deg)]" />
                <span className="absolute bottom-[14%] right-[12%] h-[30%] w-[44%] rounded-3xl bg-white/20 backdrop-blur-sm transition-transform duration-700 [transform:translateZ(40px)] group-hover:[transform:translateZ(90px)_translateY(-10px)]" />
                <span className="absolute right-[30%] top-[25%] h-6 w-6 rounded-full bg-white/80 transition-transform duration-700 group-hover:[transform:translate(-30px,20px)_scale(1.5)]" />
            </div>
            <span className="absolute bottom-4 left-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-900">{post.category}</span>
        </div>
    )
}

export function BlogIndexView() {
    const [cat, setCat] = useState<(typeof BLOG_CATEGORIES)[number]>('All')
    const gridRef = useRef<HTMLElement>(null)
    const [featured, ...rest] = BLOG_POSTS
    const list = cat === 'All' ? rest : BLOG_POSTS.filter(p => p.category === cat)

    useGSAP(() => {
        const mm = gsap.matchMedia()
        mm.add(MQ.motion, () => {
            // cards unfold upward from a flat, tilted-away position
            gsap.from('[data-post]', {
                rotateX: -75, y: 80, opacity: 0, transformOrigin: '50% 100%',
                duration: 1.1, ease: 'power3.out', stagger: 0.12,
                scrollTrigger: { trigger: '[data-post-grid]', start: 'top 85%' },
            })
        })
    }, { scope: gridRef })

    return (
        <SiteShell>
            <PageHero eyebrow="Blog" title="Ideas, guides and" highlight="product stories." subtitle="How people use AI agents for real work, and what we are learning while building IndusAI.">
                <Link href={`/blog/${featured.slug}`} className="block text-left">
                    <TiltCard max={5} className="mx-auto max-w-6xl">
                        <div className="grid grid-cols-1 overflow-hidden rounded-[32px] border border-slate-200 bg-white shadow-[0_40px_90px_-40px_rgba(15,23,42,0.45)] md:grid-cols-[1.1fr_1fr] dark:border-white/10 dark:bg-[#0f0d24]">
                            <div className="[perspective:900px]"><Cover post={featured} big /></div>
                            <div className="flex flex-col justify-center p-8 sm:p-12">
                                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-600 dark:text-cyan-300">Featured</p>
                                <h2 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-4xl dark:text-white">{featured.title}</h2>
                                <p className="mt-4 text-slate-600 dark:text-slate-400">{featured.excerpt}</p>
                                <p className="mt-6 flex items-center gap-3 text-sm text-slate-500">{formatDate(featured.date)} · <Clock size={14} /> {featured.minutes} min read</p>
                                <span className="mt-8 inline-flex items-center gap-2 font-semibold text-slate-900 dark:text-white">Read article <ArrowUpRight size={18} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></span>
                            </div>
                        </div>
                    </TiltCard>
                </Link>
            </PageHero>

            <section ref={gridRef} className="mx-auto max-w-[80rem] px-5 pb-12 lg:px-8">
                <div className="flex flex-wrap gap-2">
                    {BLOG_CATEGORIES.map(c => (
                        <button key={c} onClick={() => setCat(c)} className={`relative rounded-full px-5 py-2 text-sm font-semibold transition-colors ${cat === c ? 'text-white' : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'}`}>
                            {cat === c && <motion.span layoutId="blog-cat" className="absolute inset-0 -z-10 rounded-full bg-slate-900 dark:bg-gradient-to-r dark:from-cyan-500 dark:to-blue-600" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                            <span className="relative">{c}</span>
                        </button>
                    ))}
                </div>
                <motion.div data-post-grid layout className="mt-10 grid grid-cols-1 gap-6 [perspective:1400px] sm:grid-cols-2 lg:grid-cols-3">
                    <AnimatePresence mode="popLayout">
                        {list.map(p => (
                            <motion.div key={p.slug} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.35 }} className="h-full">
                                <div data-post className="h-full">
                                <TiltCard max={9} className="h-full">
                                    <Link href={`/blog/${p.slug}`} className="flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white dark:border-white/10 dark:bg-white/[0.03]">
                                        <div className="[perspective:700px]"><Cover post={p} /></div>
                                        <div className="flex flex-1 flex-col p-6">
                                            <p className="text-xs text-slate-500">{formatDate(p.date)} · {p.minutes} min read</p>
                                            <h3 className="mt-2 text-lg font-bold leading-snug text-slate-900 dark:text-white">{p.title}</h3>
                                            <p className="mt-2 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">{p.excerpt}</p>
                                        </div>
                                    </Link>
                                </TiltCard>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </motion.div>
            </section>
            <PageCTA />
        </SiteShell>
    )
}

export function BlogPostView({ slug }: { slug: string }) {
    const post = BLOG_POSTS.find(p => p.slug === slug)!
    const more = BLOG_POSTS.filter(p => p.slug !== slug).slice(0, 3)
    const ref = useRef<HTMLElement>(null)
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
    const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 25 })
    const { scrollY } = useScroll()
    const coverY = useTransform(scrollY, [0, 600], [0, 140])
    const coverRotate = useTransform(scrollY, [0, 600], [0, 12])

    useGSAP(() => {
        const mm = gsap.matchMedia()
        mm.add(MQ.motion, () => {
            gsap.utils.toArray<HTMLElement>('[data-block]').forEach(el => {
                gsap.from(el, { y: 40, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } })
            })
        })
    }, { scope: ref })

    return (
        <SiteShell>
            <motion.div style={{ scaleX: progress }} className="fixed inset-x-0 top-0 z-[60] h-1 origin-left bg-gradient-to-r from-cyan-500 via-blue-500 to-violet-500" />
            <article ref={ref} className="pb-10">
                <header className="mx-auto max-w-3xl px-5 pt-14 text-center">
                    <Link href="/blog" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white"><ArrowLeft size={16} /> All articles</Link>
                    <p className="mt-8 text-xs font-semibold uppercase tracking-[0.2em] text-sky-600 dark:text-cyan-300">{post.category}</p>
                    <h1 className="mt-4 text-4xl font-bold leading-[1.1] tracking-tight text-slate-900 sm:text-5xl dark:text-white">{post.title}</h1>
                    <p className="mt-5 text-lg text-slate-600 dark:text-slate-400">{post.excerpt}</p>
                    <p className="mt-6 text-sm text-slate-500">IndusAI Team · {formatDate(post.date)} · {post.minutes} min read</p>
                </header>
                <div className="mx-auto mt-12 max-w-5xl px-5 [perspective:1200px]">
                    <motion.div style={{ y: coverY, rotateX: coverRotate }} className="group overflow-hidden rounded-[32px] shadow-[0_40px_90px_-40px_rgba(15,23,42,0.5)]">
                        <Cover post={post} big />
                    </motion.div>
                </div>
                <div className="mx-auto mt-16 max-w-2xl space-y-10 px-5">
                    {post.body.map((block, i) => (
                        <div key={i} data-block>
                            {block.h && <h2 className="mb-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{block.h}</h2>}
                            {block.p.map((para, j) => <p key={j} className="mb-4 text-lg leading-[1.8] text-slate-700 dark:text-slate-300">{para}</p>)}
                        </div>
                    ))}
                </div>
            </article>
            <section className="mx-auto max-w-[80rem] px-5 py-16 lg:px-8">
                <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Keep reading</h2>
                <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
                    {more.map(p => (
                        <TiltCard key={p.slug} max={9}>
                            <Link href={`/blog/${p.slug}`} className="block overflow-hidden rounded-3xl border border-slate-200 bg-white dark:border-white/10 dark:bg-white/[0.03]">
                                <div className="[perspective:700px]"><Cover post={p} /></div>
                                <p className="p-5 font-semibold leading-snug text-slate-900 dark:text-white">{p.title}</p>
                            </Link>
                        </TiltCard>
                    ))}
                </div>
            </section>
        </SiteShell>
    )
}

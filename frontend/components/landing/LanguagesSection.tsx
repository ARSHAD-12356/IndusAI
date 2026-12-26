'use client'

import { useEffect, useRef, useState, type ComponentType } from 'react'
import Link from 'next/link'
import { ArrowRight, BriefcaseBusiness, CodeXml, GraduationCap, Heart, Presentation, Stethoscope } from 'lucide-react'
import { gsap, useGSAP, MQ } from '@/lib/gsap'
import { READY_LANGUAGES, languageOf } from '@/lib/languages'

type Demo = { who: string; lang: string; icon: ComponentType<{ size?: number; className?: string }>; gradient: string; ask: string; answer: string; english: string }

/** One everyday request per profession, each in a different language. */
const DEMOS: Demo[] = [
    { who: 'Student', lang: 'hi', icon: GraduationCap, gradient: 'from-violet-500 to-blue-500', ask: 'प्रकाश संश्लेषण आसान शब्दों में समझाओ', answer: 'पौधे धूप, पानी और हवा से अपना भोजन खुद बनाते हैं। इसी को प्रकाश संश्लेषण कहते हैं।', english: 'Explain photosynthesis in simple words' },
    { who: 'Doctor', lang: 'ta', icon: Stethoscope, gradient: 'from-emerald-500 to-cyan-500', ask: 'சர்க்கரை நோயாளிக்கு உணவு அறிவுரை எழுதுங்கள்', answer: 'தினமும் ஒரே நேரத்தில் சாப்பிடுங்கள். இனிப்பு பானங்களைத் தவிர்த்து, காய்கறிகளை அதிகம் சேருங்கள்.', english: 'Write diet advice for a diabetes patient' },
    { who: 'Engineer', lang: 'te', icon: CodeXml, gradient: 'from-sky-500 to-indigo-600', ask: 'నా వెబ్‌సైట్ ఎందుకు నెమ్మదిగా ఉంది?', answer: 'పెద్ద చిత్రాలు కారణం కావచ్చు. వాటి పరిమాణం తగ్గించి, మళ్లీ వేగాన్ని పరీక్షించండి.', english: 'Why is my website slow?' },
    { who: 'Teacher', lang: 'bn', icon: Presentation, gradient: 'from-amber-500 to-rose-500', ask: 'সপ্তম শ্রেণির জন্য ভগ্নাংশের পাঠ পরিকল্পনা দাও', answer: 'প্রথমে রুটি ভাগ করে ভগ্নাংশ বোঝান। তারপর ছাত্রদের পাঁচটি সহজ অঙ্ক করতে দিন।', english: 'Give me a lesson plan on fractions for Class 7' },
    { who: 'Business', lang: 'gu', icon: BriefcaseBusiness, gradient: 'from-fuchsia-500 to-rose-500', ask: 'મારી સાડીની દુકાન માટે દિવાળીની પોસ્ટ લખો', answer: 'આ દિવાળીએ નવા રંગ, નવી સાડી! અમારી દુકાને પધારો અને નવું કલેક્શન જુઓ.', english: 'Write a Diwali post for my saree shop' },
    { who: 'Everyone', lang: 'mr', icon: Heart, gradient: 'from-cyan-500 to-blue-600', ask: 'सुट्टीचा अर्ज लिहून द्या', answer: 'माननीय महोदय, तब्येत बरी नसल्यामुळे मला दोन दिवसांची रजा मंजूर करावी, ही विनंती.', english: 'Write a leave application for me' },
]

/** Every language on a slowly turning sphere. Drag to spin it; pick a word to bring it to the front. */
function LanguageGlobe({ active, onPick }: { active: string; onPick: (code: string) => void }) {
    const box = useRef<HTMLDivElement>(null)
    const words = useRef<(HTMLButtonElement | null)[]>([])
    const ring = useRef<HTMLDivElement>(null)
    const target = useRef(active)
    target.current = active

    useEffect(() => {
        const el = box.current!
        const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        // evenly spread points on a sphere
        const points = READY_LANGUAGES.map((_, i) => {
            const y = 1 - ((i + 0.5) / READY_LANGUAGES.length) * 2
            const r = Math.sqrt(1 - y * y)
            const a = i * Math.PI * (3 - Math.sqrt(5))
            return { x: Math.cos(a) * r, y, z: Math.sin(a) * r }
        })
        let spin = 0, tilt = -0.2, speed = 0, frame = 0, last = 0, seen = target.current, toFront = true
        let drag: { x: number; y: number } | null = null

        const draw = () => {
            const R = el.clientWidth * 0.4
            const cs = Math.cos(spin), ss = Math.sin(spin), ct = Math.cos(tilt), st = Math.sin(tilt)
            points.forEach((p, i) => {
                const w = words.current[i]
                if (!w) return
                const x = p.x * cs + p.z * ss, z0 = -p.x * ss + p.z * cs
                const y = p.y * ct - z0 * st, z = p.y * st + z0 * ct
                const depth = (z + 1) / 2
                w.style.transform = `translate(-50%, -50%) translate3d(${(x * R).toFixed(1)}px, ${(y * R).toFixed(1)}px, 0) scale(${(0.55 + depth * 0.6).toFixed(3)})`
                w.style.opacity = (0.16 + depth * 0.84).toFixed(2)
                w.style.zIndex = String(Math.round(depth * 100) + (z > 0 ? 20 : 0))
                w.style.pointerEvents = z > -0.1 ? 'auto' : 'none'
            })
            if (ring.current) ring.current.style.transform = `rotateX(72deg) rotateZ(${spin * 57}deg)`
        }
        const step = (now: number) => {
            const dt = Math.min(40, now - (last || now)) / 1000
            last = now
            if (seen !== target.current) { seen = target.current; toFront = true }
            if (!drag) {
                if (toFront) {
                    // turn the short way round until the chosen word faces the reader
                    const p = points[READY_LANGUAGES.findIndex(l => l.code === seen)]
                    const want = Math.atan2(-p.x, p.z)
                    const gap = Math.atan2(Math.sin(want - spin), Math.cos(want - spin))
                    const lift = Math.atan2(p.y, Math.hypot(p.x, p.z)) * 0.75
                    spin += gap * Math.min(1, dt * 3.2)
                    tilt += (lift - tilt) * Math.min(1, dt * 3.2)
                    speed = 0
                    if (Math.abs(gap) < 0.02) toFront = false
                } else {
                    speed += (0.1 - speed) * Math.min(1, dt * 1.5)
                    spin += speed * dt
                }
            }
            draw()
            frame = requestAnimationFrame(step)
        }
        const start = () => { if (!frame) { last = 0; frame = requestAnimationFrame(step) } }
        const stop = () => { cancelAnimationFrame(frame); frame = 0 }
        draw()
        // only spend frames while the globe is on screen
        const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !still) start(); else stop() })
        io.observe(el)
        const ro = new ResizeObserver(draw)
        ro.observe(el)

        const down = (e: PointerEvent) => { drag = { x: e.clientX, y: e.clientY } }
        const move = (e: PointerEvent) => {
            if (!drag) return
            const dx = e.clientX - drag.x
            spin += dx * 0.006
            speed = Math.max(-2.5, Math.min(2.5, dx * 0.25))
            tilt = Math.max(-0.9, Math.min(0.9, tilt - (e.pointerType === 'mouse' ? (e.clientY - drag.y) * 0.004 : 0)))
            drag = { x: e.clientX, y: e.clientY }
            toFront = false
            if (still) draw()
        }
        const up = () => { drag = null }
        el.addEventListener('pointerdown', down)
        window.addEventListener('pointermove', move)
        window.addEventListener('pointerup', up)
        window.addEventListener('pointercancel', up)
        return () => {
            stop(); io.disconnect(); ro.disconnect()
            el.removeEventListener('pointerdown', down)
            window.removeEventListener('pointermove', move)
            window.removeEventListener('pointerup', up)
            window.removeEventListener('pointercancel', up)
        }
    }, [])

    const now = languageOf(active)!
    return (
        <div ref={box} className="relative mx-auto aspect-square w-full max-w-[540px] cursor-grab touch-pan-y select-none [perspective:1100px] active:cursor-grabbing">
            <div aria-hidden className="absolute inset-[9%] rounded-full bg-[radial-gradient(circle_at_35%_28%,rgba(125,216,255,0.28),rgba(99,102,241,0.16)_42%,rgba(7,6,26,0)_72%)] shadow-[inset_0_0_90px_rgba(99,102,241,0.35)]" />
            <div aria-hidden ref={ring} className="absolute inset-[3%] rounded-full border border-dashed border-cyan-300/30 [transform:rotateX(72deg)]" />
            <div aria-hidden className="absolute inset-[9%] rounded-full border border-white/10 [transform:rotateY(64deg)_rotateZ(18deg)]" />
            <div aria-hidden className="absolute inset-[9%] rounded-full border border-white/10 [transform:rotateX(64deg)_rotateZ(-18deg)]" />

            {/* the chosen language, in the middle: words turning past the front go behind it */}
            <div className="pointer-events-none absolute left-1/2 top-1/2 z-[200] flex h-[36%] w-[36%] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border border-white/15 bg-[#0d0b2a] px-3 text-center shadow-[0_0_70px_rgba(34,211,238,0.35)]">
                <span key={active} className="animate-fade-in text-lg font-bold leading-snug text-white sm:text-2xl" lang={active}>{now.hi}</span>
                <span className="mt-1.5 text-xs text-cyan-200 sm:text-sm">{now.native === now.name ? now.name : `${now.native} · ${now.name}`}</span>
            </div>

            {READY_LANGUAGES.map((l, i) => (
                <button
                    key={l.code}
                    ref={el => { words.current[i] = el }}
                    type="button"
                    aria-label={l.name}
                    aria-pressed={l.code === active}
                    onClick={() => onPick(l.code)}
                    className={`absolute left-1/2 top-1/2 whitespace-nowrap rounded-full border px-3 py-1 text-[15px] font-semibold transition-colors will-change-transform sm:px-4 sm:py-1.5 sm:text-lg ${l.code === active ? 'border-cyan-300 bg-cyan-300 text-[#07061a]' : 'border-white/15 bg-[#17143d] text-white hover:border-cyan-300/60'}`}
                >
                    {l.native}
                </button>
            ))}
        </div>
    )
}

export function LanguagesSection() {
    const section = useRef<HTMLElement>(null)
    const deck = useRef<HTMLDivElement>(null)
    const [step, setStep] = useState(0)
    const [picked, setPicked] = useState<string | null>(null)
    const [paused, setPaused] = useState(false)
    const demo = DEMOS[step]

    // move through the professions until the visitor takes over
    useEffect(() => {
        if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
        const t = window.setInterval(() => { if (!document.hidden) { setPicked(null); setStep(s => (s + 1) % DEMOS.length) } }, 5000)
        return () => window.clearInterval(t)
    }, [paused])

    const pickLanguage = (code: string) => {
        setPaused(true)
        const i = DEMOS.findIndex(d => d.lang === code)
        if (i >= 0) { setStep(i); setPicked(null) } else setPicked(code)
    }
    const pickDemo = (i: number) => { setPaused(true); setPicked(null); setStep(i) }

    useGSAP(() => {
        const mm = gsap.matchMedia()
        mm.add(MQ.motion, () => {
            gsap.from('[data-lang-head] > *', { y: 50, opacity: 0, stagger: 0.1, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: section.current, start: 'top 72%' } })
            gsap.from('[data-lang-globe]', { scale: 0.6, rotateY: 50, opacity: 0, duration: 1.4, ease: 'power3.out', scrollTrigger: { trigger: section.current, start: 'top 65%' } })
        })
    }, { scope: section })

    const lean = (e: React.PointerEvent) => {
        if (e.pointerType !== 'mouse') return
        const r = deck.current!.getBoundingClientRect()
        deck.current!.style.transform = `rotateY(${(((e.clientX - r.left) / r.width - 0.5) * 12).toFixed(2)}deg) rotateX(${((0.5 - (e.clientY - r.top) / r.height) * 10).toFixed(2)}deg)`
    }

    return (
        <section id="languages" data-nav-dark ref={section} className="relative overflow-hidden bg-[#07061a] py-20 text-white lg:py-24">
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_55%_at_76%_50%,rgba(56,120,255,0.22),transparent_70%),radial-gradient(ellipse_45%_45%_at_12%_90%,rgba(34,211,238,0.12),transparent_70%)]" />
            <div className="relative mx-auto grid max-w-[88rem] grid-cols-1 items-center gap-14 px-5 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:px-8">
                <div className="min-w-0">
                    <div data-lang-head>
                        <h2 className="max-w-2xl text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl">
                            Every profession, <span className="text-cyan-300">in your own language.</span>
                        </h2>
                        <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300 sm:text-[17px]">
                            Study, treat patients, write code, teach or run a shop in the language you think in. IndusAI replies in {READY_LANGUAGES.length} languages: English, Hinglish and {READY_LANGUAGES.length - 2} official languages of India.
                        </p>
                    </div>

                    <div role="group" aria-label="Profession" className="mt-6 flex flex-wrap gap-1.5">
                        {DEMOS.map((d, i) => (
                            <button key={d.who} type="button" aria-pressed={i === step} onClick={() => pickDemo(i)} className={`flex h-9 items-center gap-1.5 rounded-full border px-3 text-[13px] font-medium transition-colors ${i === step ? 'border-transparent bg-white text-[#07061a]' : 'border-white/15 text-slate-300 hover:border-white/40 hover:text-white'}`}>
                                <d.icon size={16} />{d.who}
                            </button>
                        ))}
                    </div>

                    {/* stacked cards: the active one in front, the next two waiting behind it. Fixed height, so nothing below moves. */}
                    <div className="mt-6 max-w-[600px] [perspective:1200px]" onPointerMove={lean} onPointerLeave={() => { deck.current!.style.transform = '' }}>
                        <div ref={deck} className="relative h-[350px] transition-transform duration-300 ease-out [transform-style:preserve-3d] sm:h-[290px]">
                            {DEMOS.map((d, i) => {
                                const back = (i - step + DEMOS.length) % DEMOS.length
                                const leaving = back === DEMOS.length - 1
                                return (
                                    <article
                                        key={d.who}
                                        aria-hidden={back !== 0}
                                        className="absolute inset-x-0 top-0 flex h-[310px] flex-col rounded-3xl border border-white/12 bg-[#121033] p-5 shadow-[0_30px_70px_-30px_rgba(0,0,0,0.9)] transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] sm:h-[250px] sm:p-6"
                                        style={{
                                            transform: leaving ? 'translate3d(-40px, 24px, 90px) rotateY(18deg) rotateZ(-4deg)' : `translate3d(0, ${Math.min(back, 3) * 18}px, ${-Math.min(back, 3) * 70}px)`,
                                            opacity: leaving || back > 2 ? 0 : 1,
                                            zIndex: leaving ? 10 : 9 - back,
                                            pointerEvents: back === 0 ? 'auto' : 'none',
                                        }}
                                    >
                                        <div className={`flex h-full flex-col transition-opacity duration-500 ${back === 0 ? 'opacity-100' : 'opacity-0'}`}>
                                            <div className="flex items-center gap-3">
                                                <span className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br ${d.gradient}`}><d.icon size={17} /></span>
                                                <span className="text-sm font-semibold">{d.who}</span>
                                                <span className="ml-auto text-sm text-cyan-200">{languageOf(d.lang)!.native}</span>
                                            </div>
                                            <p lang={d.lang} className="ml-auto mt-4 w-fit max-w-[88%] rounded-2xl rounded-tr-md bg-white/10 px-4 py-2.5 text-[15px] leading-relaxed">{d.ask}</p>
                                            <p lang={d.lang} className={`mt-3 w-fit max-w-[92%] rounded-2xl rounded-tl-md bg-gradient-to-br ${d.gradient} px-4 py-2.5 text-[15px] leading-relaxed`}>{d.answer}</p>
                                            <p className="mt-auto pt-2 text-xs text-slate-400">In English: “{d.english}”</p>
                                        </div>
                                    </article>
                                )
                            })}
                        </div>
                    </div>

                    <Link href="/signup" className="group mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-[#07061a] transition-colors hover:bg-cyan-200">
                        Chat in your language <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                    </Link>
                </div>

                <div data-lang-globe className="min-w-0">
                    <LanguageGlobe active={picked ?? demo.lang} onPick={pickLanguage} />
                    <p className="mt-2 text-center text-sm text-slate-400">Drag the globe, or pick your language.</p>
                </div>
            </div>
        </section>
    )
}

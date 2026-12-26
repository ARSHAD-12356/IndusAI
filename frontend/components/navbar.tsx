'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, ArrowRight, ArrowUpRight, ChevronDown } from 'lucide-react'
import { ModeToggle } from '@/components/mode-toggle'
import { Logo } from '@/components/brand/Logo'
import { BusinessRobot, DoctorRobot } from '@/components/agent/MedicalArt'
import { RobotMascot } from '@/components/agent/RobotMascot'
import { AGENT_LINKS, NAV_ITEMS, RESOURCE_LINKS } from '@/lib/site'

type MenuKind = 'agents' | 'resources'

/** Text that rolls up to a second copy on hover. */
function RollText({ children }: { children: string }) {
  return (
    <span className="relative block overflow-hidden">
      <span className="block transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full">{children}</span>
      <span aria-hidden className="absolute inset-0 block translate-y-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0">{children}</span>
    </span>
  )
}

/** Primary CTA: gradient fill spreads out from the arrow, the label rolls and the arrow slides through. */
function PrimaryCTA({ href, children }: { href: string; children: string }) {
  return (
    <Link
      href={href}
      className="group relative inline-flex h-10 items-center gap-2 overflow-hidden rounded-full bg-slate-900 pl-5 pr-1.5 text-sm font-semibold text-white shadow-[0_8px_24px_-8px_rgba(14,165,233,0.7)] transition-shadow duration-300 hover:shadow-[0_12px_32px_-6px_rgba(14,165,233,0.9)] dark:bg-white dark:text-slate-900"
    >
      {/* gradient fill grows from the arrow circle, only clip-path animates so nothing moves */}
      <span className="absolute inset-0 rounded-full bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-600 transition-[clip-path] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] [clip-path:circle(14px_at_calc(100%-20px)_50%)] group-hover:[clip-path:circle(150%_at_calc(100%-20px)_50%)]" />
      <span className="relative transition-colors duration-300 group-hover:text-white"><RollText>{children}</RollText></span>
      <span className="relative flex h-7 w-7 items-center justify-center overflow-hidden rounded-full text-white">
        <ArrowRight size={14} className="transition-transform duration-500 group-hover:translate-x-6" />
        <ArrowRight size={14} className="absolute -translate-x-6 transition-transform duration-500 group-hover:translate-x-0" />
      </span>
    </Link>
  )
}

/** The picture and card colour the Agents menu shows for each agent. */
const AGENT_ART: Record<string, { bg: string; art: React.ReactNode }> = {
  student: { bg: 'from-[#120b3a] via-[#1d1250] to-[#2a1466]', art: <RobotMascot variant="bust" className="h-44 w-44" /> },
  doctor: { bg: 'from-[#04202b] via-[#063a42] to-[#0a5450]', art: <DoctorRobot className="h-44 w-auto" /> },
  engineer: {
    bg: 'from-[#0a1440] via-[#132062] to-[#1b2a80]',
    // eslint-disable-next-line @next/next/no-img-element
    art: <img src="/agents/it-services-robot.webp" alt="" className="h-full w-full object-cover object-[46%_0%] [mask-image:linear-gradient(transparent_9%,#000_32%,#000_72%,transparent),radial-gradient(ellipse_31%_34%_at_49%_30%,#000_88%,transparent)]" />,
  },
  teacher: {
    bg: 'from-[#33130a] via-[#5a210f] to-[#7a2c1c]',
    // eslint-disable-next-line @next/next/no-img-element
    art: <img src="/agents/teacher-robot.webp" alt="" className="h-44 w-auto [mask-image:linear-gradient(#000_80%,transparent)]" />,
  },
  business: { bg: 'from-[#2b0a36] via-[#4a1050] to-[#6b1450]', art: <BusinessRobot className="h-44 w-auto" /> },
}

function AgentsPanel() {
  // the card follows the agent under the pointer (or keyboard focus) and keeps the last one
  const [slug, setSlug] = useState('student')
  const shown = AGENT_LINKS.find(a => a.slug === slug) ?? AGENT_LINKS[0]
  return (
    <div className="grid w-[800px] grid-cols-[1fr_230px] gap-3 p-3">
      <ul className="grid grid-cols-2 gap-1">
        {AGENT_LINKS.map((a, i) => {
          const Icon = a.icon
          return (
            <motion.li key={a.slug} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.03 * i }}>
              <Link href={`/agents/${a.slug}`} onMouseEnter={() => setSlug(a.slug)} onFocus={() => setSlug(a.slug)} className="group flex items-start gap-3 rounded-2xl p-3 transition-colors hover:bg-slate-100 dark:hover:bg-white/5">
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${a.gradient} text-white shadow-md transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110`}>
                  <Icon size={18} />
                </span>
                <span className="min-w-0">
                  <span className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                    {a.label}
                    <span className={`rounded-full px-1.5 py-px text-[9px] font-semibold uppercase tracking-wide ${a.live ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300' : 'bg-slate-100 text-slate-500 dark:bg-white/10 dark:text-slate-400'}`}>{a.live ? 'Live' : 'Soon'}</span>
                  </span>
                  <span className="mt-0.5 block text-xs leading-snug text-slate-500 dark:text-slate-400">{a.short}</span>
                </span>
              </Link>
            </motion.li>
          )
        })}
      </ul>
      <Link href={`/agents/${shown.slug}`} className="group relative flex min-h-[290px] flex-col justify-end overflow-hidden rounded-2xl p-4 text-white">
        {/* every picture stays mounted, so switching is an instant cross-fade */}
        {AGENT_LINKS.map(a => (
          <span key={a.slug} aria-hidden className={`absolute inset-0 bg-gradient-to-br transition-opacity duration-300 ${AGENT_ART[a.slug].bg} ${a.slug === shown.slug ? 'opacity-100' : 'opacity-0'}`}>
            <span className="absolute inset-0 opacity-30 [background-image:linear-gradient(rgba(255,255,255,.12)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.12)_1px,transparent_1px)] [background-size:22px_22px]" />
            <span className={`absolute inset-x-0 top-0 flex h-[196px] items-end justify-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1 ${a.slug === shown.slug ? 'scale-100' : 'scale-90'}`}>{AGENT_ART[a.slug].art}</span>
          </span>
        ))}
        <span className="relative text-[10px] font-semibold uppercase tracking-[0.2em] text-white/75">{shown.live ? 'Live now' : 'Coming soon'}</span>
        <span className="relative mt-1 whitespace-nowrap text-[15px] font-bold leading-tight tracking-tight">Meet your {shown.label}</span>
        <span className="relative mt-2 inline-flex items-center gap-1 text-xs text-white/80">Explore <ArrowRight size={12} className="transition-transform group-hover:translate-x-1" /></span>
      </Link>
    </div>
  )
}

function ResourcesPanel() {
  return (
    <div className="grid w-[520px] grid-cols-[1fr_200px] gap-3 p-3">
      <ul className="space-y-1">
        {RESOURCE_LINKS.map((r, i) => {
          const Icon = r.icon
          return (
            <motion.li key={r.href} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * i }}>
              <Link href={r.href} className="group flex items-center gap-3 rounded-2xl p-3 transition-colors hover:bg-slate-100 dark:hover:bg-white/5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-all duration-300 group-hover:border-transparent group-hover:bg-gradient-to-br group-hover:from-cyan-500 group-hover:to-blue-600 group-hover:text-white dark:border-white/10 dark:bg-white/5 dark:text-slate-200">
                  <Icon size={18} />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-slate-900 dark:text-white">{r.label}</span>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">{r.desc}</span>
                </span>
              </Link>
            </motion.li>
          )
        })}
      </ul>
      <Link href="/contact" className="group flex flex-col justify-between rounded-2xl bg-gradient-to-br from-cyan-500 via-sky-500 to-blue-600 p-4 text-white">
        <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/80">Need a hand?</span>
        <span>
          <span className="block text-base font-bold leading-tight">Talk to the IndusAI team</span>
          <span className="mt-2 inline-flex items-center gap-1 text-xs text-white/90">Contact us <ArrowUpRight size={12} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></span>
        </span>
      </Link>
    </div>
  )
}

export function Navbar() {
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  // true while a dark section (data-nav-dark) is under the navbar, so the bar switches to its dark look
  const [overDark, setOverDark] = useState(false)
  const [hovered, setHovered] = useState<string | null>(null)
  const [openMenu, setOpenMenu] = useState<MenuKind | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [mobileSection, setMobileSection] = useState<MenuKind | null>('agents')
  const closeTimer = useRef<number | null>(null)

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24)
      const under = document.elementsFromPoint(8, 60).find(el => !el.closest('header'))
      setOverDark(!!under?.closest('[data-nav-dark]'))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [menuOpen])

  // close every menu after navigating
  useEffect(() => { setOpenMenu(null); setMenuOpen(false) }, [pathname])

  const openPanel = (kind: MenuKind | null) => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current)
    setOpenMenu(kind)
  }
  const closePanelSoon = () => {
    closeTimer.current = window.setTimeout(() => setOpenMenu(null), 140)
  }

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + '/')
  const groupActive = (kind: MenuKind) =>
    kind === 'agents' ? pathname.startsWith('/agents') : RESOURCE_LINKS.some(r => isActive(r.href))

  const itemClass = (active: boolean) =>
    `group relative z-10 flex items-center gap-1 px-4 py-2 text-sm font-medium transition-colors ${active ? 'text-slate-900 dark:text-white' : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'}`

  return (
    <>
      <motion.header
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className={`sticky top-0 z-50 w-full transition-[padding] duration-500 ${scrolled ? 'px-3 pt-3' : 'px-0 pt-0'} ${overDark ? 'dark' : ''}`}
      >
        {/* solid band behind the pill: content scrolls up into it and fades out instead of showing through */}
        <div
          aria-hidden
          className={`pointer-events-none absolute inset-x-0 top-0 -z-10 h-[104px] transition-opacity duration-500
            bg-[linear-gradient(to_bottom,#ffffff_0,#ffffff_62%,rgba(255,255,255,0))]
            dark:bg-[linear-gradient(to_bottom,#07061a_0,#07061a_62%,rgba(7,6,26,0))]
            ${scrolled ? 'opacity-100' : 'opacity-0'}`}
        />
        <nav
          className={`relative mx-auto flex items-center transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]
            ${scrolled
              ? 'h-14 max-w-6xl rounded-full border border-slate-200 bg-white px-3 pl-2.5 shadow-[0_1px_0_rgba(255,255,255,0.8)_inset,0_12px_40px_-14px_rgba(15,23,42,0.28)] dark:border-white/10 dark:bg-[#100e26] dark:shadow-[0_1px_0_rgba(255,255,255,0.06)_inset,0_12px_40px_-14px_rgba(0,0,0,0.8)]'
              : 'h-20 max-w-[88rem] border border-transparent px-5 lg:px-8'}`}
        >
          <Link href="/" className="group shrink-0" aria-label="IndusAI home">
            <Logo size={scrolled ? 30 : 36} />
          </Link>

          {/* links with a hover pill that glides between them, plus two mega-menu dropdowns */}
          <div className="relative mx-auto hidden lg:block" onMouseLeave={() => { setHovered(null); closePanelSoon() }}>
            <ul className="flex items-center gap-0.5 px-4">
              {NAV_ITEMS.map(item => {
                const key = item.label
                const active = item.kind === 'link' ? isActive(item.href) : groupActive(item.kind)
                return (
                  <li key={key} className="relative">
                    {item.kind === 'link' ? (
                      <Link href={item.href} onMouseEnter={() => { setHovered(key); openPanel(null) }} className={itemClass(active)}>
                        <RollText>{item.label}</RollText>
                      </Link>
                    ) : (
                      <button
                        type="button"
                        aria-expanded={openMenu === item.kind}
                        onMouseEnter={() => { setHovered(key); openPanel(item.kind as MenuKind) }}
                        onClick={() => setOpenMenu(m => (m === item.kind ? null : (item.kind as MenuKind)))}
                        className={itemClass(active)}
                      >
                        <RollText>{item.label}</RollText>
                        <ChevronDown size={14} className={`transition-transform duration-300 ${openMenu === item.kind ? 'rotate-180' : ''}`} />
                      </button>
                    )}
                    {hovered === key && (
                      <motion.span layoutId="nav-hover-pill" className="absolute inset-0 rounded-full bg-slate-900/[0.06] dark:bg-white/10" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />
                    )}
                    {active && <span className="absolute -bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600" />}
                  </li>
                )
              })}
            </ul>

            <AnimatePresence>
              {openMenu && (
                <motion.div
                  key={openMenu}
                  initial={{ opacity: 0, y: 10, rotateX: -14, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, rotateX: -10, scale: 0.98 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformPerspective: 900, transformOrigin: '50% 0%' }}
                  onMouseEnter={() => openPanel(openMenu)}
                  className="absolute left-1/2 top-full -translate-x-1/2 pt-3"
                >
                  <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_30px_80px_-20px_rgba(15,23,42,0.35)] dark:border-white/10 dark:bg-[#100e26]">
                    {openMenu === 'agents' ? <AgentsPanel /> : <ResourcesPanel />}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="ml-auto flex items-center gap-2 lg:ml-0">
            <ModeToggle />
            <Link href="/login" className="group relative hidden h-10 items-center rounded-full px-5 text-sm font-semibold text-slate-800 transition-colors sm:inline-flex dark:text-slate-100">
              {/* animated gradient border */}
              <span className="absolute inset-0 rounded-full p-px [background:linear-gradient(var(--angle,0deg),#06b6d4,#3b82f6,#8b5cf6,#06b6d4)] [mask:linear-gradient(#000_0_0)_content-box_exclude,linear-gradient(#000_0_0)] opacity-60 transition-opacity duration-300 group-hover:animate-[border-spin_2.5s_linear_infinite] group-hover:opacity-100" />
              <span className="absolute inset-[1px] rounded-full bg-white/60 transition-colors group-hover:bg-white dark:bg-white/5 dark:group-hover:bg-white/10" />
              <span className="relative"><RollText>Log in</RollText></span>
            </Link>
            <span className="hidden sm:inline-block">
              <PrimaryCTA href="/signup">Get started</PrimaryCTA>
            </span>
            <button onClick={() => setMenuOpen(true)} className="flex h-10 w-10 items-center justify-center rounded-full text-slate-800 hover:bg-slate-900/5 lg:hidden dark:text-white dark:hover:bg-white/10" aria-label="Open menu">
              <Menu size={20} />
            </button>
          </div>
        </nav>
      </motion.header>

      {/* mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ clipPath: 'circle(0% at 95% 4%)' }}
            animate={{ clipPath: 'circle(150% at 95% 4%)' }}
            exit={{ clipPath: 'circle(0% at 95% 4%)' }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-[100] flex flex-col overflow-y-auto bg-[#07061a] px-6 pb-10 pt-5 text-white lg:hidden"
            data-lenis-prevent
          >
            <div className="flex items-center justify-between">
              <Logo size={32} className="[&>span:last-child]:text-white" />
              <button onClick={() => setMenuOpen(false)} className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition-transform hover:rotate-90" aria-label="Close menu">
                <X size={20} />
              </button>
            </div>
            <nav className="mt-10 flex flex-col">
              {NAV_ITEMS.map((item, i) => (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + i * 0.06, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  className="border-b border-white/10"
                >
                  {item.kind === 'link' ? (
                    <Link href={item.href} onClick={() => setMenuOpen(false)} className="flex items-center justify-between py-4 text-3xl font-semibold tracking-tight">
                      {item.label}<ArrowUpRight size={22} className="text-cyan-300" />
                    </Link>
                  ) : (
                    <>
                      <button
                        onClick={() => setMobileSection(s => (s === item.kind ? null : (item.kind as MenuKind)))}
                        className="flex w-full items-center justify-between py-4 text-3xl font-semibold tracking-tight"
                      >
                        {item.label}
                        <ChevronDown size={22} className={`text-cyan-300 transition-transform ${mobileSection === item.kind ? 'rotate-180' : ''}`} />
                      </button>
                      <AnimatePresence initial={false}>
                        {mobileSection === item.kind && (
                          <motion.ul initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden pb-3">
                            {(item.kind === 'agents'
                              ? AGENT_LINKS.map(a => ({ label: a.label, href: `/agents/${a.slug}`, icon: a.icon, tag: a.live ? 'Live' : 'Soon' }))
                              : RESOURCE_LINKS.map(r => ({ label: r.label, href: r.href, icon: r.icon, tag: '' }))
                            ).map(sub => {
                              const Icon = sub.icon
                              return (
                                <li key={sub.href}>
                                  <Link href={sub.href} onClick={() => setMenuOpen(false)} className="flex items-center gap-3 rounded-xl px-2 py-2.5 text-base text-slate-300 hover:bg-white/5 hover:text-white">
                                    <Icon size={18} className="text-cyan-300" />{sub.label}
                                    {sub.tag && <span className="ml-auto text-[10px] uppercase tracking-wider text-slate-500">{sub.tag}</span>}
                                  </Link>
                                </li>
                              )
                            })}
                          </motion.ul>
                        )}
                      </AnimatePresence>
                    </>
                  )}
                </motion.div>
              ))}
            </nav>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="mt-auto flex flex-col gap-3 pt-10">
              <Link href="/login" onClick={() => setMenuOpen(false)} className="flex h-14 items-center justify-center rounded-full border border-white/20 font-semibold">Log in</Link>
              <Link href="/signup" onClick={() => setMenuOpen(false)} className="flex h-14 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-600 font-semibold">
                Get started free <ArrowRight size={18} />
              </Link>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

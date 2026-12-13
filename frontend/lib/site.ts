import {
    GraduationCap, Stethoscope, CodeXml, Presentation, BriefcaseBusiness,
    Newspaper, LifeBuoy, Sparkles, type LucideIcon,
} from 'lucide-react'

export type AgentSlug = 'student' | 'doctor' | 'engineer' | 'teacher' | 'business'

export type AgentLink = {
    slug: AgentSlug
    label: string
    short: string
    icon: LucideIcon
    gradient: string // tailwind gradient stops
    live: boolean
}

export const AGENT_LINKS: AgentLink[] = [
    { slug: 'student', label: 'Student Agent', short: 'Study plans, quizzes and exam prep', icon: GraduationCap, gradient: 'from-violet-500 via-indigo-500 to-blue-500', live: true },
    { slug: 'doctor', label: 'Doctor Agent', short: 'Research, notes and guideline summaries', icon: Stethoscope, gradient: 'from-emerald-500 via-teal-500 to-cyan-500', live: false },
    { slug: 'engineer', label: 'Engineer Agent', short: 'Code, debugging, tests and docs', icon: CodeXml, gradient: 'from-sky-500 via-blue-500 to-indigo-600', live: false },
    { slug: 'teacher', label: 'Teacher Agent', short: 'Lesson plans, worksheets and grading', icon: Presentation, gradient: 'from-amber-500 via-orange-500 to-rose-500', live: false },
    { slug: 'business', label: 'Business Agent', short: 'Market research, decks and reports', icon: BriefcaseBusiness, gradient: 'from-fuchsia-500 via-pink-500 to-rose-500', live: false },
]

export const RESOURCE_LINKS: { label: string; href: string; desc: string; icon: LucideIcon }[] = [
    { label: 'Blog', href: '/blog', desc: 'Guides, ideas and product stories', icon: Newspaper },
    { label: 'Help Center', href: '/help', desc: 'Answers to common questions', icon: LifeBuoy },
    { label: 'Changelog', href: '/changelog', desc: 'Everything new in IndusAI', icon: Sparkles },
]

export type NavItem =
    | { label: string; href: string; kind: 'link' }
    | { label: string; kind: 'agents' | 'resources' }

export const NAV_ITEMS: NavItem[] = [
    { label: 'Agents', kind: 'agents' },
    { label: 'Features', href: '/features', kind: 'link' },
    { label: 'Pricing', href: '/pricing', kind: 'link' },
    { label: 'Resources', kind: 'resources' },
    { label: 'About', href: '/about', kind: 'link' },
]

export const FOOTER_COLUMNS: { title: string; links: [string, string][] }[] = [
    { title: 'Product', links: [['Features', '/features'], ['Pricing', '/pricing'], ['Changelog', '/changelog'], ['Dashboard', '/dashboard']] },
    { title: 'Agents', links: AGENT_LINKS.map(a => [a.label.replace(' Agent', ''), `/agents/${a.slug}`] as [string, string]) },
    { title: 'Resources', links: [['Blog', '/blog'], ['Help Center', '/help'], ['Contact', '/contact']] },
    { title: 'Company', links: [['About', '/about'], ['Contact', '/contact'], ['Log in', '/login'], ['Sign up', '/signup']] },
    { title: 'Legal', links: [['Privacy Policy', '/privacy'], ['Terms of Service', '/terms'], ['Refund Policy', '/refund']] },
]

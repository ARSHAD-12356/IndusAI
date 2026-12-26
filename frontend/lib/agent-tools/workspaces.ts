// Which agents each kind of user gets, in sidebar order.
import { BASE_TOOL_IDS, type AgentToolId } from './config'

export type WorkspaceUser = { profession?: string; specialization?: string } | null | undefined
export type Workspace = { key: string; label: string; tools: AgentToolId[] }

const ENGINEER_COMMON: AgentToolId[] = ['eng-planner', 'eng-career']
const SITE_ENGINEER: AgentToolId[] = ['eng-project', 'eng-research', 'eng-docs', 'eng-data', 'eng-slides', ...ENGINEER_COMMON]
const SOFTWARE: AgentToolId[] = ['eng-code', 'eng-review', 'eng-devtools', 'eng-project', 'eng-research', 'eng-docs', ...ENGINEER_COMMON]

const ENGINEER: Record<string, AgentToolId[]> = {
    software: SOFTWARE,
    it: ['eng-infra', 'it-incident', 'eng-devtools', 'eng-project', 'eng-research', 'eng-docs', ...ENGINEER_COMMON],
    'data-engineer': ['eng-pipeline', 'eng-code', 'eng-devtools', 'eng-review', 'eng-research', 'eng-docs', ...ENGINEER_COMMON],
    'data-analyst': ['eng-data', 'eng-devtools', 'eng-code', 'eng-slides', 'eng-research', 'eng-docs', ...ENGINEER_COMMON],
    mechanical: ['eng-mech', ...SITE_ENGINEER],
    civil: ['eng-civil', ...SITE_ENGINEER],
    electrical: ['eng-electrical', ...SITE_ENGINEER],
    other: ['eng-code', ...SITE_ENGINEER],
}

const IT_SERVICES: AgentToolId[] = ['it-devops', 'it-incident', 'it-pitch', 'it-logs', 'it-sprint', 'it-knowledge', 'biz-proposal', 'biz-planner']
const SERVICE: AgentToolId[] = ['biz-proposal', 'biz-marketing', 'biz-support', 'biz-pricing', 'biz-data', 'biz-pitch', 'biz-planner']
const PRODUCT: AgentToolId[] = ['biz-listing', 'biz-inventory', 'biz-marketing', 'biz-support', 'biz-pricing', 'biz-data', 'biz-planner']

/** The special agent of each kind of business, and the words its examples use. */
const BUSINESS: Record<string, { special: AgentToolId; offer: string; customer: string }> = {
    'service:consulting': { special: 'sig-consulting', offer: 'operations consulting package', customer: 'mid-size manufacturing companies' },
    'service:marketing': { special: 'sig-marketing', offer: 'social media management package', customer: 'local restaurants and shops' },
    'service:finance': { special: 'sig-finance', offer: 'monthly bookkeeping and GST service', customer: 'small traders and shop owners' },
    'service:education': { special: 'sig-education', offer: 'spoken English course', customer: 'college students' },
    'service:healthcare': { special: 'sig-healthcare', offer: 'corporate wellness programme', customer: 'office workers aged 30-50' },
    'service:real-estate': { special: 'sig-realestate', offer: 'property buying assistance', customer: 'first-time home buyers' },
    'service:travel': { special: 'sig-travel', offer: 'family holiday package', customer: 'families planning summer holidays' },
    'service:legal': { special: 'sig-legal', offer: 'contract drafting service', customer: 'startups and small companies' },
    'service:logistics': { special: 'sig-logistics', offer: 'same-day city delivery service', customer: 'online sellers and wholesalers' },
    'service:other': { special: 'biz-strategy', offer: 'home repair and maintenance service', customer: 'families in our city' },
    'product:ecommerce': { special: 'sig-ecommerce', offer: 'handmade cushion covers', customer: 'young home owners' },
    'product:manufacturing': { special: 'sig-manufacturing', offer: 'stainless steel brackets', customer: 'furniture and equipment makers' },
    'product:food': { special: 'sig-food', offer: 'homemade mango pickle', customer: 'busy families' },
    'product:fashion': { special: 'sig-fashion', offer: 'cotton printed kurta', customer: 'working women aged 25-40' },
    'product:electronics': { special: 'sig-electronics', offer: 'wireless earbuds', customer: 'students and commuters' },
    'product:fmcg': { special: 'sig-fmcg', offer: 'namkeen snack packs', customer: 'neighbourhood kirana stores' },
    'product:handicrafts': { special: 'sig-crafts', offer: 'hand-painted blue pottery vase', customer: 'gift buyers and home stores' },
    'product:agriculture': { special: 'sig-agri', offer: 'farm-fresh A2 ghee', customer: 'health-conscious city families' },
    'product:saas': { special: 'sig-saas', offer: 'invoicing app for small shops', customer: 'shop owners' },
    'product:pharma': { special: 'sig-pharma', offer: 'herbal cough syrup', customer: 'retail chemists' },
    'product:other': { special: 'biz-strategy', offer: 'eco-friendly steel water bottle', customer: 'office workers and students' },
}

const businessKey = (spec?: string) => {
    if (spec && (spec === 'service:it-services' || BUSINESS[spec])) return spec
    return spec?.startsWith('product:') ? 'product:other' : 'service:other'
}

/** The user's agents, or null when they have no profession yet. */
export function workspaceFor(user: WorkspaceUser): Workspace | null {
    const spec = user?.specialization
    switch (user?.profession) {
        case 'student': return { key: 'student', label: 'Student', tools: [...BASE_TOOL_IDS] }
        case 'doctor': return { key: 'doctor', label: 'Doctor', tools: ['med-research', 'med-docs', 'med-slides', 'med-data', 'med-planner', 'med-knowledge'] }
        case 'teacher': return { key: 'teacher', label: 'Teacher', tools: ['teach-lesson', 'teach-quiz', 'teach-grading', 'teach-slides', 'teach-analytics', 'teach-timetable', 'teach-curriculum', 'teach-planner'] }
        case 'engineer': {
            const key = spec && ENGINEER[spec] ? spec : 'other'
            return { key: `engineer:${key}`, label: 'Engineer', tools: ENGINEER[key] }
        }
        case 'business': {
            const key = businessKey(spec)
            const tools = key === 'service:it-services' ? IT_SERVICES : [BUSINESS[key].special, ...(key.startsWith('product:') ? PRODUCT : SERVICE)]
            return { key: `business:${key}`, label: 'Business', tools }
        }
        default: return null
    }
}

/** Put the user's kind of business into a text: "{offer}" → "cotton printed kurta". */
export function fillWords(text: string, user: WorkspaceUser): string {
    const words = BUSINESS[businessKey(user?.specialization)] ?? { offer: 'business website development', customer: 'small retail companies' }
    return text.replace(/\{offer\}/g, words.offer).replace(/\{customer\}/g, words.customer)
}

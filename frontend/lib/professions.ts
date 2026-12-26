// Professions a user can pick at signup. Each one has its own agents in Agent Mode:
// see lib/agent-tools/workspaces.ts.
export const PROFESSIONS = [
    { value: 'student', label: 'Student' },
    { value: 'doctor', label: 'Doctor' },
    { value: 'engineer', label: 'Engineer / Developer' },
    { value: 'teacher', label: 'Teacher' },
    { value: 'business', label: 'Business Professional' },
] as const

export type Profession = (typeof PROFESSIONS)[number]['value']

export const PROFESSION_VALUES: string[] = PROFESSIONS.map(p => p.value)

// Some professions ask a follow-up at signup so the agent can tailor its help.
export const SPECIALIZATIONS: Record<string, { value: string; label: string }[]> = {
    engineer: [
        { value: 'software', label: 'Software Engineer' },
        { value: 'mechanical', label: 'Mechanical Engineer' },
        { value: 'civil', label: 'Civil Engineer' },
        { value: 'it', label: 'IT Engineer' },
        { value: 'data-engineer', label: 'Data Engineer' },
        { value: 'data-analyst', label: 'Data Analyst' },
        { value: 'electrical', label: 'Electrical Engineer' },
        { value: 'other', label: 'Other' },
    ],
}

// Business owners first pick how they earn (service vs product), then their kind of business.
export const BUSINESS_MODELS = [
    { value: 'service', label: 'Service-based', desc: 'You sell expertise, time or a service' },
    { value: 'product', label: 'Product-based', desc: 'You make or sell physical or digital goods' },
] as const

export type BusinessModel = (typeof BUSINESS_MODELS)[number]['value']

export const BUSINESS_TYPES: Record<BusinessModel, { value: string; label: string }[]> = {
    service: [
        { value: 'it-services', label: 'IT & Software Services' },
        { value: 'consulting', label: 'Consulting' },
        { value: 'marketing', label: 'Marketing & Advertising' },
        { value: 'finance', label: 'Finance & Accounting' },
        { value: 'education', label: 'Education & Coaching' },
        { value: 'healthcare', label: 'Healthcare & Wellness' },
        { value: 'real-estate', label: 'Real Estate' },
        { value: 'travel', label: 'Travel & Hospitality' },
        { value: 'legal', label: 'Legal Services' },
        { value: 'logistics', label: 'Logistics & Transport' },
        { value: 'other', label: 'Other' },
    ],
    product: [
        { value: 'ecommerce', label: 'Retail & E-commerce' },
        { value: 'manufacturing', label: 'Manufacturing' },
        { value: 'food', label: 'Food & Beverage' },
        { value: 'fashion', label: 'Fashion & Apparel' },
        { value: 'electronics', label: 'Electronics & Gadgets' },
        { value: 'fmcg', label: 'FMCG' },
        { value: 'handicrafts', label: 'Handicrafts & Art' },
        { value: 'agriculture', label: 'Agriculture' },
        { value: 'saas', label: 'SaaS & Digital Products' },
        { value: 'pharma', label: 'Pharmaceuticals' },
        { value: 'other', label: 'Other' },
    ],
}

// Stored as "<model>:<type>", e.g. "service:consulting"
SPECIALIZATIONS.business = BUSINESS_MODELS.flatMap(m =>
    BUSINESS_TYPES[m.value].map(t => ({ value: `${m.value}:${t.value}`, label: `${t.label} (${m.label})` })),
)

export const isValidSpecialization = (profession: string, specialization: string) => {
    const list = SPECIALIZATIONS[profession]
    if (!list) return !specialization
    return list.some(s => s.value === specialization)
}

/** What to show under a user's name, e.g. "Student", "Software Engineer", "Business · Consulting". Empty if unknown. */
export const professionLabel = (user?: { profession?: string; specialization?: string } | null): string => {
    const base = PROFESSIONS.find(p => p.value === user?.profession)
    if (!base) return ''
    const spec = user?.specialization || ''
    if (base.value === 'engineer') {
        return SPECIALIZATIONS.engineer.find(s => s.value === spec && s.value !== 'other')?.label || base.label
    }
    if (base.value === 'business') {
        const [model, type] = spec.split(':')
        const t = BUSINESS_TYPES[model as BusinessModel]?.find(x => x.value === type && x.value !== 'other')
        return t ? `Business · ${t.label}` : base.label
    }
    return base.label
}

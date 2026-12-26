/** The two plans, exactly as presented. Used by the pricing page and the upgrade popup. Prices in INR. */
export const PLANS = [
    {
        id: 'free', name: 'Free', monthly: 0, yearly: 0, blurb: 'For trying IndusAI and everyday questions.',
        cta: 'Start free', href: '/signup', featured: false,
        features: ['5 chat messages per day', '1 agent run per day', '3 basic agents', '7 days of history', 'Help page support'],
    },
    {
        id: 'pro', name: 'Pro', monthly: 199, yearly: 1999, blurb: 'For people who use their agent every day.',
        cta: 'Get Pro', href: '/upgrade', featured: true,
        features: [
            '50 chat messages per day', '150 agent runs per month', '10 advanced runs per month (Sonnet 5.6), within the 150',
            'All agents for your profession', 'History saved forever', 'Downloads', 'Email support',
        ],
    },
]

const PRO = PLANS[1]
export const YEARLY_SAVING = Math.round((1 - PRO.yearly / (PRO.monthly * 12)) * 100)
export const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`

/** Feature | Free | Pro */
export const COMPARE: [string, (string | boolean)[]][] = [
    ['Chat messages', ['5 per day', '50 per day']],
    ['Agent runs', ['1 per day', '150 per month']],
    ['Advanced runs (Sonnet 5.6)', [false, '10 per month, within the 150']],
    ['Agents', ['3 basic agents', 'All agents for your profession']],
    ['History', ['7 days', 'Forever']],
    ['Downloads', [false, true]],
    ['Support', ['Help page', 'Email support']],
]

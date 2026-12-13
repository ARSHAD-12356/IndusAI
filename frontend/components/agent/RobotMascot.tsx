import { useId } from 'react'

/**
 * IndusAI robot mascot, redrawn as vector art from the Agent Mode mockup so it
 * stays sharp at any size.
 *  - variant "bust": head + shoulders (hero banner)
 *  - variant "tablet": full upper body holding a tablet (AI Study Partner card)
 */
export function RobotMascot({
    variant = 'bust',
    className = '',
}: {
    variant?: 'bust' | 'tablet'
    className?: string
}) {
    const id = useId().replace(/:/g, '')
    const g = (name: string) => `${name}-${id}`

    const defs = (
        <defs>
            <linearGradient id={g('shell')} x1="0" y1="0" x2="0.35" y2="1">
                <stop offset="0" stopColor="#ffffff" />
                <stop offset="0.55" stopColor="#eef0f8" />
                <stop offset="1" stopColor="#c9cee0" />
            </linearGradient>
            <linearGradient id={g('shellSide')} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#ffffff" />
                <stop offset="1" stopColor="#cfd4e6" />
            </linearGradient>
            <linearGradient id={g('visor')} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#1b2147" />
                <stop offset="1" stopColor="#070a1c" />
            </linearGradient>
            <radialGradient id={g('eye')} cx="0.45" cy="0.4" r="0.6">
                <stop offset="0" stopColor="#e6fbff" />
                <stop offset="0.45" stopColor="#8fe3ff" />
                <stop offset="1" stopColor="#3b82f6" />
            </radialGradient>
            <radialGradient id={g('core')} cx="0.45" cy="0.35" r="0.65">
                <stop offset="0" stopColor="#e9fcff" />
                <stop offset="0.5" stopColor="#7dd8ff" />
                <stop offset="1" stopColor="#2f7df0" />
            </radialGradient>
            <linearGradient id={g('ear')} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#3a4372" />
                <stop offset="1" stopColor="#1a1f3f" />
            </linearGradient>
            <linearGradient id={g('tablet')} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#8b7bff" />
                <stop offset="1" stopColor="#5b3fe0" />
            </linearGradient>
            <filter id={g('glow')} x="-80%" y="-80%" width="260%" height="260%">
                <feGaussianBlur stdDeviation="3.2" result="b" />
                <feMerge>
                    <feMergeNode in="b" />
                    <feMergeNode in="SourceGraphic" />
                </feMerge>
            </filter>
            <filter id={g('shadow')} x="-30%" y="-30%" width="160%" height="160%">
                <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#1e1b4b" floodOpacity="0.28" />
            </filter>
        </defs>
    )

    // Shared head, drawn in a 200 x 150 box (top-left at 0,0)
    const head = (
        <g>
            {/* ear pods */}
            <rect x="14" y="50" width="26" height="52" rx="13" fill={`url(#${g('shellSide')})`} />
            <rect x="20" y="58" width="14" height="36" rx="7" fill={`url(#${g('ear')})`} />
            <rect x="160" y="50" width="26" height="52" rx="13" fill={`url(#${g('shellSide')})`} />
            <rect x="166" y="58" width="14" height="36" rx="7" fill={`url(#${g('ear')})`} />
            {/* helmet */}
            <rect x="30" y="8" width="140" height="134" rx="62" fill={`url(#${g('shell')})`} />
            <path d="M62 22 Q100 6 138 22" stroke="#ffffff" strokeWidth="6" strokeLinecap="round" fill="none" opacity="0.9" />
            {/* visor */}
            <rect x="44" y="34" width="112" height="84" rx="38" fill={`url(#${g('visor')})`} />
            <path d="M58 46 Q100 34 142 46" stroke="#ffffff" strokeOpacity="0.12" strokeWidth="5" strokeLinecap="round" fill="none" />
            {/* eyes */}
            <g filter={`url(#${g('glow')})`}>
                <circle cx="78" cy="72" r="12" fill={`url(#${g('eye')})`} />
                <circle cx="122" cy="72" r="12" fill={`url(#${g('eye')})`} />
            </g>
            {/* smile */}
            <path d="M89 96 Q100 104 111 96" stroke="#a9d4ff" strokeWidth="4.5" strokeLinecap="round" fill="none" filter={`url(#${g('glow')})`} />
        </g>
    )

    if (variant === 'bust') {
        return (
            <svg viewBox="0 0 200 200" className={className} role="img" aria-label="IndusAI robot">
                {defs}
                <g filter={`url(#${g('shadow')})`}>
                    {/* shoulders */}
                    <path d="M28 200 Q30 158 74 150 L126 150 Q170 158 172 200 Z" fill={`url(#${g('shell')})`} />
                    <path d="M44 200 Q46 172 62 164" stroke="#b9bfd6" strokeWidth="3" fill="none" strokeLinecap="round" />
                    <path d="M156 200 Q154 172 138 164" stroke="#b9bfd6" strokeWidth="3" fill="none" strokeLinecap="round" />
                    {/* neck */}
                    <rect x="74" y="140" width="52" height="16" rx="8" fill="#232a4d" />
                    <circle cx="100" cy="184" r="9" fill={`url(#${g('core')})`} filter={`url(#${g('glow')})`} />
                    <g transform="translate(0 4)">{head}</g>
                </g>
            </svg>
        )
    }

    return (
        <svg viewBox="0 0 220 260" className={className} role="img" aria-label="IndusAI robot holding a tablet">
            {defs}
            <g filter={`url(#${g('shadow')})`}>
                {/* torso */}
                <path d="M62 150 Q60 136 80 132 L140 132 Q160 136 158 150 L152 232 Q150 248 132 250 L88 250 Q70 248 68 232 Z" fill={`url(#${g('shell')})`} />
                <path d="M110 160 L110 238" stroke="#d3d8e8" strokeWidth="2" />
                {/* chest core */}
                <path d="M110 150 Q124 150 124 166 Q124 180 110 188 Q96 180 96 166 Q96 150 110 150 Z" fill={`url(#${g('core')})`} filter={`url(#${g('glow')})`} />
                {/* neck */}
                <rect x="84" y="122" width="52" height="14" rx="7" fill="#232a4d" />

                {/* right arm (viewer's right), open hand */}
                <path d="M156 146 Q178 150 182 176 L186 206" stroke={`url(#${g('shellSide')})`} strokeWidth="22" strokeLinecap="round" fill="none" />
                <path d="M176 172 L188 176" stroke="#232a4d" strokeWidth="5" strokeLinecap="round" />
                <path d="M170 206 Q186 198 200 206 Q204 214 194 218 L174 220 Q166 216 170 206 Z" fill="#2a3158" />
                <path d="M190 204 L198 192" stroke="#2a3158" strokeWidth="7" strokeLinecap="round" />

                {/* left arm holding tablet */}
                <path d="M64 146 Q44 152 42 178 L50 206" stroke={`url(#${g('shellSide')})`} strokeWidth="22" strokeLinecap="round" fill="none" />
                <path d="M36 176 L48 172" stroke="#232a4d" strokeWidth="5" strokeLinecap="round" />
                <g transform="rotate(-18 40 200)">
                    <rect x="2" y="168" width="58" height="76" rx="7" fill={`url(#${g('tablet')})`} />
                    <rect x="7" y="174" width="48" height="64" rx="4" fill="#7c6cff" opacity="0.55" />
                </g>
                <ellipse cx="52" cy="210" rx="11" ry="12" fill="#2a3158" />

                <g transform="translate(10 -6)">{head}</g>
            </g>
        </svg>
    )
}

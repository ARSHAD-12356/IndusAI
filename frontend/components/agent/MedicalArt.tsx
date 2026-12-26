import { useId } from 'react'

/* Vector robots: the doctor from the mockup, and the business robot drawn to match. Sharp at any size. */

const useIds = () => {
    const id = useId().replace(/:/g, '')
    return (name: string) => `${name}-${id}`
}

/** Robot doctor: IndusAI robot head in a white lab coat with a stethoscope, arms crossed. */
export function DoctorRobot({ className = '' }: { className?: string }) {
    return <DressedRobot className={className} />
}

/** The same robot in a navy suit with a red tie, a pocket square and a growth pin. */
export function BusinessRobot({ className = '' }: { className?: string }) {
    return <DressedRobot className={className} suit />
}

function DressedRobot({ className, suit = false }: { className: string; suit?: boolean }) {
    const g = useIds()
    return (
        <svg viewBox="0 0 240 250" className={className} role="img" aria-label={suit ? 'IndusAI business robot' : 'IndusAI doctor robot'}>
            <defs>
                <linearGradient id={g('shell')} x1="0" y1="0" x2="0.35" y2="1">
                    <stop offset="0" stopColor="#ffffff" /><stop offset="0.55" stopColor="#eef1fa" /><stop offset="1" stopColor="#c3cae0" />
                </linearGradient>
                <linearGradient id={g('side')} x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#cbd2e6" />
                </linearGradient>
                <linearGradient id={g('coat')} x1="0" y1="0" x2="0.4" y2="1">
                    <stop offset="0" stopColor="#ffffff" /><stop offset="0.6" stopColor="#e8edf8" /><stop offset="1" stopColor="#b9c3dd" />
                </linearGradient>
                <linearGradient id={g('shirt')} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#3b6fe0" /><stop offset="1" stopColor="#1e3fa8" />
                </linearGradient>
                <linearGradient id={g('suit')} x1="0" y1="0" x2="0.4" y2="1">
                    <stop offset="0" stopColor="#3d4f94" /><stop offset="1" stopColor="#18204a" />
                </linearGradient>
                <linearGradient id={g('tie')} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#fb7185" /><stop offset="1" stopColor="#be123c" />
                </linearGradient>
                <linearGradient id={g('visor')} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#1b2147" /><stop offset="1" stopColor="#060918" />
                </linearGradient>
                <radialGradient id={g('eye')} cx="0.45" cy="0.4" r="0.6">
                    <stop offset="0" stopColor="#e6fbff" /><stop offset="0.45" stopColor="#8fe3ff" /><stop offset="1" stopColor="#3b82f6" />
                </radialGradient>
                <linearGradient id={g('ear')} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#3a4372" /><stop offset="1" stopColor="#1a1f3f" />
                </linearGradient>
                <filter id={g('glow')} x="-80%" y="-80%" width="260%" height="260%">
                    <feGaussianBlur stdDeviation="3" result="b" />
                    <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
                </filter>
                <filter id={g('shadow')} x="-30%" y="-30%" width="160%" height="160%">
                    <feDropShadow dx="0" dy="8" stdDeviation="8" floodColor="#0b1a4a" floodOpacity="0.45" />
                </filter>
            </defs>

            <g filter={`url(#${g('shadow')})`}>
                {suit ? <>
                    {/* jacket, white shirt and tie */}
                    <path d="M34 250 Q30 176 76 160 L164 160 Q210 176 206 250 Z" fill={`url(#${g('suit')})`} />
                    <path d="M92 158 L120 232 L148 158 Z" fill="#f8fafc" />
                    <path d="M113 166 L127 166 L123.5 177 L130 214 L120 227 L110 214 L116.5 177 Z" fill={`url(#${g('tie')})`} />
                    <path d="M96 158 L120 168 L104 180 Z" fill="#ffffff" stroke="#cbd2e6" strokeWidth="1" />
                    <path d="M144 158 L120 168 L136 180 Z" fill="#ffffff" stroke="#cbd2e6" strokeWidth="1" />
                    {/* lapels */}
                    <path d="M88 158 L120 236 L98 214 L84 206 L90 198 L72 176 Z" fill="#33437f" stroke="#4d61a8" strokeWidth="1.5" strokeLinejoin="round" />
                    <path d="M152 158 L120 236 L142 214 L156 206 L150 198 L168 176 Z" fill="#2c3a72" stroke="#4d61a8" strokeWidth="1.5" strokeLinejoin="round" />
                    <circle cx="120" cy="243" r="3" fill="#8fa2e0" />
                    {/* pocket square */}
                    <path d="M162 206 L167 197 L172 204 L178 196 L183 206 Z" fill="#fb7185" />
                    <path d="M160 206 H186" stroke="#5a6fb8" strokeWidth="2.5" strokeLinecap="round" />
                    {/* growth pin */}
                    <g filter={`url(#${g('glow')})`} fill="#7dd8ff">
                        <rect x="58" y="203" width="4.5" height="7" rx="1.5" /><rect x="65" y="198" width="4.5" height="12" rx="1.5" /><rect x="72" y="192" width="4.5" height="18" rx="1.5" />
                    </g>
                </> : <>
                {/* coat body */}
                <path d="M34 250 Q30 176 76 160 L164 160 Q210 176 206 250 Z" fill={`url(#${g('coat')})`} />
                {/* shirt + tie in the V */}
                <path d="M96 160 L120 214 L144 160 Z" fill={`url(#${g('shirt')})`} />
                <path d="M114 168 L126 168 L123 178 L128 206 L120 216 L112 206 L117 178 Z" fill="#14266e" />
                {/* lapels */}
                <path d="M90 160 L120 222 L102 222 L78 172 Z" fill="#ffffff" />
                <path d="M150 160 L120 222 L138 222 L162 172 Z" fill="#f2f5fc" />
                <path d="M90 160 L120 222" stroke="#c4cbe0" strokeWidth="1.5" />
                <path d="M150 160 L120 222" stroke="#c4cbe0" strokeWidth="1.5" />
                {/* stethoscope */}
                <path d="M88 164 Q70 200 92 226 Q104 238 112 226" stroke="#2b3566" strokeWidth="5" fill="none" strokeLinecap="round" />
                <path d="M152 164 Q170 196 158 214" stroke="#2b3566" strokeWidth="5" fill="none" strokeLinecap="round" />
                <circle cx="158" cy="220" r="9" fill="#cfd6ea" stroke="#2b3566" strokeWidth="4" />
                <circle cx="158" cy="220" r="3.5" fill="#7dd8ff" filter={`url(#${g('glow')})`} />
                {/* pocket badge */}
                <rect x="160" y="182" width="22" height="7" rx="3.5" fill="#3b82f6" opacity="0.8" />
                </>}
                {/* neck */}
                <rect x="96" y="146" width="48" height="18" rx="8" fill="#232a4d" />
            </g>

            {/* head */}
            <g filter={`url(#${g('shadow')})`} transform="translate(20 4)">
                <rect x="14" y="50" width="26" height="52" rx="13" fill={`url(#${g('side')})`} />
                <rect x="20" y="58" width="14" height="36" rx="7" fill={`url(#${g('ear')})`} />
                <rect x="160" y="50" width="26" height="52" rx="13" fill={`url(#${g('side')})`} />
                <rect x="166" y="58" width="14" height="36" rx="7" fill={`url(#${g('ear')})`} />
                <rect x="30" y="8" width="140" height="134" rx="62" fill={`url(#${g('shell')})`} />
                <path d="M62 22 Q100 6 138 22" stroke="#fff" strokeWidth="6" strokeLinecap="round" fill="none" opacity="0.9" />
                <rect x="44" y="34" width="112" height="84" rx="38" fill={`url(#${g('visor')})`} />
                <path d="M58 46 Q100 34 142 46" stroke="#fff" strokeOpacity="0.12" strokeWidth="5" strokeLinecap="round" fill="none" />
                <g filter={`url(#${g('glow')})`}>
                    <circle cx="78" cy="72" r="12" fill={`url(#${g('eye')})`} />
                    <circle cx="122" cy="72" r="12" fill={`url(#${g('eye')})`} />
                </g>
                <path d="M89 96 Q100 104 111 96" stroke="#a9d4ff" strokeWidth="4.5" strokeLinecap="round" fill="none" filter={`url(#${g('glow')})`} />
            </g>
        </svg>
    )
}

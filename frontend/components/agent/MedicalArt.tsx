import { useId } from 'react'

/* Vector art for the Doctor Agent dashboard, redrawn from the mockup so it stays sharp at any size. */

const useIds = () => {
    const id = useId().replace(/:/g, '')
    return (name: string) => `${name}-${id}`
}

/** Robot doctor: IndusAI robot head in a white lab coat with a stethoscope, arms crossed. */
export function DoctorRobot({ className = '' }: { className?: string }) {
    const g = useIds()
    return (
        <svg viewBox="0 0 240 250" className={className} role="img" aria-label="IndusAI doctor robot">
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

/** Glassy blue hologram panel that wraps a glowing line drawing. */
function Panel({ w, h, children, className = '' }: { w: number; h: number; children: React.ReactNode; className?: string }) {
    const g = useIds()
    return (
        <svg viewBox={`0 0 ${w} ${h}`} className={className} aria-hidden>
            <defs>
                <linearGradient id={g('glass')} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#60a5fa" stopOpacity="0.32" /><stop offset="1" stopColor="#1d4ed8" stopOpacity="0.12" />
                </linearGradient>
                <filter id={g('glow')} x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur stdDeviation="2.4" result="b" />
                    <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
                </filter>
            </defs>
            <rect x="1" y="1" width={w - 2} height={h - 2} rx="14" fill={`url(#${g('glass')})`} stroke="#93c5fd" strokeOpacity="0.55" strokeWidth="1.5" />
            <g filter={`url(#${g('glow')})`} stroke="#bfe3ff" fill="none" strokeLinecap="round" strokeLinejoin="round">{children}</g>
        </svg>
    )
}

export function HeartHologram({ className = '' }: { className?: string }) {
    return (
        <Panel w={90} h={90} className={className}>
            <path d="M45 72 C20 56 14 40 22 30 C30 20 42 24 45 32 C48 24 60 20 68 30 C76 40 70 56 45 72 Z" strokeWidth="3" fill="#60a5fa" fillOpacity="0.25" />
            <path d="M22 46 L36 46 L41 36 L48 56 L53 44 L68 44" strokeWidth="2.6" />
        </Panel>
    )
}

export function DnaHologram({ className = '' }: { className?: string }) {
    const rungs = Array.from({ length: 9 }, (_, i) => i)
    return (
        <Panel w={90} h={130} className={className}>
            <path d="M28 12 C62 34 28 52 62 72 C28 94 62 108 28 122" strokeWidth="3.4" />
            <path d="M62 12 C28 34 62 52 28 72 C62 94 28 108 62 122" strokeWidth="3.4" stroke="#7dd3fc" />
            {rungs.map(i => {
                const y = 18 + i * 12.5
                const t = Math.cos((i / 8) * Math.PI * 2.6)
                const half = 14 * Math.abs(t) + 3
                return <path key={i} d={`M${45 - half} ${y} L${45 + half} ${y}`} strokeWidth="2" strokeOpacity="0.8" />
            })}
        </Panel>
    )
}

export function BodyHologram({ className = '' }: { className?: string }) {
    return (
        <Panel w={90} h={150} className={className}>
            <circle cx="45" cy="22" r="10" strokeWidth="2.4" />
            <path d="M45 32 L45 86 M30 40 Q45 36 60 40 M30 40 L22 78 M60 40 L68 78 M38 86 L34 136 M52 86 L56 136 M36 86 L54 86" strokeWidth="2.4" />
            <path d="M38 50 Q45 56 52 50 M38 60 Q45 66 52 60 M38 70 Q45 76 52 70" strokeWidth="1.4" strokeOpacity="0.7" />
            <circle cx="49" cy="46" r="3" fill="#93c5fd" />
        </Panel>
    )
}

export function PlusHologram({ className = '' }: { className?: string }) {
    return (
        <Panel w={44} h={44} className={className}>
            <path d="M22 12 L22 32 M12 22 L32 22" strokeWidth="5" />
        </Panel>
    )
}

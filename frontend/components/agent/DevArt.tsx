import { useId } from 'react'

/* Vector art for the software engineer's Agent Mode home. */

const useIds = () => {
    const id = useId().replace(/:/g, '')
    return (name: string) => `${name}-${id}`
}

/** Glowing laptop showing a </> symbol. */
export function DevLaptop({ className = '' }: { className?: string }) {
    const g = useIds()
    return (
        <svg viewBox="0 0 300 210" className={className} role="img" aria-label="Laptop with code">
            <defs>
                <linearGradient id={g('lid')} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#3a3f7a" /><stop offset="1" stopColor="#14163a" />
                </linearGradient>
                <linearGradient id={g('screen')} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#1e1b6e" /><stop offset="0.6" stopColor="#3b2bb8" /><stop offset="1" stopColor="#1d4ed8" />
                </linearGradient>
                <linearGradient id={g('base')} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#5b5fa8" /><stop offset="1" stopColor="#1b1d48" />
                </linearGradient>
                <radialGradient id={g('halo')} cx="0.5" cy="0.5" r="0.5">
                    <stop offset="0" stopColor="#7c6cff" stopOpacity="0.55" /><stop offset="1" stopColor="#7c6cff" stopOpacity="0" />
                </radialGradient>
                <filter id={g('glow')} x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur stdDeviation="3.5" result="b" />
                    <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
                </filter>
            </defs>
            <ellipse cx="150" cy="188" rx="140" ry="18" fill={`url(#${g('halo')})`} />
            {/* lid */}
            <path d="M58 22 Q58 14 66 14 L234 14 Q242 14 242 22 L250 160 L50 160 Z" fill={`url(#${g('lid')})`} stroke="#8b8cf0" strokeOpacity="0.5" strokeWidth="1.5" />
            <path d="M68 26 L232 26 L238 150 L62 150 Z" fill={`url(#${g('screen')})`} />
            <path d="M68 26 L150 26 L96 150 L62 150 Z" fill="#ffffff" opacity="0.06" />
            {/* </> */}
            <g filter={`url(#${g('glow')})`} stroke="#c7d2fe" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" fill="none">
                <path d="M124 64 L98 88 L124 112" />
                <path d="M176 64 L202 88 L176 112" />
                <path d="M160 56 L140 120" />
            </g>
            {/* base */}
            <path d="M30 160 L270 160 L292 186 Q292 194 284 194 L16 194 Q8 194 8 186 Z" fill={`url(#${g('base')})`} />
            <path d="M30 160 L270 160 L276 168 L24 168 Z" fill="#a5b4fc" opacity="0.35" />
            <rect x="122" y="182" width="56" height="5" rx="2.5" fill="#0f1135" opacity="0.6" />
        </svg>
    )
}

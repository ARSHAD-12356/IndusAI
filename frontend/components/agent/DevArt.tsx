import { useId, type ReactNode } from 'react'

/* Vector art for the Engineer dashboard hero, drawn from the mockup so it stays sharp. */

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

/** Glass tile holding a tech logo. */
export function TechTile({ children, className = '' }: { children: ReactNode; className?: string }) {
    return (
        <div className={`flex items-center justify-center rounded-2xl border border-white/25 bg-gradient-to-br from-white/20 to-white/5 shadow-[0_10px_30px_-8px_rgba(30,27,110,0.7),inset_0_1px_0_rgba(255,255,255,0.35)] backdrop-blur-md ${className}`}>
            {children}
        </div>
    )
}

export const ReactLogo = ({ className = '' }: { className?: string }) => (
    <svg viewBox="-12 -12 24 24" className={className} aria-label="React">
        <circle r="2.1" fill="#61dafb" />
        <g stroke="#61dafb" strokeWidth="1" fill="none">
            <ellipse rx="10" ry="4" />
            <ellipse rx="10" ry="4" transform="rotate(60)" />
            <ellipse rx="10" ry="4" transform="rotate(120)" />
        </g>
    </svg>
)

export const NextLogo = ({ className = '' }: { className?: string }) => (
    <svg viewBox="0 0 24 24" className={className} aria-label="Next.js">
        <circle cx="12" cy="12" r="11.5" fill="#000" stroke="#fff" strokeOpacity="0.4" />
        <path d="M8.5 7.5v9M8.5 7.5l7.6 10.2M15.5 7.5v6" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" fill="none" />
    </svg>
)

export const PythonLogo = ({ className = '' }: { className?: string }) => (
    <svg viewBox="0 0 24 24" className={className} aria-label="Python">
        <path fill="#3b82f6" d="M11.9 1.5c-4.6 0-4.3 2-4.3 2v2.1h4.4v.6H5.8S2.9 5.9 2.9 10.6s2.6 4.5 2.6 4.5h1.5v-2.2s-.1-2.6 2.5-2.6h4.4s2.4 0 2.4-2.4V3.9s.4-2.4-4.4-2.4zM9.5 2.9a.8.8 0 1 1 0 1.6.8.8 0 0 1 0-1.6z" />
        <path fill="#facc15" d="M12.1 22.5c4.6 0 4.3-2 4.3-2v-2.1H12v-.6h6.2s2.9.3 2.9-4.4-2.6-4.5-2.6-4.5H17v2.2s.1 2.6-2.5 2.6h-4.4s-2.4 0-2.4 2.4v4s-.4 2.4 4.4 2.4zm2.4-1.4a.8.8 0 1 1 0-1.6.8.8 0 0 1 0 1.6z" />
    </svg>
)

export const GithubLogo = ({ className = '' }: { className?: string }) => (
    <svg viewBox="0 0 24 24" className={className} aria-label="GitHub">
        <path fill="currentColor" d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5z" />
    </svg>
)

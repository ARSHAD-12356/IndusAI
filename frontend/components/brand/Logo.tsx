/* eslint-disable @next/next/no-img-element */

/** IndusAI logo mark: the "iA" symbol in a circle (public/logo-mark.png). */
export function LogoMark({ size = 36, className = '' }: { size?: number; className?: string }) {
    return (
        <img
            src="/logo-mark.png"
            alt=""
            aria-hidden
            width={size}
            height={size}
            style={{ width: size, height: size }}
            className={`shrink-0 rounded-full ring-1 ring-cyan-400/30 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-[-8deg] group-hover:scale-110 ${className}`}
        />
    )
}

export function Logo({ size = 36, className = '' }: { size?: number; className?: string }) {
    return (
        <span className={`inline-flex items-center gap-2.5 ${className}`}>
            <LogoMark size={size} className="shadow-[0_6px_18px_-4px_rgba(34,211,238,0.45)]" />
            <span className="text-[1.35rem] font-bold tracking-tight text-slate-900 dark:text-white">
                Indus<span className="bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-600 bg-clip-text text-transparent">AI</span>
            </span>
        </span>
    )
}

'use client'

import { useId, useState, type ComponentType, type InputHTMLAttributes, type ReactNode } from 'react'
import { motion, AnimatePresence, type Variants } from 'framer-motion'
import { Eye, EyeOff, ArrowRight, Check, LoaderCircle, TriangleAlert, Info } from 'lucide-react'
import { ease } from './AuthShell'

type Icon = ComponentType<{ size?: number; className?: string; strokeWidth?: number }>

/* staggered entrance for the form */
export const formStagger: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.07, delayChildren: 0.1 } } }
export const formItem: Variants = {
    hidden: { opacity: 0, y: 18, filter: 'blur(6px)' },
    show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.6, ease } },
}

/** Input with an icon, a label that floats up on focus/fill, and an animated focus line. */
export function Field({
    label, icon: Icon, right, ...props
}: { label: string; icon: Icon; right?: ReactNode } & InputHTMLAttributes<HTMLInputElement>) {
    const id = useId()
    return (
        <motion.div variants={formItem} className="group relative">
            <div className="relative rounded-2xl border border-border bg-accent/50 transition-all duration-300 focus-within:border-violet-400/70 focus-within:bg-background focus-within:shadow-[0_0_0_4px_rgba(139,92,246,0.12),0_10px_30px_-12px_rgba(99,102,241,0.35)] hover:border-violet-300/50">
                <Icon size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors duration-300 group-focus-within:text-violet-500" />
                <input
                    id={id}
                    placeholder=" "
                    {...props}
                    className={`peer h-[58px] w-full rounded-2xl bg-transparent pb-2 pl-12 pt-6 text-[15px] text-foreground outline-none ${right ? 'pr-12' : 'pr-4'}`}
                />
                <label
                    htmlFor={id}
                    className="pointer-events-none absolute left-12 top-1/2 -translate-y-1/2 text-[15px] text-muted-foreground transition-all duration-200 peer-focus:top-[17px] peer-focus:text-[11px] peer-focus:font-medium peer-focus:text-violet-500 peer-[:not(:placeholder-shown)]:top-[17px] peer-[:not(:placeholder-shown)]:text-[11px]"
                >
                    {label}
                </label>
                {right && <div className="absolute right-3 top-1/2 -translate-y-1/2">{right}</div>}
                <span className="pointer-events-none absolute inset-x-6 bottom-0 h-[2px] origin-center scale-x-0 rounded-full bg-gradient-to-r from-cyan-400 via-violet-500 to-fuchsia-500 transition-transform duration-500 group-focus-within:scale-x-100" />
            </div>
        </motion.div>
    )
}

/** Password field: show/hide, Caps Lock warning, and an optional strength meter. */
export function PasswordField({
    value, onChange, label, icon, showStrength = false, autoComplete,
}: {
    value: string; onChange: (v: string) => void; label: string; icon: Icon; showStrength?: boolean; autoComplete?: string
}) {
    const [show, setShow] = useState(false)
    const [caps, setCaps] = useState(false)
    const checks = [value.length >= 8, /[A-Z]/.test(value) && /[a-z]/.test(value), /\d/.test(value), /[^A-Za-z0-9]/.test(value)]
    const score = checks.filter(Boolean).length
    const meta = [
        { label: 'Too weak', bar: 'bg-rose-500', text: 'text-rose-500' },
        { label: 'Weak', bar: 'bg-rose-500', text: 'text-rose-500' },
        { label: 'Fair', bar: 'bg-amber-500', text: 'text-amber-500' },
        { label: 'Good', bar: 'bg-sky-500', text: 'text-sky-500' },
        { label: 'Strong', bar: 'bg-emerald-500', text: 'text-emerald-500' },
    ][score]
    const keyCheck = (e: React.KeyboardEvent<HTMLInputElement>) => setCaps(e.getModifierState?.('CapsLock') ?? false)

    return (
        <div>
            <Field
                label={label}
                icon={icon}
                type={show ? 'text' : 'password'}
                value={value}
                onChange={e => onChange(e.target.value)}
                onKeyUp={keyCheck}
                onKeyDown={keyCheck}
                onBlur={() => setCaps(false)}
                autoComplete={autoComplete}
                required
                right={
                    <button
                        type="button"
                        onClick={() => setShow(s => !s)}
                        className="flex h-9 w-9 items-center justify-center rounded-xl text-muted-foreground transition hover:bg-accent hover:text-foreground"
                        aria-label={show ? 'Hide password' : 'Show password'}
                    >
                        <AnimatePresence mode="wait" initial={false}>
                            <motion.span key={show ? 'off' : 'on'} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.18 }}>
                                {show ? <EyeOff size={17} /> : <Eye size={17} />}
                            </motion.span>
                        </AnimatePresence>
                    </button>
                }
            />
            <AnimatePresence>
                {caps && (
                    <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mt-1.5 flex items-center gap-1.5 px-1 text-[12px] text-amber-500">
                        <TriangleAlert size={13} /> Caps Lock is on
                    </motion.p>
                )}
                {showStrength && value && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden px-1">
                        <div className="mt-2.5 flex gap-1.5">
                            {[0, 1, 2, 3].map(i => (
                                <div key={i} className="h-1.5 flex-1 overflow-hidden rounded-full bg-accent">
                                    <motion.div className={`h-full rounded-full ${meta.bar}`} initial={false} animate={{ width: i < score ? '100%' : '0%' }} transition={{ duration: 0.4, ease }} />
                                </div>
                            ))}
                        </div>
                        <p className={`mt-1.5 text-[12px] font-medium ${meta.text}`}>{meta.label}<span className="font-normal text-muted-foreground"> · use 8+ characters with a mix of letters, numbers & symbols</span></p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}

/** Gradient submit button: shimmer on hover, spinner while loading, check on success. */
export function SubmitButton({ state, idle, loading }: { state: 'idle' | 'loading' | 'success'; idle: string; loading: string }) {
    return (
        <motion.button
            variants={formItem}
            type="submit"
            disabled={state !== 'idle'}
            whileTap={{ scale: 0.98 }}
            className={`group relative flex h-[56px] w-full items-center justify-center overflow-hidden rounded-2xl text-[15px] font-semibold text-white shadow-[0_14px_34px_-10px_rgba(124,58,237,0.6)] transition-[background,box-shadow] duration-500 hover:shadow-[0_18px_44px_-10px_rgba(124,58,237,0.75)] disabled:cursor-default
                ${state === 'success' ? 'bg-emerald-500' : 'bg-[linear-gradient(110deg,#4f46e5,#7c3aed_45%,#c026d3_70%,#4f46e5)] bg-[length:220%_100%] bg-left hover:bg-right'}`}
        >
            <span className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent opacity-0 group-hover:animate-[shimmer-sweep_1.1s_ease] group-hover:opacity-100" />
            <AnimatePresence mode="wait" initial={false}>
                <motion.span
                    key={state}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.25 }}
                    className="relative flex items-center gap-2"
                >
                    {state === 'idle' && <>{idle} <ArrowRight size={18} className="transition-transform duration-300 group-hover:translate-x-1" /></>}
                    {state === 'loading' && <><LoaderCircle size={18} className="animate-spin" /> {loading}</>}
                    {state === 'success' && <><Check size={19} strokeWidth={3} /> Success! Redirecting…</>}
                </motion.span>
            </AnimatePresence>
        </motion.button>
    )
}

/** Error banner that shakes in. `nonce` re-triggers the shake on repeat errors. */
export function FormError({ message, nonce }: { message: string; nonce: number }) {
    return (
        <AnimatePresence>
            {message && (
                <motion.div key={nonce} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                    <div role="alert" className="mb-4 flex items-start gap-2.5 rounded-2xl border border-rose-500/25 bg-rose-500/10 px-4 py-3 text-[13px] text-rose-600 animate-[shake-x_0.45s_ease] dark:text-rose-300">
                        <TriangleAlert size={16} className="mt-0.5 shrink-0" /> {message}
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    )
}

const GoogleIcon = () => (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" aria-hidden>
        <path fill="#4285F4" d="M23.5 12.27c0-.85-.08-1.66-.22-2.45H12v4.64h6.46a5.53 5.53 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.56-5.17 3.56-8.81z" />
        <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.88-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.28v3.1A12 12 0 0 0 12 24z" />
        <path fill="#FBBC05" d="M5.29 14.29a7.2 7.2 0 0 1 0-4.58v-3.1H1.28a12 12 0 0 0 0 10.78l4.01-3.1z" />
        <path fill="#EA4335" d="M12 4.75c1.76 0 3.34.61 4.59 1.8l3.44-3.44A11.5 11.5 0 0 0 12 0 12 12 0 0 0 1.28 6.61l4.01 3.1C6.23 6.86 8.88 4.75 12 4.75z" />
    </svg>
)
const GithubIcon = () => (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] fill-current" aria-hidden>
        <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5z" />
    </svg>
)

/** Google / GitHub buttons. OAuth isn't wired yet, so they explain that instead of failing silently. */
export function SocialButtons({ verb }: { verb: string }) {
    const [note, setNote] = useState('')
    const click = (name: string) => {
        setNote(`${name} ${verb} is coming soon. Please use your email for now.`)
        setTimeout(() => setNote(''), 3500)
    }
    return (
        <motion.div variants={formItem}>
            <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
                <span className="h-px flex-1 bg-gradient-to-r from-transparent to-border" />
                or continue with
                <span className="h-px flex-1 bg-gradient-to-l from-transparent to-border" />
            </div>
            <div className="grid grid-cols-2 gap-3">
                {[{ name: 'Google', icon: <GoogleIcon /> }, { name: 'GitHub', icon: <GithubIcon /> }].map(b => (
                    <button
                        key={b.name}
                        type="button"
                        onClick={() => click(b.name)}
                        className="flex h-12 items-center justify-center gap-2.5 rounded-2xl border border-border bg-background text-sm font-medium text-foreground transition duration-300 hover:-translate-y-0.5 hover:border-violet-400/50 hover:shadow-[0_10px_24px_-12px_rgba(99,102,241,0.5)]"
                    >
                        {b.icon} {b.name}
                    </button>
                ))}
            </div>
            <AnimatePresence>
                {note && (
                    <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-3 flex items-center justify-center gap-1.5 text-[12px] text-muted-foreground">
                        <Info size={13} className="text-violet-500" /> {note}
                    </motion.p>
                )}
            </AnimatePresence>
        </motion.div>
    )
}

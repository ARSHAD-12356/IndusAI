'use client'

import { useState, type ComponentType } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { User, Mail, LockKeyhole, GraduationCap, Stethoscope, CodeXml, Presentation, BriefcaseBusiness } from 'lucide-react'
import { PROFESSIONS, SPECIALIZATIONS } from '@/lib/professions'
import { AuthShell } from '@/components/auth/AuthShell'
import { BusinessPicker } from '@/components/auth/BusinessPicker'
import { Field, PasswordField, SubmitButton, FormError, SocialButtons, formStagger, formItem } from '@/components/auth/fields'

type Icon = ComponentType<{ size?: number; className?: string; strokeWidth?: number }>

const PROFESSION_ICONS: Record<string, { icon: Icon; short: string }> = {
    student: { icon: GraduationCap, short: 'Student' },
    doctor: { icon: Stethoscope, short: 'Doctor' },
    engineer: { icon: CodeXml, short: 'Engineer' },
    teacher: { icon: Presentation, short: 'Teacher' },
    business: { icon: BriefcaseBusiness, short: 'Business' },
}

export default function SignupPage() {
    const router = useRouter()
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [profession, setProfession] = useState('')
    const [specialization, setSpecialization] = useState('')
    const [password, setPassword] = useState('')
    const [state, setState] = useState<'idle' | 'loading' | 'success'>('idle')
    const [error, setError] = useState('')
    const [errorNonce, setErrorNonce] = useState(0)

    const fail = (msg: string) => {
        setError(msg)
        setErrorNonce(n => n + 1)
        setState('idle')
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!profession) return fail('Please choose what best describes you.')
        if (SPECIALIZATIONS[profession] && !specialization) {
            return fail(profession === 'business' ? 'Please select your type of business.' : 'Please select your specialization.')
        }
        setState('loading')
        setError('')

        try {
            const response = await fetch('/api/auth/signup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password, profession, specialization }),
            })
            const data = await response.json()

            if (!response.ok) {
                return fail(data.details ? `${data.error}: ${data.details}` : (data.error || 'Signup failed'))
            }

            localStorage.setItem('currentUser', JSON.stringify(data.user))
            setState('success')
            setTimeout(() => router.push('/dashboard'), 700)
        } catch {
            fail('Something went wrong. Please try again.')
        }
    }

    return (
        <AuthShell mode="signup">
            <motion.div variants={formStagger} initial="hidden" animate="show">
                <motion.h1 variants={formItem} className="text-[34px] font-bold leading-tight tracking-tight text-foreground sm:text-[40px]">
                    Join Indus<span className="bg-gradient-to-r from-cyan-500 via-sky-500 to-violet-500 bg-clip-text text-transparent">AI</span>.
                </motion.h1>
                <motion.p variants={formItem} className="mb-5 mt-1.5 text-[15px] text-muted-foreground">Start your free trial today.</motion.p>

                <FormError message={error} nonce={errorNonce} />

                <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
                    <Field label="Full name" icon={User} value={name} onChange={e => setName(e.target.value)} autoComplete="name" required />
                    <Field label="Email address" icon={Mail} type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" required />

                    {/* profession picker */}
                    <motion.fieldset variants={formItem}>
                        <legend className="mb-2 px-1 text-[13px] font-medium text-muted-foreground">What best describes you?</legend>
                        <div className="grid grid-cols-5 gap-2" role="radiogroup">
                            {PROFESSIONS.map(p => {
                                const meta = PROFESSION_ICONS[p.value]
                                const Icon = meta.icon
                                const active = profession === p.value
                                return (
                                    <button
                                        key={p.value}
                                        type="button"
                                        role="radio"
                                        aria-checked={active}
                                        title={p.label}
                                        onClick={() => { if (p.value !== profession) setSpecialization(''); setProfession(p.value) }}
                                        className={`relative flex flex-col items-center gap-1.5 rounded-2xl border px-1 py-3 text-[11.5px] font-medium transition-all duration-300 hover:-translate-y-0.5
                                            ${active ? 'border-transparent text-white' : 'border-border bg-accent/50 text-muted-foreground hover:border-violet-400/50 hover:text-foreground'}`}
                                    >
                                        {active && (
                                            <motion.span layoutId="profession-pick" className="absolute inset-0 rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 shadow-lg shadow-violet-500/30" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />
                                        )}
                                        <motion.span className="relative" animate={active ? { scale: [1, 1.25, 1], rotate: [0, -10, 0] } : { scale: 1 }} transition={{ duration: 0.45 }}>
                                            <Icon size={20} strokeWidth={1.8} />
                                        </motion.span>
                                        <span className="relative">{meta.short}</span>
                                    </button>
                                )
                            })}
                        </div>

                        {/* follow-up for professions with specializations (Engineer, Business) */}
                        <AnimatePresence initial={false}>
                            {SPECIALIZATIONS[profession] && (
                                <motion.div
                                    key={profession}
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                                    className="overflow-hidden"
                                >
                                    {profession === 'business' ? (
                                        <BusinessPicker value={specialization} onChange={setSpecialization} />
                                    ) : (
                                    <div className="mt-3 rounded-2xl border border-violet-400/30 bg-violet-500/[0.05] p-3">
                                        <p className="mb-2.5 px-1 text-[13px] font-medium text-foreground">Which kind of engineer are you?</p>
                                        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Specialization">
                                            {SPECIALIZATIONS[profession].map((sp, n) => {
                                                const on = specialization === sp.value
                                                return (
                                                    <motion.button
                                                        key={sp.value}
                                                        type="button"
                                                        role="radio"
                                                        aria-checked={on}
                                                        onClick={() => setSpecialization(sp.value)}
                                                        initial={{ opacity: 0, y: 8, scale: 0.9 }}
                                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                                        transition={{ duration: 0.3, delay: 0.05 + n * 0.035 }}
                                                        className={`rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium transition-colors duration-200
                                                            ${on
                                                                ? 'border-transparent bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow-md shadow-violet-500/30'
                                                                : 'border-border bg-background text-muted-foreground hover:border-violet-400/60 hover:text-foreground'}`}
                                                    >
                                                        {sp.label}
                                                    </motion.button>
                                                )
                                            })}
                                        </div>
                                    </div>
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.fieldset>

                    <PasswordField label="Create password" icon={LockKeyhole} value={password} onChange={setPassword} showStrength autoComplete="new-password" />

                    <motion.p variants={formItem} className="px-1 text-[12px] leading-relaxed text-muted-foreground">
                        By signing up, you agree to our{' '}
                        <Link href="/terms" className="font-medium text-foreground underline-offset-2 hover:underline">Terms of Service</Link> and{' '}
                        <Link href="/privacy" className="font-medium text-foreground underline-offset-2 hover:underline">Privacy Policy</Link>.
                    </motion.p>

                    <SubmitButton state={state} idle="Get started free" loading="Creating account…" />
                </form>

                <SocialButtons verb="sign-up" />

                <motion.p variants={formItem} className="mt-5 text-center text-sm text-muted-foreground">
                    Already have an account?{' '}
                    <Link href="/login" className="font-semibold text-violet-600 transition hover:text-violet-500 dark:text-violet-400">Sign in</Link>
                </motion.p>
            </motion.div>
        </AuthShell>
    )
}

'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { User, Mail, LockKeyhole } from 'lucide-react'
import { SPECIALIZATIONS } from '@/lib/professions'
import { AuthShell } from '@/components/auth/AuthShell'
import { ProfessionPicker } from '@/components/auth/ProfessionPicker'
import { Field, PasswordField, SubmitButton, FormError, GoogleButton, formStagger, formItem } from '@/components/auth/fields'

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

                    <ProfessionPicker profession={profession} specialization={specialization} onChange={(p, s) => { setProfession(p); setSpecialization(s) }} />

                    <PasswordField label="Create password" icon={LockKeyhole} value={password} onChange={setPassword} showStrength autoComplete="new-password" />

                    <motion.p variants={formItem} className="px-1 text-[12px] leading-relaxed text-muted-foreground">
                        By signing up, you agree to our{' '}
                        <Link href="/terms" className="font-medium text-foreground underline-offset-2 hover:underline">Terms of Service</Link> and{' '}
                        <Link href="/privacy" className="font-medium text-foreground underline-offset-2 hover:underline">Privacy Policy</Link>.
                    </motion.p>

                    <SubmitButton state={state} idle="Get started free" loading="Creating account…" />
                </form>

                <GoogleButton intent="signup" />

                <motion.p variants={formItem} className="mt-5 text-center text-sm text-muted-foreground">
                    Already have an account?{' '}
                    <Link href="/login" className="font-semibold text-violet-600 transition hover:text-violet-500 dark:text-violet-400">Sign in</Link>
                </motion.p>
            </motion.div>
        </AuthShell>
    )
}

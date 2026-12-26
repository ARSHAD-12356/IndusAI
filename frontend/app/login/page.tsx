'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Mail, LockKeyhole, Check } from 'lucide-react'
import { AuthShell } from '@/components/auth/AuthShell'
import { Field, PasswordField, SubmitButton, FormError, GoogleButton, formStagger, formItem } from '@/components/auth/fields'

const GOOGLE_ERRORS: Record<string, string> = {
    google_cancelled: 'Google sign-in was cancelled.',
    google_expired: 'Google sign-in expired. Please try again.',
    google_config: 'Google sign-in is not set up yet. Please use your email for now.',
    google_exists: 'This Google account is already registered. Please sign in below.',
    google_failed: 'Google sign-in failed. Please try again.',
}

export default function LoginPage() {
    const router = useRouter()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [remember, setRemember] = useState(true)
    const [state, setState] = useState<'idle' | 'loading' | 'success'>('idle')
    const [error, setError] = useState('')
    const [errorNonce, setErrorNonce] = useState(0)

    const fail = (msg: string) => {
        setError(msg)
        setErrorNonce(n => n + 1)
        setState('idle')
    }

    // the Google flow sends people back here with ?error=… when it could not finish
    useEffect(() => {
        const msg = GOOGLE_ERRORS[new URLSearchParams(window.location.search).get('error') || '']
        if (!msg) return
        setError(msg)
        window.history.replaceState(null, '', '/login')
    }, [])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setState('loading')
        setError('')

        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            })
            const data = await response.json()

            if (!response.ok) {
                return fail(data.details ? `${data.error}: ${data.details}` : (data.error || 'Login failed'))
            }

            localStorage.setItem('currentUser', JSON.stringify(data.user))
            setState('success')
            setTimeout(() => router.push('/dashboard'), 700)
        } catch {
            fail('Something went wrong. Please try again.')
        }
    }

    return (
        <AuthShell mode="login">
            <motion.div variants={formStagger} initial="hidden" animate="show">
                <motion.h1 variants={formItem} className="text-[34px] font-bold leading-tight tracking-tight text-foreground sm:text-[40px]">
                    Welcome <span className="bg-gradient-to-r from-cyan-500 via-sky-500 to-violet-500 bg-clip-text text-transparent">back</span>.
                </motion.h1>
                <motion.p variants={formItem} className="mb-8 mt-2 text-[15px] text-muted-foreground">Sign in to your account to continue.</motion.p>

                <FormError message={error} nonce={errorNonce} />

                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    <Field label="Email address" icon={Mail} type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" required />
                    <PasswordField label="Password" icon={LockKeyhole} value={password} onChange={setPassword} autoComplete="current-password" />

                    <motion.div variants={formItem} className="flex items-center justify-between px-1 text-[13px]">
                        <label className="flex cursor-pointer select-none items-center gap-2 text-muted-foreground">
                            <input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} className="peer sr-only" />
                            <span className="flex h-[18px] w-[18px] items-center justify-center rounded-md border border-border bg-accent/60 transition peer-checked:border-transparent peer-checked:bg-gradient-to-br peer-checked:from-indigo-500 peer-checked:to-violet-500 peer-focus-visible:ring-2 peer-focus-visible:ring-violet-400">
                                <Check size={12} strokeWidth={3.5} className={`text-white transition ${remember ? 'scale-100 opacity-100' : 'scale-50 opacity-0'}`} />
                            </span>
                            Remember me
                        </label>
                        <Link href="/help" className="font-medium text-violet-600 transition hover:text-violet-500 dark:text-violet-400">Forgot password?</Link>
                    </motion.div>

                    <SubmitButton state={state} idle="Sign in" loading="Signing in…" />
                </form>

                <GoogleButton intent="login" />

                <motion.p variants={formItem} className="mt-5 text-center text-sm text-muted-foreground">
                    Don&apos;t have an account?{' '}
                    <Link href="/signup" className="font-semibold text-violet-600 transition hover:text-violet-500 dark:text-violet-400">Sign up free</Link>
                </motion.p>
            </motion.div>
        </AuthShell>
    )
}

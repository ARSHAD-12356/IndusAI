'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { LoaderCircle } from 'lucide-react'
import { SPECIALIZATIONS } from '@/lib/professions'
import { AuthShell } from '@/components/auth/AuthShell'
import { ProfessionPicker } from '@/components/auth/ProfessionPicker'
import { SubmitButton, FormError, formStagger, formItem } from '@/components/auth/fields'

/** Landing page after Google: signs known users in, asks new ones for their profession. */
export default function GoogleFinishPage() {
    const router = useRouter()
    const started = useRef(false)
    const [who, setWho] = useState<{ name: string; email: string } | null>(null)
    const [profession, setProfession] = useState('')
    const [specialization, setSpecialization] = useState('')
    const [state, setState] = useState<'idle' | 'loading' | 'success'>('idle')
    const [error, setError] = useState('')
    const [errorNonce, setErrorNonce] = useState(0)

    const fail = (msg: string) => {
        setError(msg)
        setErrorNonce(n => n + 1)
        setState('idle')
    }

    useEffect(() => {
        if (started.current) return // the sign-in cookie is single use; don't ask twice in dev strict mode
        started.current = true
        fetch('/api/auth/google/session')
            .then(async r => ({ ok: r.ok, data: await r.json() }))
            .then(({ ok, data }) => {
                if (data.code === 'already_registered') return router.replace('/login?error=google_exists')
                if (!ok) return fail(data.error || 'Google sign-in failed. Please try again.')
                if (data.needsProfession) return setWho({ name: data.name, email: data.email })
                localStorage.setItem('currentUser', JSON.stringify(data.user))
                router.replace('/dashboard')
            })
            .catch(() => fail('Something went wrong. Please try again.'))
    }, [router])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!profession) return fail('Please choose what best describes you.')
        if (SPECIALIZATIONS[profession] && !specialization) {
            return fail(profession === 'business' ? 'Please select your type of business.' : 'Please select your specialization.')
        }
        setState('loading')
        setError('')
        try {
            const res = await fetch('/api/auth/google/session', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ profession, specialization }),
            })
            const data = await res.json()
            if (data.code === 'already_registered') return router.replace('/login?error=google_exists')
            if (!res.ok) return fail(data.error || 'Could not create your account.')
            localStorage.setItem('currentUser', JSON.stringify(data.user))
            setState('success')
            setTimeout(() => router.replace('/dashboard'), 700)
        } catch {
            fail('Something went wrong. Please try again.')
        }
    }

    return (
        <AuthShell mode="signup">
            {who ? (
                <motion.div variants={formStagger} initial="hidden" animate="show">
                    <motion.h1 variants={formItem} className="text-[30px] font-bold leading-tight tracking-tight text-foreground sm:text-[36px]">
                        Hi {who.name.split(' ')[0]}, one last step.
                    </motion.h1>
                    <motion.p variants={formItem} className="mb-6 mt-1.5 break-words text-[15px] text-muted-foreground">Signed in with Google as {who.email}</motion.p>
                    <FormError message={error} nonce={errorNonce} />
                    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                        <ProfessionPicker profession={profession} specialization={specialization} onChange={(p, s) => { setProfession(p); setSpecialization(s) }} />
                        <motion.p variants={formItem} className="px-1 text-[12px] leading-relaxed text-muted-foreground">
                            By continuing, you agree to our{' '}
                            <Link href="/terms" className="font-medium text-foreground underline-offset-2 hover:underline">Terms of Service</Link> and{' '}
                            <Link href="/privacy" className="font-medium text-foreground underline-offset-2 hover:underline">Privacy Policy</Link>.
                        </motion.p>
                        <SubmitButton state={state} idle="Continue" loading="Setting up…" />
                    </form>
                </motion.div>
            ) : error ? (
                <div>
                    <FormError message={error} nonce={errorNonce} />
                    <Link href="/login" className="font-semibold text-violet-600 hover:text-violet-500 dark:text-violet-400">Back to sign in</Link>
                </div>
            ) : (
                <p role="status" className="flex items-center gap-3 text-[15px] text-muted-foreground"><LoaderCircle size={20} className="animate-spin text-violet-500" /> Signing you in…</p>
            )}
        </AuthShell>
    )
}

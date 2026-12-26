import { NextResponse, type NextRequest } from 'next/server'
import { COOKIE_PATH, PROFILE_COOKIE, STATE_COOKIE, callbackUrl, cookieOptions, fetchProfile, googleConfig, sealProfile } from '@/lib/google-auth'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** Step 2: Google sends the user back here with a one-time code. */
export async function GET(req: NextRequest) {
    const { origin, protocol, searchParams } = req.nextUrl
    const fail = (code: string) => {
        const res = NextResponse.redirect(`${origin}/login?error=${code}`)
        res.cookies.set(STATE_COOKIE, '', { path: COOKIE_PATH, maxAge: 0 })
        return res
    }
    const cfg = googleConfig()
    if (!cfg) return fail('google_config')
    if (searchParams.get('error')) return fail(searchParams.get('error') === 'access_denied' ? 'google_cancelled' : 'google_failed')

    const [state, verifier, intent] = (req.cookies.get(STATE_COOKIE)?.value || '').split('.')
    const code = searchParams.get('code')
    if (!code || !state || !verifier || searchParams.get('state') !== state) return fail('google_expired')

    try {
        const profile = await fetchProfile({ code, verifier, redirectUri: callbackUrl(origin), ...cfg })
        const res = NextResponse.redirect(`${origin}/auth/google`)
        res.cookies.set(STATE_COOKIE, '', { path: COOKIE_PATH, maxAge: 0 })
        res.cookies.set(PROFILE_COOKIE, sealProfile({ ...profile, intent: intent === 'signup' ? 'signup' : 'login' }, cfg.clientSecret), cookieOptions(protocol === 'https:'))
        return res
    } catch (err) {
        console.error('Google sign-in failed:', err instanceof Error ? err.message : err)
        return fail('google_failed')
    }
}

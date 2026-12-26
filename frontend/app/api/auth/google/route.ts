import { NextResponse, type NextRequest } from 'next/server'
import { STATE_COOKIE, callbackUrl, cookieOptions, googleConfig, pkceChallenge, randomToken } from '@/lib/google-auth'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** Step 1: send the user to Google's account chooser. */
export async function GET(req: NextRequest) {
    const { origin, protocol, searchParams } = req.nextUrl
    const intent = searchParams.get('intent') === 'signup' ? 'signup' : 'login'
    const cfg = googleConfig()
    if (!cfg) return NextResponse.redirect(`${origin}/login?error=google_config`)

    const state = randomToken()
    const verifier = randomToken()
    const url = new URL('https://accounts.google.com/o/oauth2/v2/auth')
    url.search = new URLSearchParams({
        client_id: cfg.clientId,
        redirect_uri: callbackUrl(origin),
        response_type: 'code',
        scope: 'openid email profile',
        state,
        code_challenge: pkceChallenge(verifier),
        code_challenge_method: 'S256',
        prompt: 'select_account',
    }).toString()

    const res = NextResponse.redirect(url)
    res.cookies.set(STATE_COOKIE, `${state}.${verifier}.${intent}`, cookieOptions(protocol === 'https:'))
    return res
}

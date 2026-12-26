// Google sign-in (OAuth 2.0 authorization code + PKCE). Server only.
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import { setDefaultResultOrder } from 'node:dns'

// Same IPv6 problem as the other outbound calls: prefer IPv4.
setDefaultResultOrder('ipv4first')

export const STATE_COOKIE = 'google_oauth'
export const PROFILE_COOKIE = 'google_profile'
export const COOKIE_PATH = '/api/auth/google'
export const COOKIE_MAX_AGE = 600 // seconds

export type GoogleProfile = { sub: string; email: string; name: string; picture: string }
/** Which button was used. Sign-up only works for accounts that don't exist yet; login works any number of times. */
export type GoogleIntent = 'login' | 'signup'
export type SealedProfile = GoogleProfile & { intent?: GoogleIntent }

export const googleConfig = () => {
    const clientId = process.env.GOOGLE_CLIENT_ID?.trim()
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim()
    return clientId && clientSecret ? { clientId, clientSecret } : null
}

export const randomToken = () => randomBytes(32).toString('base64url')
export const pkceChallenge = (verifier: string) => createHash('sha256').update(verifier).digest('base64url')
export const callbackUrl = (origin: string) => `${origin}/api/auth/google/callback`

export const cookieOptions = (secure: boolean) =>
    ({ httpOnly: true, sameSite: 'lax', secure, path: COOKIE_PATH, maxAge: COOKIE_MAX_AGE }) as const

const mac = (body: string, secret: string) => createHmac('sha256', `indusai-google-profile:${secret}`).update(body).digest()

/** Tamper-proof, short-lived value for the profile cookie. */
export function sealProfile(profile: SealedProfile, secret: string): string {
    const body = Buffer.from(JSON.stringify({ ...profile, exp: Date.now() + COOKIE_MAX_AGE * 1000 })).toString('base64url')
    return `${body}.${mac(body, secret).toString('base64url')}`
}

export function openProfile(value: string | undefined, secret: string): SealedProfile | null {
    const [body, sig] = (value || '').split('.')
    if (!body || !sig) return null
    const given = Buffer.from(sig, 'base64url')
    const expected = mac(body, secret)
    if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null
    try {
        const { exp, ...profile } = JSON.parse(Buffer.from(body, 'base64url').toString())
        return exp > Date.now() ? profile : null
    } catch {
        return null
    }
}

/** Trade the one-time code for the user's profile. The ID token comes straight from Google over TLS. */
export async function fetchProfile(opts: { code: string; verifier: string; redirectUri: string; clientId: string; clientSecret: string }): Promise<GoogleProfile> {
    const res = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
            code: opts.code,
            code_verifier: opts.verifier,
            client_id: opts.clientId,
            client_secret: opts.clientSecret,
            redirect_uri: opts.redirectUri,
            grant_type: 'authorization_code',
        }),
        signal: AbortSignal.timeout(15_000),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok || !data.id_token) throw new Error(`Google token exchange failed: ${data.error || res.status} ${data.error_description || ''}`)

    const claims = JSON.parse(Buffer.from(String(data.id_token).split('.')[1], 'base64url').toString())
    const issuerOk = claims.iss === 'https://accounts.google.com' || claims.iss === 'accounts.google.com'
    if (!issuerOk || claims.aud !== opts.clientId || claims.exp * 1000 < Date.now()) throw new Error('Google ID token was not valid')
    if (!claims.email || claims.email_verified !== true) throw new Error('Google email is not verified')

    const email = String(claims.email).toLowerCase()
    return { sub: String(claims.sub), email, name: String(claims.name || email.split('@')[0]).slice(0, 60), picture: String(claims.picture || '') }
}

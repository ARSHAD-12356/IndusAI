import { randomBytes } from 'node:crypto'
import { NextResponse, type NextRequest } from 'next/server'
import bcrypt from 'bcryptjs'
import dbConnect from '@/lib/mongodb'
import User from '@/lib/models/User'
import { PROFESSION_VALUES, isValidSpecialization } from '@/lib/professions'
import { COOKIE_PATH, PROFILE_COOKIE, googleConfig, openProfile, type GoogleProfile } from '@/lib/google-auth'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const readProfile = (req: NextRequest) => {
    const cfg = googleConfig()
    return cfg ? openProfile(req.cookies.get(PROFILE_COOKIE)?.value, cfg.clientSecret) : null
}

const expired = () => NextResponse.json({ error: 'Your Google sign-in expired. Please try again.' }, { status: 401 })

/** Sign-up is one time only: an account that already exists has to use "Sign in" instead. */
const alreadyRegistered = () => {
    const res = NextResponse.json({ error: 'This Google account is already registered. Please sign in.', code: 'already_registered' }, { status: 409 })
    res.cookies.set(PROFILE_COOKIE, '', { path: COOKIE_PATH, maxAge: 0 })
    return res
}

// Older accounts may have capitals in their email, so compare case-insensitively.
const findUser = async (g: GoogleProfile) =>
    (await User.findOne({ googleId: g.sub })) || (await User.findOne({ email: g.email }).collation({ locale: 'en', strength: 2 }))

/**
 * What to save on the account from Google. The Google name replaces the current one the first time and whenever
 * it changes at Google; a name the user later edits in Settings is otherwise left alone.
 */
const fromGoogle = (user: any, g: GoogleProfile) => ({
    googleId: g.sub,
    googleName: g.name,
    ...(user.googleName !== g.name ? { name: g.name } : {}),
})

const signedIn = (user: any) => {
    const res = NextResponse.json({
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            profession: user.profession || '',
            specialization: user.specialization || '',
            profilePic: user.profilePic || '',
        },
    })
    res.cookies.set(PROFILE_COOKIE, '', { path: COOKIE_PATH, maxAge: 0 })
    return res
}

/** Step 3: known account → sign in; new account (or one without a profession) → ask for the profession. */
export async function GET(req: NextRequest) {
    const profile = readProfile(req)
    if (!profile) return expired()
    try {
        await dbConnect()
        const user = await findUser(profile)
        if (user && profile.intent === 'signup') return alreadyRegistered()
        if (!user?.profession) return NextResponse.json({ needsProfession: true, name: profile.name, email: profile.email })
        return signedIn(await User.findByIdAndUpdate(user._id, fromGoogle(user, profile), { returnDocument: 'after' }))
    } catch (err) {
        console.error('Google session error:', err)
        return NextResponse.json({ error: 'Could not sign you in. Please try again.' }, { status: 500 })
    }
}

/** Step 4: save the chosen profession and create the account if it is new. */
export async function POST(req: NextRequest) {
    const profile = readProfile(req)
    if (!profile) return expired()
    try {
        const { profession, specialization = '' } = await req.json()
        if (!PROFESSION_VALUES.includes(profession)) return NextResponse.json({ error: 'Please select a valid profession' }, { status: 400 })
        if (!isValidSpecialization(profession, specialization)) {
            return NextResponse.json({ error: profession === 'business' ? 'Please select your type of business' : 'Please select your specialization' }, { status: 400 })
        }
        await dbConnect()
        const existing = await findUser(profile)
        if (existing && profile.intent === 'signup') return alreadyRegistered()
        if (existing?.profession) return signedIn(await User.findByIdAndUpdate(existing._id, fromGoogle(existing, profile), { returnDocument: 'after' }))
        const user = existing
            ? await User.findByIdAndUpdate(existing._id, { profession, specialization, ...fromGoogle(existing, profile) }, { returnDocument: 'after' })
            : await User.create({
                name: profile.name,
                email: profile.email,
                // Google accounts have no password: store a random one nobody knows
                password: await bcrypt.hash(randomBytes(32).toString('base64url'), 10),
                googleId: profile.sub,
                googleName: profile.name,
                profilePic: profile.picture,
                profession,
                specialization,
            })
        return signedIn(user)
    } catch (err) {
        console.error('Google signup error:', err)
        return NextResponse.json({ error: 'Could not create your account. Please try again.' }, { status: 500 })
    }
}

import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Waitlist from '@/lib/models/Waitlist';
import { PROFESSION_VALUES } from '@/lib/professions';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
    try {
        const { email, profession } = await req.json();
        if (typeof email !== 'string' || !EMAIL_RE.test(email.trim())) {
            return NextResponse.json({ error: 'Please enter a valid email' }, { status: 400 });
        }
        if (!PROFESSION_VALUES.includes(profession)) {
            return NextResponse.json({ error: 'Unknown agent' }, { status: 400 });
        }
        await dbConnect();
        // upsert so joining twice is not an error
        await Waitlist.updateOne(
            { email: email.trim().toLowerCase(), profession },
            { $setOnInsert: { email: email.trim().toLowerCase(), profession } },
            { upsert: true },
        );
        return NextResponse.json({ ok: true }, { status: 201 });
    } catch (error) {
        console.error('Waitlist error:', error);
        return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 });
    }
}

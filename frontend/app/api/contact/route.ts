import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import ContactMessage, { CONTACT_TOPICS } from '@/lib/models/ContactMessage';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
    try {
        const { name, email, topic, message } = await req.json();
        if (typeof name !== 'string' || !name.trim() || name.length > 80) {
            return NextResponse.json({ error: 'Please enter your name' }, { status: 400 });
        }
        if (typeof email !== 'string' || !EMAIL_RE.test(email.trim())) {
            return NextResponse.json({ error: 'Please enter a valid email' }, { status: 400 });
        }
        if (!(CONTACT_TOPICS as readonly string[]).includes(topic)) {
            return NextResponse.json({ error: 'Please choose a topic' }, { status: 400 });
        }
        if (typeof message !== 'string' || message.trim().length < 10 || message.length > 4000) {
            return NextResponse.json({ error: 'Please write a message (at least 10 characters)' }, { status: 400 });
        }
        await dbConnect();
        await ContactMessage.create({ name: name.trim(), email: email.trim(), topic, message: message.trim() });
        return NextResponse.json({ ok: true }, { status: 201 });
    } catch (error) {
        console.error('Contact error:', error);
        return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 });
    }
}

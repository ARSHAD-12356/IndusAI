import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/lib/models/User';
import bcrypt from 'bcryptjs';
import { PROFESSION_VALUES, isValidSpecialization } from '@/lib/professions';

export async function POST(req: Request) {
    try {
        await dbConnect();
        
        const { name, email, password, profession, specialization = '' } = await req.json();

        if (!name || !email || !password || !profession) {
            return NextResponse.json({ error: 'Please fill in all fields' }, { status: 400 });
        }

        if (!PROFESSION_VALUES.includes(profession)) {
            return NextResponse.json({ error: 'Please select a valid profession' }, { status: 400 });
        }

        if (!isValidSpecialization(profession, specialization)) {
            return NextResponse.json({ error: profession === 'business' ? 'Please select your type of business' : 'Please select your specialization' }, { status: 400 });
        }

        // Check if user exists
        const userExists = await User.findOne({ email });
        if (userExists) {
            return NextResponse.json({ error: 'User already exists with this email' }, { status: 400 });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            profession,
            specialization
        });

        return NextResponse.json({
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                profession: user.profession,
                specialization: user.specialization || ''
            }
        }, { status: 201 });
    } catch (error: any) {
        console.error("Signup error:", error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}

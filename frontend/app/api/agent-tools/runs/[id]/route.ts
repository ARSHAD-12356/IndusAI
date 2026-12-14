import { NextResponse } from 'next/server'
import mongoose from 'mongoose'
import dbConnect from '@/lib/mongodb'
import AgentRun from '@/lib/models/AgentRun'

type Ctx = { params: Promise<{ id: string }> }

async function findOwned(req: Request, id: string) {
    const userId = new URL(req.url).searchParams.get('userId')?.trim()
    if (!userId || !mongoose.isValidObjectId(id)) return null
    await dbConnect()
    return AgentRun.findOne({ _id: id, userId })
}

// GET → full run
export async function GET(req: Request, { params }: Ctx) {
    const { id } = await params
    try {
        const run = await findOwned(req, id)
        if (!run) return NextResponse.json({ error: 'Run not found' }, { status: 404 })
        return NextResponse.json({ run: run.toObject() })
    } catch {
        return NextResponse.json({ error: 'Could not load this run.' }, { status: 503 })
    }
}

// PATCH { state } → save the student's progress (merged, small)
export async function PATCH(req: Request, { params }: Ctx) {
    const { id } = await params
    try {
        const body = await req.json().catch(() => null)
        const state = body?.state
        if (!state || typeof state !== 'object' || JSON.stringify(state).length > 50_000) {
            return NextResponse.json({ error: 'Invalid state' }, { status: 400 })
        }
        const run = await findOwned(req, id)
        if (!run) return NextResponse.json({ error: 'Run not found' }, { status: 404 })
        run.state = { ...(run.state || {}), ...state }
        run.markModified('state')
        await run.save()
        return NextResponse.json({ ok: true })
    } catch {
        return NextResponse.json({ error: 'Could not save progress.' }, { status: 503 })
    }
}

// DELETE → remove a run from history
export async function DELETE(req: Request, { params }: Ctx) {
    const { id } = await params
    try {
        const run = await findOwned(req, id)
        if (!run) return NextResponse.json({ error: 'Run not found' }, { status: 404 })
        await run.deleteOne()
        return NextResponse.json({ ok: true })
    } catch {
        return NextResponse.json({ error: 'Could not delete this run.' }, { status: 503 })
    }
}

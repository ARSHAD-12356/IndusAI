import { NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import AgentRun from '@/lib/models/AgentRun'
import { isAgentToolId } from '@/lib/agent-tools/config'

// GET ?userId=&tool= → the user's recent runs for one tool (without the heavy output)
export async function GET(req: Request) {
    const { searchParams } = new URL(req.url)
    const userId = searchParams.get('userId')?.trim()
    const tool = searchParams.get('tool')
    if (!userId) return NextResponse.json({ error: 'Missing userId' }, { status: 400 })
    if (tool && !isAgentToolId(tool)) return NextResponse.json({ error: 'Unknown agent' }, { status: 400 })
    try {
        await dbConnect()
        const runs = await AgentRun.find({ userId, ...(tool ? { tool } : {}) })
            .select('tool title createdAt updatedAt')
            .sort({ createdAt: -1 })
            .limit(30)
            .lean()
        return NextResponse.json({ runs })
    } catch (e) {
        console.error('Listing agent runs failed:', (e as Error).message)
        return NextResponse.json({ error: 'Could not load your history right now.' }, { status: 503 })
    }
}

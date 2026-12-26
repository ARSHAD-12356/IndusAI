import { NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import AgentRun from '@/lib/models/AgentRun'
import { isAgentToolId } from '@/lib/agent-tools/config'
import { AgentError } from '@/lib/agent-tools/server'
import { runAgentTool } from '@/lib/agent-tools/run'

export const runtime = 'nodejs'
export const maxDuration = 300

// POST { userId, tool, input, profile? } → runs the agent, saves the run, returns it
export async function POST(req: Request) {
    try {
        const body = await req.json().catch(() => null)
        const userId = String(body?.userId ?? '').trim()
        const tool = body?.tool
        const input = body?.input && typeof body.input === 'object' ? body.input : null
        if (!userId) return NextResponse.json({ error: 'Please log in again.' }, { status: 401 })
        if (!isAgentToolId(tool)) return NextResponse.json({ error: 'Unknown agent.' }, { status: 400 })
        if (!input) return NextResponse.json({ error: 'Missing input.' }, { status: 400 })
        if (JSON.stringify(input).length > 60_000) return NextResponse.json({ error: 'Input is too long. Please shorten it.' }, { status: 413 })

        const result = await runAgentTool(tool, input, body?.profile)

        let run: any = { _id: null, userId, tool, title: result.title, input, output: result.output, state: {}, model: result.model, createdAt: new Date().toISOString() }
        try {
            await dbConnect()
            run = (await AgentRun.create({ userId, tool, title: result.title, input, output: result.output, model: result.model })).toObject()
        } catch (e) {
            // still return the result if the database is unreachable; it just won't be saved
            console.error('Saving agent run failed:', (e as Error).message)
            run.unsaved = true
        }
        return NextResponse.json({ run })
    } catch (e) {
        const err = e as Error
        const status = e instanceof AgentError ? e.status : 500
        console.error('Agent run failed:', err.message)
        return NextResponse.json({ error: status === 500 ? 'Something went wrong while running the agent. Please try again.' : err.message }, { status })
    }
}

import { NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import AgentRun from '@/lib/models/AgentRun'
import { AGENT_TOOLS, AGENT_TOOL_IDS, isAgentToolId, type AgentToolId } from '@/lib/agent-tools/config'
import type { AgentStats } from '@/lib/agent-tools/stats'

export const dynamic = 'force-dynamic'

const DAY = 86_400_000

// GET ?userId=&tz=&tools=a,b → usage summary for the user's Home, limited to those agents.
// tz = Date.getTimezoneOffset() so days match the user's clock.
export async function GET(req: Request) {
    const { searchParams } = new URL(req.url)
    const userId = searchParams.get('userId')?.trim()
    if (!userId) return NextResponse.json({ error: 'Missing userId' }, { status: 400 })
    const tz = Math.max(-840, Math.min(840, Number(searchParams.get('tz')) || 0))
    const asked = (searchParams.get('tools') || '').split(',').filter(isAgentToolId)
    const tools = asked.length ? asked : AGENT_TOOL_IDS
    const localDay = (t: number) => new Date(t - tz * 60_000).toISOString().slice(0, 10)

    try {
        await dbConnect()
        // only the small parts of input/output needed for counting
        const runs: any[] = (await AgentRun.find({ userId, tool: { $in: tools } })
            .select('tool title createdAt state.done state.quiz state.attempt output.plan.tasks.minutes output.days output.actions.priority')
            .sort({ createdAt: -1 })
            .limit(2000)
            .lean())

        const now = Date.now()
        const today = localDay(now)
        const byTool = {} as AgentStats['byTool']
        const perDay = new Map<string, number>()
        const scores: number[] = []
        let done = 0
        let total = 0

        for (const r of runs) {
            const at = new Date(r.createdAt).getTime()
            const t = (byTool[r.tool as AgentToolId] ??= { runs: 0, lastUsed: null })
            t.runs++
            t.lastUsed ??= new Date(at).toISOString() // runs are newest first
            perDay.set(localDay(at), (perDay.get(localDay(at)) || 0) + 1)

            for (const q of [r.state?.quiz, r.state?.attempt]) {
                if (q?.submitted && Array.isArray(q.answers) && q.answers.length) scores.push(((q.score || 0) / q.answers.length) * 100)
            }

            const { engine } = AGENT_TOOLS[r.tool as AgentToolId]
            const ids: string[] = engine === 'exam-prep'
                ? (r.output?.plan || []).flatMap((d: any, i: number) => (d?.tasks || []).map((_: any, j: number) => `${i}-${j}`))
                : engine === 'schedule'
                    ? (r.output?.days || []).flatMap((d: any) => (d?.blocks || []).map((b: any) => b.id))
                    : engine === 'report'
                        ? (r.output?.actions || []).map((_: any, i: number) => `a${i}`)
                        : []
            const checked = new Set<string>(r.state?.done || [])
            total += ids.length
            done += ids.filter(id => checked.has(id)).length
        }

        // consecutive days with a run; a streak is still alive if today has none yet
        let streak = 0
        for (let i = perDay.has(today) ? 0 : 1; perDay.has(localDay(now - i * DAY)); i++) streak++

        const activity = Array.from({ length: 14 }, (_, i) => {
            const date = localDay(now - (13 - i) * DAY)
            return { date, runs: perDay.get(date) || 0 }
        })

        const plan = runs.find(r => AGENT_TOOLS[r.tool as AgentToolId].engine === 'schedule')
        const planDone = new Set<string>(plan?.state?.done || [])
        const blocks = (plan?.output?.days || [])
            .filter((d: any) => d.date >= today)
            .flatMap((d: any) => (d.blocks || []).map((b: any) => ({ id: b.id, date: d.date, title: b.title, step: b.step, hours: b.hours })))
            .filter((b: any) => !planDone.has(b.id))
            .slice(0, 5)

        const stats: AgentStats = {
            totalRuns: runs.length,
            runsThisWeek: activity.slice(-7).reduce((n, d) => n + d.runs, 0),
            streak,
            quizzes: { taken: scores.length, average: scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null },
            tasks: { done, total },
            byTool,
            activity,
            recent: runs.slice(0, 6).map(r => ({ _id: String(r._id), tool: r.tool, title: r.title, createdAt: r.createdAt })),
            upNext: blocks.length ? { runId: String(plan._id), tool: plan.tool, blocks } : null,
        }
        return NextResponse.json({ stats })
    } catch (e) {
        console.error('Agent stats failed:', (e as Error).message)
        return NextResponse.json({ error: 'Could not load your activity right now.' }, { status: 503 })
    }
}

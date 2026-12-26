import type { AgentToolId } from './config'

/** What the student's Home dashboard shows; computed from their saved runs in /api/agent-tools/stats. */
export type AgentStats = {
    totalRuns: number
    runsThisWeek: number
    streak: number
    quizzes: { taken: number; average: number | null }
    tasks: { done: number; total: number }
    byTool: Record<AgentToolId, { runs: number; lastUsed: string | null }>
    /** last 14 local days, oldest first */
    activity: { date: string; runs: number }[]
    recent: { _id: string; tool: AgentToolId; title: string; createdAt: string }[]
    /** open study blocks from the newest schedule, today onwards */
    upNext: { runId: string; blocks: { id: string; date: string; title: string; step: string; hours: number }[] } | null
}

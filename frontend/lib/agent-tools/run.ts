// Server-only: sends an agent to the runner that powers it.
import { AGENT_TOOLS, BASE_TOOL_IDS, type AgentToolId, type BaseToolId } from './config'
import { runBaseTool, type Input, type RunResult } from './server'
import { describeUser, runReport, runSlides } from './pro-server'
import type { ProToolId } from './pro-tools'

export async function runAgentTool(tool: AgentToolId, input: Input, profile?: unknown): Promise<RunResult> {
    if ((BASE_TOOL_IDS as readonly string[]).includes(tool)) return runBaseTool(tool as BaseToolId, input)
    const { engine } = AGENT_TOOLS[tool]
    const reader = describeUser(profile)
    if (engine === 'report') return runReport(tool as ProToolId, input, reader)
    if (engine === 'slides') return runSlides(tool as ProToolId, input, reader)
    if (engine === 'paper') return runBaseTool('mock-exam', input)
    return runBaseTool(engine, input, reader)
}

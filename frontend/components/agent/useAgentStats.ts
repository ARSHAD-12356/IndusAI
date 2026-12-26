'use client'

import { useCallback, useEffect, useState } from 'react'
import type { AgentStats } from '@/lib/agent-tools/stats'

/** Fired by the agent workspace when a run is saved or deleted, so counts stay current. */
export const RUNS_CHANGED = 'indusai:runs-changed'

/** Fired when the open agent is picked again in the sidebar: go back to an empty form. */
export const AGENT_RESET = 'indusai:agent-reset'

export function useAgentStats(userId?: string) {
    const [stats, setStats] = useState<AgentStats | null>(null)
    const [error, setError] = useState('')

    const load = useCallback(async () => {
        if (!userId) return
        try {
            const r = await fetch(`/api/agent-tools/stats?userId=${encodeURIComponent(userId)}&tz=${new Date().getTimezoneOffset()}`)
            const j = await r.json()
            if (!r.ok) throw new Error(j.error)
            setStats(j.stats)
            setError('')
        } catch (e) {
            setError((e as Error).message || 'Could not load your activity right now.')
        }
    }, [userId])

    useEffect(() => {
        load()
        window.addEventListener(RUNS_CHANGED, load)
        return () => window.removeEventListener(RUNS_CHANGED, load)
    }, [load])

    return { stats, error, reload: load }
}

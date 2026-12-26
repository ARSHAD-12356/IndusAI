'use client'

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { AgentSidebar } from '@/components/agent/AgentSidebar'
import { useAgentStats } from '@/components/agent/useAgentStats'
import { isAgentToolId } from '@/lib/agent-tools/config'
import { workspaceFor } from '@/lib/agent-tools/workspaces'

const MenuContext = createContext<() => void>(() => {})
/** Opens the sidebar on small screens. */
export const useOpenAgentMenu = () => useContext(MenuContext)

/** Keeps the agent sidebar beside every agent page. */
export function AgentToolsShell({ children }: { children: ReactNode }) {
    const router = useRouter()
    const { tool } = useParams<{ tool: string }>()
    const [user, setUser] = useState<any>(null)
    const [ready, setReady] = useState(false)
    const [mobileOpen, setMobileOpen] = useState(false)
    const scroller = useRef<HTMLDivElement>(null)
    const { stats } = useAgentStats(user)

    useEffect(() => {
        try { setUser(JSON.parse(localStorage.getItem('currentUser') || 'null')) } catch { /* the page redirects to login */ }
        setReady(true)
    }, [])
    // an agent of another profession is not part of this user's workspace
    const foreign = !!user && isAgentToolId(tool) && !workspaceFor(user)?.tools.includes(tool)
    useEffect(() => { if (foreign) router.replace('/dashboard?mode=agent') }, [foreign, router])
    useEffect(() => { scroller.current?.scrollTo(0, 0) }, [tool])

    const close = useCallback(() => setMobileOpen(false), [])
    const open = useCallback(() => setMobileOpen(true), [])

    return (
        <MenuContext.Provider value={open}>
            <div className="flex h-dvh overflow-hidden bg-[#f6f6fb] dark:bg-[#0b0a17]">
                <AgentSidebar
                    user={user}
                    active={isAgentToolId(tool) ? tool : 'home'}
                    stats={stats}
                    mobileOpen={mobileOpen}
                    onCloseMobile={close}
                    onOpenSettings={tab => router.push(`/dashboard?mode=agent&settings=${tab}`)}
                    onSwitchToChat={() => router.push('/dashboard')}
                />
                <div ref={scroller} className="min-w-0 flex-1 overflow-y-auto">{ready && !foreign && children}</div>
            </div>
        </MenuContext.Provider>
    )
}

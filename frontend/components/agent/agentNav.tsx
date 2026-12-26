import type { ComponentType } from 'react'
import {
    BarChart3, Bolt, BookOpen, BookOpenCheck, Bot, Boxes, Building2, CalendarDays, CircleCheckBig, ClipboardCheck, ClipboardList, Clock,
    Cloud, CodeXml, Compass, Cpu, Factory, FilePenLine, FileText, GraduationCap, Headset, HeartPulse, House, Infinity as InfinityIcon,
    IndianRupee, KanbanSquare, Layers, Leaf, Library, Megaphone, MessageSquareText, Microscope, Network, Palette, PenLine, Pill, Plane,
    Presentation, Rocket, Scale, Search, Server, Settings2, Shirt, Store, Tag, Target, Truck, UtensilsCrossed, Workflow, Wrench,
} from 'lucide-react'
import { BASE_TOOL_IDS, type AgentToolId, type BaseToolId } from '@/lib/agent-tools/config'
import { PRO_TOOLS, type IconName, type ProToolId, type Tone } from '@/lib/agent-tools/pro-tools'

export type NavIcon = ComponentType<{ size?: number; className?: string; strokeWidth?: number }>
type NavEntry = { label: string; icon: NavIcon; tile: string; iconClass: string }

const TONES: Record<Tone, { tile: string; iconClass: string }> = {
    violet: { tile: 'bg-violet-50 dark:bg-violet-500/15', iconClass: 'text-violet-500' },
    emerald: { tile: 'bg-emerald-50 dark:bg-emerald-500/15', iconClass: 'text-emerald-500' },
    blue: { tile: 'bg-blue-50 dark:bg-blue-500/15', iconClass: 'text-blue-500' },
    fuchsia: { tile: 'bg-fuchsia-50 dark:bg-fuchsia-500/15', iconClass: 'text-fuchsia-500' },
    amber: { tile: 'bg-amber-50 dark:bg-amber-500/15', iconClass: 'text-amber-500' },
    rose: { tile: 'bg-rose-50 dark:bg-rose-500/15', iconClass: 'text-rose-500' },
    cyan: { tile: 'bg-cyan-50 dark:bg-cyan-500/15', iconClass: 'text-cyan-500' },
    green: { tile: 'bg-green-50 dark:bg-green-500/15', iconClass: 'text-green-600' },
}

const ICONS: Record<IconName, NavIcon> = {
    microscope: Microscope, file: FileText, presentation: Presentation, chart: BarChart3, calendar: CalendarDays, book: BookOpen,
    code: CodeXml, review: CircleCheckBig, wrench: Wrench, kanban: KanbanSquare, search: Search, rocket: Rocket, server: Server,
    pipeline: Workflow, gear: Settings2, building: Building2, bolt: Bolt, lesson: GraduationCap, quiz: ClipboardList, grade: ClipboardCheck,
    clock: Clock, library: Library, infinity: InfinityIcon, headset: Headset, layers: Layers, proposal: FilePenLine, megaphone: Megaphone,
    message: MessageSquareText, rupee: IndianRupee, tag: Tag, boxes: Boxes, compass: Compass, scale: Scale, heart: HeartPulse, home: House,
    plane: Plane, truck: Truck, store: Store, factory: Factory, food: UtensilsCrossed, shirt: Shirt, chip: Cpu, network: Network,
    palette: Palette, leaf: Leaf, cloud: Cloud, pill: Pill,
}

/** Sidebar name, icon and tint of the student agents. Typed as a full Record so no agent can be left out. */
const BASE_NAV: Record<BaseToolId, NavEntry> = {
    'exam-prep': { label: 'Exam Prep', icon: BookOpenCheck, ...TONES.violet },
    tutor: { label: 'Step-by-Step Tutor', icon: Bot, ...TONES.emerald },
    research: { label: 'Research & Assignment', icon: PenLine, ...TONES.blue },
    literature: { label: 'Thesis & Literature', icon: Search, ...TONES.fuchsia },
    notes: { label: 'Smart Notes', icon: ClipboardList, ...TONES.amber },
    'mock-exam': { label: 'Mock Exams', icon: Target, ...TONES.rose },
    code: { label: 'Code Studio', icon: CodeXml, ...TONES.cyan },
    schedule: { label: 'Schedule Planner', icon: CalendarDays, ...TONES.green },
}

export function navFor(id: AgentToolId): NavEntry {
    if ((BASE_TOOL_IDS as readonly string[]).includes(id)) return BASE_NAV[id as BaseToolId]
    const t = PRO_TOOLS[id as ProToolId]
    return { label: t.short, icon: ICONS[t.icon], ...TONES[t.tone] }
}

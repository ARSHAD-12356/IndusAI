'use client'

import type { ComponentType } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { GraduationCap, Stethoscope, CodeXml, Presentation, BriefcaseBusiness } from 'lucide-react'
import { PROFESSIONS, SPECIALIZATIONS } from '@/lib/professions'
import { BusinessPicker } from './BusinessPicker'
import { formItem } from './fields'

type Icon = ComponentType<{ size?: number; className?: string; strokeWidth?: number }>

const PROFESSION_ICONS: Record<string, { icon: Icon; short: string }> = {
    student: { icon: GraduationCap, short: 'Student' },
    doctor: { icon: Stethoscope, short: 'Doctor' },
    engineer: { icon: CodeXml, short: 'Engineer' },
    teacher: { icon: Presentation, short: 'Teacher' },
    business: { icon: BriefcaseBusiness, short: 'Business' },
}

/** "What best describes you?" plus the follow-up for engineers and business owners. */
export function ProfessionPicker({ profession, specialization, onChange }: { profession: string; specialization: string; onChange: (profession: string, specialization: string) => void }) {
    return (
        <motion.fieldset variants={formItem}>
            <legend className="mb-2 px-1 text-[13px] font-medium text-muted-foreground">What best describes you?</legend>
            <div className="grid grid-cols-5 gap-2" role="radiogroup">
                {PROFESSIONS.map(p => {
                    const meta = PROFESSION_ICONS[p.value]
                    const Icon = meta.icon
                    const active = profession === p.value
                    return (
                        <button
                            key={p.value}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            title={p.label}
                            onClick={() => onChange(p.value, p.value === profession ? specialization : '')}
                            className={`relative flex flex-col items-center gap-1.5 rounded-2xl border px-1 py-3 text-[11.5px] font-medium transition-all duration-300 hover:-translate-y-0.5
                                ${active ? 'border-transparent text-white' : 'border-border bg-accent/50 text-muted-foreground hover:border-violet-400/50 hover:text-foreground'}`}
                        >
                            {active && (
                                <motion.span layoutId="profession-pick" className="absolute inset-0 rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 shadow-lg shadow-violet-500/30" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />
                            )}
                            <motion.span className="relative" animate={active ? { scale: [1, 1.25, 1], rotate: [0, -10, 0] } : { scale: 1 }} transition={{ duration: 0.45 }}>
                                <Icon size={20} strokeWidth={1.8} />
                            </motion.span>
                            <span className="relative">{meta.short}</span>
                        </button>
                    )
                })}
            </div>

            {/* follow-up for professions with specializations (Engineer, Business) */}
            <AnimatePresence initial={false}>
                {SPECIALIZATIONS[profession] && (
                    <motion.div
                        key={profession}
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                    >
                        {profession === 'business' ? (
                            <BusinessPicker value={specialization} onChange={s => onChange(profession, s)} />
                        ) : (
                        <div className="mt-3 rounded-2xl border border-violet-400/30 bg-violet-500/[0.05] p-3">
                            <p className="mb-2.5 px-1 text-[13px] font-medium text-foreground">Which kind of engineer are you?</p>
                            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Specialization">
                                {SPECIALIZATIONS[profession].map((sp, n) => {
                                    const on = specialization === sp.value
                                    return (
                                        <motion.button
                                            key={sp.value}
                                            type="button"
                                            role="radio"
                                            aria-checked={on}
                                            onClick={() => onChange(profession, sp.value)}
                                            initial={{ opacity: 0, y: 8, scale: 0.9 }}
                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                            transition={{ duration: 0.3, delay: 0.05 + n * 0.035 }}
                                            className={`rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium transition-colors duration-200
                                                ${on
                                                    ? 'border-transparent bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow-md shadow-violet-500/30'
                                                    : 'border-border bg-background text-muted-foreground hover:border-violet-400/60 hover:text-foreground'}`}
                                        >
                                            {sp.label}
                                        </motion.button>
                                    )
                                })}
                            </div>
                        </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.fieldset>
    )
}

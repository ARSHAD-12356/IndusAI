'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, Handshake, Package, Check } from 'lucide-react'
import { BUSINESS_MODELS, BUSINESS_TYPES, type BusinessModel } from '@/lib/professions'
import { ease } from './AuthShell'

const MODEL_ICONS = { service: Handshake, product: Package } as const

/**
 * Two-step business question. Step 1: service- or product-based. Step 2, in the same spot:
 * the kinds of business for that model. Value is stored as "<model>:<type>".
 */
export function BusinessPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
    const [model, setModel] = useState<BusinessModel | null>(() => (value.split(':')[0] as BusinessModel) || null)
    const type = value.split(':')[1] ?? ''
    const modelMeta = BUSINESS_MODELS.find(m => m.value === model)

    const pickModel = (m: BusinessModel) => {
        setModel(m)
        onChange('') // a type must be chosen for the new model
    }
    const back = () => {
        setModel(null)
        onChange('')
    }

    return (
        <div className="mt-3 overflow-hidden rounded-2xl border border-violet-400/30 bg-violet-500/[0.05] p-3">
            <AnimatePresence mode="wait" initial={false}>
                {!model ? (
                    <motion.div key="model" initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.3, ease }}>
                        <p className="mb-2.5 px-1 text-[13px] font-medium text-foreground">What kind of business do you run?</p>
                        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Business model">
                            {BUSINESS_MODELS.map((m, n) => {
                                const Icon = MODEL_ICONS[m.value]
                                return (
                                    <motion.button
                                        key={m.value}
                                        type="button"
                                        role="radio"
                                        aria-checked={false}
                                        onClick={() => pickModel(m.value)}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.35, delay: 0.05 + n * 0.06, ease }}
                                        className="group flex flex-col items-start gap-2 rounded-xl border border-border bg-background p-3 text-left transition duration-300 hover:-translate-y-0.5 hover:border-violet-400/60 hover:shadow-[0_10px_24px_-12px_rgba(124,58,237,0.5)]"
                                    >
                                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-500 text-white transition group-hover:scale-110 group-hover:-rotate-6">
                                            <Icon size={18} />
                                        </span>
                                        <span className="text-[13.5px] font-semibold text-foreground">{m.label}</span>
                                        <span className="text-[11.5px] leading-snug text-muted-foreground">{m.desc}</span>
                                    </motion.button>
                                )
                            })}
                        </div>
                    </motion.div>
                ) : (
                    <motion.div key={model} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 24 }} transition={{ duration: 0.3, ease }}>
                        <div className="mb-2.5 flex items-center justify-between gap-2 px-1">
                            <p className="text-[13px] font-medium text-foreground">Type of business</p>
                            <button type="button" onClick={back} className="flex items-center gap-1 rounded-full bg-background px-2.5 py-1 text-[11.5px] font-medium text-violet-600 ring-1 ring-border transition hover:ring-violet-400/60 dark:text-violet-300">
                                <ArrowLeft size={12} /> {modelMeta?.label} · change
                            </button>
                        </div>
                        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Type of business">
                            {BUSINESS_TYPES[model].map((t, n) => {
                                const on = type === t.value
                                return (
                                    <motion.button
                                        key={t.value}
                                        type="button"
                                        role="radio"
                                        aria-checked={on}
                                        onClick={() => onChange(`${model}:${t.value}`)}
                                        initial={{ opacity: 0, y: 8, scale: 0.9 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        transition={{ duration: 0.3, delay: 0.04 + n * 0.03 }}
                                        className={`flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium transition-colors duration-200
                                            ${on
                                                ? 'border-transparent bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow-md shadow-violet-500/30'
                                                : 'border-border bg-background text-muted-foreground hover:border-violet-400/60 hover:text-foreground'}`}
                                    >
                                        {on && <Check size={13} strokeWidth={3} />}
                                        {t.label}
                                    </motion.button>
                                )
                            })}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}

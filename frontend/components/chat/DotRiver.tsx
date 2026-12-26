'use client'

import { useEffect, useRef } from 'react'
import type { TalkState } from './useTalk'

type RGB = [number, number, number]
const GLACIER: RGB = [126, 240, 222]
const INDUS: RGB = [58, 124, 255]
const DUSK: RGB = [150, 110, 255]
const SANDSTONE: RGB = [255, 176, 120]
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]

/**
 * A field of dots with a river running through it. The river widens with the voice.
 * It runs one way while the person speaks and turns back, warmer, while IndusAI answers.
 */
export function DotRiver({ state, readLevel }: { state: TalkState; readLevel: (s: TalkState) => number }) {
    const ref = useRef<HTMLCanvasElement>(null)
    const live = useRef(state); live.current = state

    useEffect(() => {
        const canvas = ref.current
        const g = canvas?.getContext('2d')
        if (!canvas || !g) return
        const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        let w = 0, h = 0, frame = 0, last = performance.now()
        let level = 0, warm = 0, speed = 0.4, flow = 0, drift = 0

        const fit = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2)
            w = canvas.clientWidth; h = canvas.clientHeight
            canvas.width = w * dpr; canvas.height = h * dpr
            g.setTransform(dpr, 0, 0, dpr, 0, 0)
        }
        const draw = (now: number) => {
            const dt = Math.min(0.05, (now - last) / 1000)
            last = now
            const s = live.current
            const ease = 1 - Math.exp(-dt * 7)
            level += (readLevel(s) - level) * ease
            warm += ((s === 'speaking' ? 1 : 0) - warm) * (1 - Math.exp(-dt * 2.5))
            const target = s === 'speaking' ? -1.7 : s === 'thinking' ? 3.4 : s === 'listening' ? 0.9 : 0.15
            speed += (target - speed) * (1 - Math.exp(-dt * 2.5))
            if (!calm) { flow += dt * (speed + Math.sign(speed) * level * 2.5); drift += dt * 0.35 }

            g.clearRect(0, 0, w, h)
            const small = w < 640
            const gap = small ? 17 : 21
            const angle = small ? -0.62 : -0.3
            const cos = Math.cos(angle), sin = Math.sin(angle)
            const cx = w * (small ? 0.5 : 0.56), cy = h * (small ? 0.34 : 0.36)
            const span = Math.hypot(w, h) / 2
            const width = (small ? 46 : 74) + level * (small ? 95 : 170)
            const dim = s === 'paused' ? 0.45 : 1

            for (let y = gap / 2; y < h; y += gap) {
                for (let x = gap / 2; x < w; x += gap) {
                    const dx = x - cx, dy = y - cy
                    const u = dx * cos + dy * sin // along the river
                    const v = -dx * sin + dy * cos // across it
                    const bend = Math.sin(u * 0.0052 + drift) * (small ? 38 : 70) + Math.sin(u * 0.0021 - drift * 0.7) * (small ? 30 : 60)
                    const d = (v - bend) / width
                    const glow = Math.exp(-d * d)
                    const current = 0.5 + 0.5 * Math.sin(u * 0.02 - flow * 2.4 + d * d * 1.8)
                    const lift = glow * (0.58 + 0.42 * current)
                    const t = Math.min(1, Math.max(0, (u / span + 1) / 2))
                    const cool = t < 0.5 ? mix(GLACIER, INDUS, t * 2) : mix(INDUS, DUSK, t * 2 - 1)
                    const c = mix(cool, SANDSTONE, warm * (0.3 + 0.7 * Math.min(1, 1.5 * (1 - t))))
                    g.fillStyle = `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${((0.13 + 0.87 * lift) * dim).toFixed(3)})`
                    g.beginPath()
                    g.arc(x, y, 1 + lift * (small ? 2.6 : 3.4) * (1 + level * 0.9), 0, 6.283)
                    g.fill()
                }
            }
            frame = requestAnimationFrame(draw)
        }
        fit()
        const ro = new ResizeObserver(fit)
        ro.observe(canvas)
        frame = requestAnimationFrame(draw)
        return () => { cancelAnimationFrame(frame); ro.disconnect() }
    }, [readLevel])

    return <canvas ref={ref} aria-hidden className="absolute inset-0 h-full w-full" />
}

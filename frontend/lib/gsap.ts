'use client'

import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP)

/** Media queries used by every landing section; animations only run under `motion`. */
export const MQ = {
    motion: '(prefers-reduced-motion: no-preference)',
    desktopMotion: '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
}

export { gsap, ScrollTrigger, SplitText, useGSAP }

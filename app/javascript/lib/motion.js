// GSAP for the new site, with the plugins it uses. Agreed on 2026-12-10 (contract, 15).
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'

gsap.registerPlugin(ScrollTrigger, SplitText)

// The brand curve, cubic-bezier(0.2, 0.7, 0.1, 1), is close to expo.out.
export const EASE = 'expo.out'

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Layout moves once the webfonts land; triggers measured before that would be off.
document.fonts?.ready.then(() => ScrollTrigger.refresh())
document.addEventListener('turbo:load', () => ScrollTrigger.refresh())

export { gsap, ScrollTrigger, SplitText }

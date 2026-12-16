import { Controller } from '@hotwired/stimulus'
import { gsap, ScrollTrigger, reducedMotion } from '../lib/motion'

// Lenis, only in The House. The wheel is softened, never taken over; touch keeps the
// system's own scroll, and so does reduced motion.
export default class extends Controller {
    async connect() {
        if (reducedMotion()) return
        const { default: Lenis } = await import('lenis')
        if (!this.element.isConnected) return
        this.lenis = new Lenis({ lerp: 0.12, prevent: () => document.body.hasAttribute('data-locked') })
        this.lenis.on('scroll', ScrollTrigger.update)
        this.tick = (time) => this.lenis.raf(time * 1000)
        gsap.ticker.add(this.tick)
        gsap.ticker.lagSmoothing(0)
    }

    disconnect() {
        if (!this.lenis) return
        gsap.ticker.remove(this.tick)
        gsap.ticker.lagSmoothing(500, 33)
        this.lenis.destroy()
        this.lenis = null
    }
}

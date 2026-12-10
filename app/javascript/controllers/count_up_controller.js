import { Controller } from '@hotwired/stimulus'

const DURATION = 1200

// Stat: counts from 0 to the value once, when it comes into view.
// Reads the printed value ("+38%", "41K", "1,284", "9.3K") and keeps its prefix and unit.
// Screen readers get the final value; under reduced motion nothing counts.
export default class extends Controller {
    static targets = ['display']

    connect() {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
        const match = this.displayTarget.textContent.trim().match(/^([^\d]*)([\d,]+(?:\.\d+)?)(.*)$/)
        if (!match) return

        const [, prefix, number, suffix] = match
        this.final = this.displayTarget.textContent
        this.parts = {
            prefix,
            suffix,
            value: parseFloat(number.replace(/,/g, '')),
            decimals: (number.split('.')[1] || '').length,
            grouped: number.includes(',')
        }
        this.render(0)
        this.observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return
            this.observer.disconnect()
            this.run()
        }, { threshold: 0.4 })
        this.observer.observe(this.element)
    }

    disconnect() {
        this.observer?.disconnect()
        cancelAnimationFrame(this.frame)
        if (this.final) this.displayTarget.textContent = this.final
    }

    run() {
        const start = performance.now()
        const step = (now) => {
            const t = Math.min((now - start) / DURATION, 1)
            this.render(1 - Math.pow(1 - t, 3))
            if (t < 1) this.frame = requestAnimationFrame(step)
            else this.displayTarget.textContent = this.final
        }
        this.frame = requestAnimationFrame(step)
    }

    render(progress) {
        const { prefix, suffix, value, decimals, grouped } = this.parts
        const current = (value * progress).toLocaleString('en-US', {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals,
            useGrouping: grouped
        })
        this.displayTarget.textContent = `${prefix}${current}${suffix}`
    }
}

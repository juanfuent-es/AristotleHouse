import { Controller } from '@hotwired/stimulus'
import { reducedMotion } from '../lib/motion'

// The four readings warm up one after the other as their scene crosses the screen.
// Without JavaScript, or with reduced motion, all of them are lit.
export default class extends Controller {
    static targets = ['step']

    connect() {
        if (!reducedMotion()) this.light({ detail: { progress: 0 } })
    }

    disconnect() {
        this.stepTargets.forEach((step) => step.removeAttribute('data-waiting'))
    }

    light({ detail }) {
        const reach = (detail.progress - 0.28) / 0.3
        this.stepTargets.forEach((step, i) => step.toggleAttribute('data-waiting', reach < i / this.stepTargets.length))
    }
}

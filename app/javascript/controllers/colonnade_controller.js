import { Controller } from '@hotwired/stimulus'

// The peripatos: bands of light and shadow that pass on both sides as the reader scrolls,
// like walking under a colonnade towards the light. Plain perspective: a column at depth z
// stands at 1/z from the centre and is 1/z as wide.
const DEPTH = 7

export default class extends Controller {
    static targets = ['column', 'light']

    connect() {
        this.clear = this.clear.bind(this)
        document.addEventListener('turbo:before-cache', this.clear)
    }

    disconnect() {
        document.removeEventListener('turbo:before-cache', this.clear)
        this.clear()
    }

    walk({ detail }) {
        this.element.setAttribute('data-walking', '')
        const pairs = this.columnTargets.length / 2
        const gap = DEPTH / pairs
        this.columnTargets.forEach((column, i) => {
            const side = i % 2 ? 1 : -1
            const start = Math.floor(i / 2) * gap
            const z = 0.55 + (((start - detail.progress * gap * 3) % DEPTH) + DEPTH) % DEPTH
            const x = (side * 34) / z
            column.style.transform = `translateX(${x.toFixed(2)}vw) scale(${(1 / z).toFixed(3)}, ${Math.min(1.4, 0.45 + 0.75 / z).toFixed(3)})`
            column.style.opacity = Math.min(1, (DEPTH + 0.55 - z) / 2, (z - 0.5) * 6).toFixed(3)
            column.style.zIndex = Math.round(100 - z * 10)
        })
        this.lightTarget.style.transform = `scale(${(0.55 + detail.progress * 0.9).toFixed(3)})`
    }

    clear() {
        this.element.removeAttribute('data-walking')
        ;[...this.columnTargets, this.lightTarget].forEach((el) => el.removeAttribute('style'))
    }
}

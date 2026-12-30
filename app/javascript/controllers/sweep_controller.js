import { Controller } from '@hotwired/stimulus'

// HeatImage on scroll: the heat crosses the image once, when half of it is on screen.
// The sweep itself is CSS (sweep-x); this only marks the moment with data-swept.
// With `pass` the heat goes back the way it came and leaves the photograph as it was shot.
export default class extends Controller {
    static values = { pass: Boolean }

    connect() {
        this.observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return
            this.element.setAttribute('data-swept', '')
            if (this.passValue) this.leaving = setTimeout(() => this.element.removeAttribute('data-swept'), 950)
            this.observer.disconnect()
        }, { threshold: 0.5 })
        this.observer.observe(this.element)
    }

    disconnect() {
        clearTimeout(this.leaving)
        this.observer?.disconnect()
    }
}

import { Controller } from '@hotwired/stimulus'

// HeatImage on scroll: the heat crosses the image once, when half of it is on screen.
// The sweep itself is CSS (sweep-x); this only marks the moment with data-swept.
export default class extends Controller {
    connect() {
        this.observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return
            this.element.setAttribute('data-swept', '')
            this.observer.disconnect()
        }, { threshold: 0.5 })
        this.observer.observe(this.element)
    }

    disconnect() {
        this.observer?.disconnect()
    }
}

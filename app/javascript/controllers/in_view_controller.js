import { Controller } from '@hotwired/stimulus'

// Rises 24px into place as it enters the screen, like heat. Once.
// Anything already on screen, and everything under reduced motion, stays still.
export default class extends Controller {
    connect() {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
        if (this.element.getBoundingClientRect().top < window.innerHeight) return

        this.element.setAttribute('data-pending', '')
        this.observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return
            this.element.removeAttribute('data-pending')
            this.observer.disconnect()
        }, { rootMargin: '0px 0px -10% 0px' })
        this.observer.observe(this.element)
    }

    disconnect() {
        this.observer?.disconnect()
        this.element.removeAttribute('data-pending')
    }
}

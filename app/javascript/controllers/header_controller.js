import { Controller } from '@hotwired/stimulus'

// SiteHeader: clear over the hero, solid with a rule after 80px of scroll. It steps out
// of the way while the reader scrolls down and comes back as soon as they scroll up.
// Without JavaScript the header simply keeps its background and stays.
export default class extends Controller {
    connect() {
        this.last = window.scrollY
        this.update = this.update.bind(this)
        this.update()
        window.addEventListener('scroll', this.update, { passive: true })
    }

    disconnect() {
        window.removeEventListener('scroll', this.update)
        this.element.removeAttribute('data-top')
        this.element.removeAttribute('data-away')
    }

    update() {
        const y = window.scrollY
        this.element.toggleAttribute('data-top', y < 80)
        const open = document.body.hasAttribute('data-locked')
        if (Math.abs(y - this.last) > 6) {
            this.element.toggleAttribute('data-away', !open && y > this.last && y > 400)
            this.last = y
        }
    }
}

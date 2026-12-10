import { Controller } from '@hotwired/stimulus'

// SiteHeader: clear over the hero, solid with a rule after 80px of scroll.
// Without JavaScript the header simply keeps its background.
export default class extends Controller {
    connect() {
        this.update = this.update.bind(this)
        this.update()
        window.addEventListener('scroll', this.update, { passive: true })
    }

    disconnect() {
        window.removeEventListener('scroll', this.update)
        this.element.removeAttribute('data-top')
    }

    update() {
        this.element.toggleAttribute('data-top', window.scrollY < 80)
    }
}

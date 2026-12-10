import { Controller } from '@hotwired/stimulus'

// A warm glow that follows the pointer inside a card (the bg-glow utility reads --gx and --gy).
// Only position is written at run time; the look stays in the stylesheet.
export default class extends Controller {
    move(event) {
        const box = this.element.getBoundingClientRect()
        this.element.style.setProperty('--gx', `${event.clientX - box.left}px`)
        this.element.style.setProperty('--gy', `${event.clientY - box.top}px`)
    }

    leave() {
        this.element.style.removeProperty('--gx')
        this.element.style.removeProperty('--gy')
    }
}

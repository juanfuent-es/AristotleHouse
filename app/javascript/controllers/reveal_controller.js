import { Controller } from '@hotwired/stimulus'

// ThenNow: the heat reading is laid over the marble and the pointer moves the line
// between them. A labelled range input does the same from the keyboard.
// Without JavaScript both images stay side by side.
//
// The split is the one value no class can hold, so it is set here at run time
// (clip-path and left); no markup carries a style attribute.
export default class extends Controller {
    static targets = ['now', 'line', 'input']

    connect() {
        this.element.setAttribute('data-ready', '')
        this.inputTarget.disabled = false
        this.set(50)
    }

    disconnect() {
        this.element.removeAttribute('data-ready')
        this.nowTarget.style.removeProperty('clip-path')
        this.lineTarget.style.removeProperty('left')
    }

    move(event) {
        if (event.pointerType === 'mouse' && event.type === 'pointerdown') return
        const box = this.element.getBoundingClientRect()
        const percent = ((event.clientX - box.left) / box.width) * 100
        this.set(percent)
    }

    slide() {
        this.set(Number(this.inputTarget.value))
    }

    set(percent) {
        const value = Math.min(100, Math.max(0, Math.round(percent)))
        this.inputTarget.value = value
        this.nowTarget.style.clipPath = `inset(0 0 0 ${value}%)`
        this.lineTarget.style.left = `${value}%`
    }
}

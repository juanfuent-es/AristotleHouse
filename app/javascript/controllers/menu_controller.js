import { Controller } from '@hotwired/stimulus'

// SiteHeader on phones: a full-screen menu. Locks the page scroll, closes with Esc
// and gives focus back to the button. Without JavaScript the links stay in a row.
export default class extends Controller {
    static targets = ['button', 'panel']

    connect() {
        this.element.setAttribute('data-menu', '')
    }

    disconnect() {
        this.close({ restore: false })
        this.element.removeAttribute('data-menu')
    }

    toggle() {
        this.panelTarget.hidden ? this.open() : this.close()
    }

    open() {
        this.panelTarget.hidden = false
        this.buttonTarget.setAttribute('aria-expanded', 'true')
        document.body.setAttribute('data-locked', '')
        this.panelTarget.querySelector('a, button')?.focus()
    }

    close({ restore = true } = {}) {
        if (this.panelTarget.hidden) return
        this.panelTarget.hidden = true
        this.buttonTarget.setAttribute('aria-expanded', 'false')
        document.body.removeAttribute('data-locked')
        if (restore) this.buttonTarget.focus()
    }
}

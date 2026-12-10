import { Controller } from '@hotwired/stimulus'

// Playground only: switches the specimens between night and day.
export default class extends Controller {
    static targets = ['scope', 'option']

    pick(event) {
        const theme = event.params.theme
        this.scopeTarget.dataset.theme = theme
        this.optionTargets.forEach((option) => {
            option.setAttribute('aria-pressed', String(option.dataset.themePreviewThemeParam === theme))
        })
    }
}
